---
type: API Reference
title: "runi/ingress"
description: "Reference for the runi/ingress Go package, which records defensible evidence about who connected, for a service behind a TLS-terminating proxy: it believes the proxy's headers only from the proxy, says why when it does not, and keeps the records in a hash chain."
tags: [runi, developer, go-package]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: runi
x-runink-guide: developer-guide
x-runink-group: "Go Packages (API)"
x-runink-order: 20
resource: "https://docs.runink.org/runi/docs/developer-guide/pkg-ingress/"
---

# runi/ingress

`runi/ingress` is one package of runi, a library of small Go packages with no dependencies, for data and AI work inside a running service. Import it with:

```go
import "github.com/org-runink/runi/ingress"
```

The `ingress` package is on the main branch and is not in a tagged release yet, so pkg.go.dev does not list it; use the repository until the next tag.

Package ingress records defensible evidence about who connected, for a service that sits behind a
TLS-terminating proxy such as HAProxy.

Nothing here contacts or scans the visitor. The proxy already knows the visitor's address and source
port — the field an internet provider needs to name a subscriber behind carrier-grade NAT — the time
it accepted the connection, and some facts about the TLS handshake. It passes them to the service as
request headers it overwrites, or as a PROXY protocol header. The service must believe them only
from the proxy: a visitor can send the same header names.

## The four pieces

- `ParseProxy` reads a PROXY protocol v1 or v2 header, strictly and within fixed bounds
  (`MaxV1Len` 107 bytes, `MaxV2Body` 4096).
- `TrustedProxies` is a list of CIDR ranges. Its `Resolve` turns the TCP peer, an optional PROXY
  header and the request headers into an `Evidence`. Headers from an untrusted peer are ignored;
  duplicated or malformed ones fail closed, and the record says why.
- `OfferID` names a TLS handshake as the proxy reported it. **It is not JA3 or JA4.**
- `Log` is an append-only, hash-chained list of `Evidence`, built on the [chain](pkg-chain.md)
  package. `HeadOf` and `SignHead` produce a signed statement of its head that you can keep
  somewhere the log's writer cannot change.

## Example

```go
trusted, _ := ingress.ParseTrustedProxies("fd00::/8")
peer := netip.MustParseAddrPort("[fd00::10]:44321") // the proxy
headers := []ingress.HTTPHeader{
	{Name: "X-Forwarded-For", Value: "2001:db8::7"},
	{Name: "X-Forwarded-Port", Value: "51234"},
	{Name: "X-Received-At", Value: "1795000000"},
	{Name: "X-Received-At-Ms", Value: "1795000000123"},
}
e := trusted.Resolve(peer, nil, headers, 1795000000500000)
fmt.Println(e.Trusted, e.ClientIP, e.ClientPort, e.TimePrecision.Code(), e.Reason)

// The same headers from a peer that is not the proxy are ignored.
forged := trusted.Resolve(netip.MustParseAddrPort("203.0.113.5:1000"), nil, headers, 1795000000500000)
fmt.Println(forged.Trusted, forged.ClientIP, forged.Reason)

// Keep the evidence in a hash chain: an edit, a move or a deletion shows.
var log ingress.Log
log.Append(e)
log.Append(forged)
fmt.Println(log.Verify())
```

```
true 2001:db8::7 51234 ms proxy_headers
false 203.0.113.5 untrusted_peer_headers_ignored
<nil>
```

That output is the package's own `Example` in `example_test.go`, so it is checked by `go test`.
Note the second line: the forged request still produces an `Evidence`, but `Trusted` is false,
`ClientIP` falls back to the TCP peer rather than the claimed address, and `Reason` records
`untrusted_peer_headers_ignored`. Nothing is silently discarded.

## The headers Resolve reads

The proxy must **delete these from the incoming request and then set them itself**:

| header | meaning |
|---|---|
| `X-Forwarded-For`, `X-Forwarded-Port` | the visitor's address and source port |
| `X-Received-At`, `-Ms`, `-Us` | epoch seconds, milliseconds, microseconds |
| `X-TLS-Protocol`, `X-TLS-Cipher` | what was negotiated |
| `X-TLS-Cipherlist-Sha256`, `X-TLS-Extensions-Sha256` | digests of what the client offered |

`Evidence.TimePrecision` reports which time header was actually present, and `Precision.Code()`
renders it as `s`, `ms` or `us`; `SkewUS` compares the proxy's receive time against the local clock
you pass in, returning `ok` false when there is no usable timestamp.

## API

| symbol | purpose |
|---|---|
| `ParseTrustedProxies(list string) (*TrustedProxies, error)` | parse a CIDR list |
| `(*TrustedProxies) Contains(netip.Addr) bool` | is this peer the proxy |
| `(*TrustedProxies) Resolve(peer, *ProxyHeader, []HTTPHeader, local uint64) Evidence` | build the record |
| `ParseProxy(buf []byte) (ProxyHeader, int, error)` | read a PROXY v1/v2 header |
| `Evidence.Encode() string`, `DecodeEvidence(string) (Evidence, error)` | round-trip a record |
| `Evidence.SkewUS() (int64, bool)` | proxy clock versus local clock |
| `HeadOf(nodeID string, *Log, timeUS uint64) Head`, `Head.Encode() []byte` | state the log's head |
| `SignHead(Signer, Head) (SignedHead, error)`, `VerifySignedHead(Verifier, SignedHead) bool` | sign and check it |

`Signer` and `Verifier` are interfaces: you supply the key handling, the package never touches a key
file.

## What it does not do

It is **tamper-evident, not tamper-proof**: whoever can write the log can rewrite all of it, which
is why a head signed and stored elsewhere matters. It trusts the proxy's clock and address — if the
proxy is compromised, so is the evidence. It encrypts nothing and does no I/O of any kind:
persisting the log, and protecting it at rest, are yours.
