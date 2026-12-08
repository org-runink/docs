---
type: Guide
title: "Web and crawler"
description: "FACE reads the web in two ways: a web connection that reads one configured page as rows of text, and a crawler service that scrapes a page or runs a bounded crawl. Settings, limits and the rules both obey."
tags: [face, admin, data-sources]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Data Sources"
x-runink-order: 20
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/web/"
---

# Web and crawler

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

FACE reads the web in two ways:

- a **web connection** reads one configured page as rows of text
- the **crawler service** scrapes a page, or runs a bounded crawl from a seed URL

## Web connection

In the add-connection screen it is the **Webpage** card, under **Files, documents & media**.

|  |  |
| --- | --- |
| Type spellings | `webtelemetry` (`web_telemetry`), `webpage` (the "Webpage" card), `web`, `url`, `website` |
| Settings (properties) | `url` (also `endpoint`, `target_url`, `page_url`, `website`, `host`) |
| Credentials | none: the connector sends none |
| Schemes | `https`. FACE refuses to save a connection whose address is `http://`, and a bare address is read as `https`. |
| Internal addresses | Refused unless `allow_internal_network=true` is set on the connection. Set it to read an intranet page. |

- **Execute** fetches **exactly one page** and follows no links:
  - 20-second timeout, body capped at **8 MiB**.
  - At most 5 redirects, on the same host only.
  - Only text and HTML are accepted. A document or an image is refused, with a pointer to the file path.
  - A page that answers with a status outside 200 to 299 is reported by its status, without the body.
  - FACE extracts the readable text and splits it into chunks of up to 2,048 characters, with at most 400 chunks.
- **Public pages are read politely.** Reads of one host are spaced apart, and FACE reads a page only when the host's `robots.txt` allows its user agent. A page on a network the connection opted into with `allow_internal_network` is your own system and is read as configured.
- **Rows** have the columns `url`, `final_url`, `fetched_at`, `http_status`, `content_type`, `title`, `chunk_index`, `chunk_count`, `chunk_chars`, `content`, `truncated`, `source` and `transport`. `truncated` is true when the body or the chunk count hit its cap.
- **Test** fetches the page, reading at most 64 KiB, and applies the same address, redirect and robots rules.
- **Explore** returns no catalogue. The connector reads one page by design.

The request's `User-Agent` is `Mozilla/5.0 (compatible; RuninkFACE/1.0)` unless the deployment sets `SCRAPER_USER_AGENT`.

## Crawler service

`CrawlerService` exposes:

| RPC | Behaviour |
| --- | --- |
| `Scrape` | Reads one `url` and returns its `title`, main `content` and `metadata`. `render_js` is reserved and has no effect yet. |
| `Crawl` | Starts from `url` and visits linked pages, returning a `crawl_id`, a `status` (`Started`, `Completed` or `Failed`) and `pages_visited`. The call runs the crawl before it answers. |
| `GetCrawlStatus` | Returns the pages of a crawl: `url`, `title`, `content_snippet` and `status` for each. |

`Scrape` and `Crawl` need a role that may write. Both are subject to the instance's outbound web access policy, refuse internal network addresses, and read a URL only when its host's `robots.txt` allows FACE's user agent.

`Crawl` bounds:

- `url` must be an absolute `http(s)` URL with a host.
- `depth`: `0` means the default of 2. The maximum is 5, and a negative value is refused.
- `limit` (pages): `0` means the default of 10. The maximum is 500, and a negative value is refused.
- `allow_external`: false by default. The crawl then stays on the seed's host and its subdomains, on the same port. Only `http(s)` links are followed.
- A crawl in which every fetch failed reports `Failed`, not `Completed`.
