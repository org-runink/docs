---
type: Concepts
title: "Grounding"
description: "Grounding gives an agent evidence from your own indexed records, found by word search rather than embeddings, so answers cite the passage they came from. This page covers what is indexed, how tenants are kept apart and how to read a result."
tags: [face, user, concepts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "Concepts"
x-runink-order: 10
resource: "https://docs.runink.org/face/user-guide/concepts-grounding/"
---

# Grounding

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

**Grounding** means giving an agent evidence from the tenant's own records, so that it
reasons over what your data says rather than only its prompt. Every grounded result
cites the passage it came from.

FACE does not use embeddings or a vector index for this. Each indexed passage is a plain
text file. A search first narrows to the best word-matching passages (a word index), then
searches those passages by text, and no model ranks the result.

## What is searched

FACE searches the passages it has indexed for your tenant, plus a platform-wide scope:

- **Ingested documents.** A files or SFTP connection has an **Index documents** action on its row in **Settings › Integrations › Data sources**. It lists the connection's documents, shows what would be indexed and what is left out and why, and then indexes them in passages. An object larger than 20 MiB is skipped with the reason, never truncated.
- **Fetch samples.** The text samples a fetch takes from your sources while it clusters them are kept as passages, so a later question can search them.
- **Retained web research.** Pages found by FACE's web research are kept as fetched text, never as a model's answer.

FACE refuses to index its own state (its configuration or runtime files) as evidence.

An operator can also point a deployment at a directory of reference material with
`FACE_DCI_CORPUS_DIR`. FACE only reads that directory. With none set, the deployment has
no reference directory and nothing is cited from one.

When a search finds nothing, FACE says the data has nothing to say. When the data can't
be searched at all, FACE says that instead, so "our data says nothing" and "retrieval is
unavailable" are never confused.

`KnowledgeService` serves the corpus: `IngestConnection` reads a connection's documents
into it, `Search` searches it and `DocumentCount` counts what it holds. Ingesting runs
inside the server, never as a separate tool, and calls no model.

## Per-tenant scoping

Each tenant's material is kept apart from every other tenant's, in its own directory. A
document is always filed under the tenant of the signed-in session, never under a tenant
named inside the document, and a search reads only the caller's own scope and the
platform-wide scope.

## Durability

Every passage is written to the instance's blob store before it can be searched: your
object store when one is configured, and otherwise a local directory with owner-only
permissions. At start-up the searchable files are rebuilt from those blobs, so a restart
loses nothing. The index holds document text, so it is treated as customer data at rest.
**Security** describes how it is sealed at rest.

## Reading the results

- **A grounded answer is not a correct answer.** Retrieval supplies context; the model can still misread it.
- **A hit is a word match, not a meaning match.** A passage that says the same thing in other words may not be found. Ask with the words the documents use.
- **Grounding is only as good as what was indexed.** An empty index grounds nothing, and that is reported as an absence, not as a finding.
