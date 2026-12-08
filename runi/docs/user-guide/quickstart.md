---
type: Quickstart
title: "Quickstart"
description: "Install runi with go get and run two short programs: one recovers JSON from a language model's reply, the other caches a lookup so it runs once."
tags: [runi, user, quickstart]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: runi
x-runink-guide: user-guide
x-runink-group: "Overview"
x-runink-order: 2
resource: "https://docs.runink.org/runi/docs/user-guide/quickstart/"
---

# Quickstart

Runi is a library of small, dependency-free Go packages for data and AI work. This page installs it and runs two short programs. You need a Go toolchain, version 1.24 or newer.

## Install

```bash
go get github.com/org-runink/runi
```

You then import only the packages you use, such as `github.com/org-runink/runi/salvage`. [Installing](install.md) explains what that does and does not add to your build.

## Try two packages

The first step uses `salvage`, which recovers JSON from text that was meant to be JSON, such as a model reply wrapped in chat and a code fence. The second uses `memo`, an in-process cache that makes callers who arrive together share one lookup (called single-flight).

```go
package main

import (
	"context"
	"fmt"
	"time"

	"github.com/org-runink/runi/memo"
	"github.com/org-runink/runi/salvage"
)

func main() {
	// 1. A model wrapped its JSON in chat and a code fence. Get the JSON out.
	reply := "Sure! Here is the forecast:\n```json\n{\"region\": \"north\", \"units\": 1240}\n```\nAnything else?"

	var f struct {
		Region string `json:"region"`
		Units  int    `json:"units"`
	}
	if err := salvage.Decode(reply, &f); err != nil {
		panic(err)
	}
	fmt.Println(f.Region, f.Units) // north 1240

	// 2. Never do the same expensive work twice, even when callers arrive together.
	ctx := context.Background()
	cache := memo.New[string, int](memo.Options{Capacity: 128, TTL: time.Minute})

	calls := 0
	lookup := func(context.Context) (int, error) { calls++; return 17, nil }

	key := memo.Hash("stock", map[string]any{"sku": "A-17"})
	cache.Do(ctx, key, lookup)
	cache.Do(ctx, key, lookup)
	fmt.Println("lookups:", calls) // lookups: 1
}
```

This program is the one in the project's README, so the printed values are the ones shown in the comments.

## Next

- [Choosing a package](choosing.md) maps jobs to packages.
- [Where it runs](where-it-runs.md) covers services, pods and inference harnesses.
- [Compatibility](compatibility.md) covers versioning and Go versions.
