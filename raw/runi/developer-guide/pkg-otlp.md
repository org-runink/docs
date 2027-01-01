---
type: API Reference
title: "runi/otlp"
description: "Reference for the runi/otlp Go package, which encodes OpenTelemetry logs and metrics as OTLP protobuf for an OTLP/HTTP collector, using the Go standard library alone: batches, attributes, gauges and counters, collector URLs, and what it deliberately leaves out."
tags: [runi, developer, go-package]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: runi
x-runink-guide: developer-guide
x-runink-group: "Go Packages (API)"
x-runink-order: 20
resource: "https://docs.runink.org/runi/developer-guide/pkg-otlp/"
---

# runi/otlp

`runi/otlp` is one package of runi, a library of small Go packages with no dependencies, for data and AI work inside a running service. Import it with:

```go
import "github.com/org-runink/runi/otlp"
```

The `otlp` package is in runi v1.2.0 and later; find it on [pkg.go.dev](https://pkg.go.dev/github.com/org-runink/runi/otlp).

Package otlp encodes OpenTelemetry logs and metrics as OTLP protobuf, ready to post to an OTLP/HTTP collector, using the standard library alone.

The official OpenTelemetry Go SDK is the right choice for most services, and this package is not a replacement for it: it has no tracing, no samplers, no instrumentation registry, no batching processor and no views. What it has is a dependency list of nothing at all. That matters in a narrow set of places: a binary built for an appliance or an initramfs, a vendored or air-gapped build, a service whose supply chain is audited line by line, a sidecar that must stay small.

## The package encodes; you send

The package builds the bytes and tells you where they go. Posting them is a few lines of `net/http` in your own code, which keeps `net/http` out of binaries that do not already have it.

- `Logs` is a batch of `Record` values: an event each, with a time, a severity, a body, attributes, and optionally the trace and span it belongs to. Records answer "what happened".
- `Metrics` is a batch of gauges and cumulative counters, added with `Metrics.Add`. Metrics answer "how much".
- `Logs.Encode()` and `Metrics.Encode()` return the OTLP protobuf bytes.
- `LogsURL(endpoint)` and `MetricsURL(endpoint)` return the URL to post to, and `ContentType` is the header value to send (`application/x-protobuf`).

## Example

```go
send := func(url string, body []byte) error {
	resp, err := http.Post(url, otlp.ContentType, bytes.NewReader(body))
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	_, _ = io.Copy(io.Discard, resp.Body)
	if resp.StatusCode/100 != 2 {
		return fmt.Errorf("collector answered %s", resp.Status)
	}
	return nil
}

m := &otlp.Metrics{
	Resource: []otlp.Attr{otlp.String("service.name", "ingest")},
	Start:    processStart, // when the counters began accumulating
	Time:     time.Now(),
}
m.Add("queue_depth", "1", "items waiting", otlp.Gauge, 7, otlp.String("queue", "events"))
m.Add("bytes_total", "By", "bytes written", otlp.Counter, 4096)
_ = send(otlp.MetricsURL("http://collector"), m.Encode())

l := &otlp.Logs{
	Resource:  []otlp.Attr{otlp.String("service.name", "ingest")},
	ScopeName: "ingest",
}
l.Add(otlp.SeverityError, "batch rejected",
	otlp.String("reason", "schema"),
	otlp.Int("records", 120),
	otlp.Bool("retryable", false),
)
_ = send(otlp.LogsURL("http://collector"), l.Encode())
```

This follows the package's own `Example` in `example_test.go`, which posts both batches to a test collector and checks that they arrive at `/v1/metrics` and `/v1/logs`.

## Collector URLs

`LogsURL` and `MetricsURL` follow one rule:

| Endpoint you configure | URL returned |
|---|---|
| a bare host, `http://collector` | the OTLP/HTTP default port and the signal's path: `http://collector:4318/v1/logs` |
| a host and port, `http://collector:4318` | the signal's path added: `http://collector:4318/v1/logs` |
| an endpoint that already names a path, `https://proxy/otel/ingest` | unchanged, so a collector behind a reverse proxy is addressed exactly as configured |

A bracketed IPv6 literal such as `http://[fd00::10]` is understood: the colons inside the brackets are not a port.

## API

| symbol | purpose |
|---|---|
| `String`, `Int`, `Float`, `Bool` | make an `Attr`, a key with a typed value |
| `Record{Time, Severity, Body, Attrs, TraceID, SpanID}` | one log record; `TraceID` is 16 bytes and `SpanID` 8 bytes, or nil |
| `Logs{Resource, ScopeName, ScopeVersion, Records}` | a batch of records sharing one resource and scope |
| `(*Logs) Append(Record) *Logs`, `(*Logs) Add(Severity, body, ...Attr) *Logs` | add a record; `Add` times it now; both chain |
| `SeverityTrace`, `SeverityDebug`, `SeverityInfo`, `SeverityWarn`, `SeverityError`, `SeverityFatal` | the OTLP severity numbers; `Severity.String()` gives the text |
| `Metrics{Resource, ScopeName, ScopeVersion, Start, Time, Metrics}` | a batch of instruments sharing one resource, scope and timestamp; `Start` is when the counters began and is ignored for gauges |
| `(*Metrics) Add(name, unit, description, kind, value, ...Attr)` | record one point, creating the metric on first use of its name |
| `Gauge`, `Counter` | the two instrument kinds: an instantaneous reading, and a cumulative, monotonic total since `Start` |
| `(*Logs) Encode() []byte`, `(*Metrics) Encode() []byte` | the OTLP protobuf bytes |
| `LogsURL(endpoint)`, `MetricsURL(endpoint)`, `ContentType` | where to post, and the header to send |

## Two behaviours worth knowing

**Metric attributes are sorted by key before encoding.** A collector identifies a time series by its attribute set, so two batches that differ only in the order attributes were added must encode identically, or they become two series. Log attributes are deliberately not sorted: a record is one event rather than a series key, and the order you wrote is kept.

**Non-finite metric values are never exported.** NaN and ±Inf are dropped by `Metrics.Add` and again at encode time, because a collector that accepts one poisons every aggregate computed from it downstream.

A zero `Record.Time` is encoded as zero, which a collector reads as unset and replaces with its own receive time.

## What it does not do

No tracing, no histograms or summaries (use the official SDK for those), no batching or retry, and no HTTP client of its own. The encoding follows the OTLP protobuf definitions for logs, metrics and common types; field numbers are named constants, and the tests read the output back through a protobuf reader so that a change a collector would misread fails.
