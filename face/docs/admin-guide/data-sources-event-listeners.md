---
type: Guide
title: "Event listeners"
description: "Run a brief when your data changes: the PostgreSQL change-event ledger your DBA installs, the Kafka listener that needs nothing, how to set up an event-triggered brief, what an event-fired run reports, and what the listener counts."
tags: [face, admin, data-sources]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Data Sources"
x-runink-order: 20
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/event-listeners/"
---

# Event listeners

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

A **data listener** follows one connection's stream of business changes: rows
changed in a PostgreSQL database, or records produced to a Kafka topic. It counts
them, meters them, and hands them to **briefs that run when data changes**. Each
such brief runs a fetch when the changes you ask for arrive.

The listener itself reads only each change's coordinates (where, what kind, which
key), never its values. The run it fires is a fetch like any other: it reads the
connection's tables with the connection's own login, reads back the rows that
changed, and reports which business rules those rows conform to or break.

FACE installs nothing in your source. For PostgreSQL, your database administrator
installs the change-event ledger once (below).

The data listener is not the **Metadata listener** panel on a connection in
**Settings > Integrations > Data sources**, which is meant to watch a source for
schema changes. Installing a metadata listener from FACE is not available yet: the
panel stores its settings and says that nothing runs them. The data listener
described here is switched on only by a brief, and the two are separate.

## Which sources

| Source | How it listens | What you install |
| --- | --- | --- |
| PostgreSQL | `LISTEN` on a channel, then reads a change-event ledger table | The ledger, once, by your DBA (below) |
| Apache Kafka | Reads every partition of the connection's topics from the latest offsets | Nothing |

Other source types have no data listener. Listening runs on the managed runner
only. A connection bound to a self-hosted runner is reported **NOT LISTENING**
with that reason, and is never moved to another runner.

The connection must also meet the **Security requirements**: a stored connection
that does not is refused before the listener dials it.

## PostgreSQL: the change-event ledger

The listener needs your database to say what changed. It uses an ordinary trigger,
a ledger table and `NOTIFY`, not logical replication:

- Logical replication needs `wal_level=logical`, a role with `REPLICATION`, and a
  replication slot. A slot whose consumer is away keeps WAL without limit, which
  can fill the database's disk.
- The ledger costs one small row per change and keeps least privilege: the
  connection's login needs only `SELECT` on one more table. `NOTIFY` is only a
  wake-up call. A listener that was disconnected reads every ledger row after the
  last one it saw, so nothing is lost.

Your database administrator runs this once, adapting the table list. Each trigger
names its table's business-key column. The ledger records the schema-qualified
table and that column, so an event-fired run can read the changed row back. Grant
the connection's login `SELECT` on the ledger and on the tables it reads.

```sql
CREATE TABLE ops.change_events (
  seq         bigserial   PRIMARY KEY,
  occurred_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  table_name  text        NOT NULL,   -- schema.table
  op          text        NOT NULL CHECK (op IN ('INSERT', 'UPDATE', 'DELETE')),
  key_column  text        NOT NULL,
  row_key     text        NOT NULL
);

-- TG_ARGV[0] names the table's business-key column.
CREATE FUNCTION ops.record_change() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE k text; s bigint;
BEGIN
  IF TG_OP = 'DELETE' THEN k := to_jsonb(OLD) ->> TG_ARGV[0];
  ELSE k := to_jsonb(NEW) ->> TG_ARGV[0]; END IF;
  INSERT INTO ops.change_events (table_name, op, key_column, row_key)
    VALUES (TG_TABLE_SCHEMA || '.' || TG_TABLE_NAME, TG_OP, TG_ARGV[0], COALESCE(k, ''))
    RETURNING seq INTO s;
  PERFORM pg_notify('face_ops_events', s::text);
  RETURN NULL;
END;
$$;

CREATE TRIGGER shipments_change AFTER INSERT OR UPDATE OR DELETE ON ops.shipments
  FOR EACH ROW EXECUTE FUNCTION ops.record_change('shipment_id');

GRANT SELECT ON ops.change_events TO face_reader;
```

Table and column names must be lower case. By default the listener reads
`ops.change_events` and listens on the channel `face_ops_events`. To use other
names, set two properties on the connection: `face.events.ledger`
(`[schema.]table`, lower case) and `face.events.channel` (lower case).

The listener starts at the ledger's current end: it reports what happens while it
runs, not the ledger's history. After a runner restart it resumes from the last
position it saw. If the login cannot read the ledger, the listener says so and
asks for the install and the `SELECT` grant. The ledger grows by one row per
change, so delete old rows on your own schedule.

## Apache Kafka

Nothing to install. The listener reads the connection's topics (its **Topics**
prefix filter, or every non-internal topic) without a consumer group, so it never
moves an offset your own consumers depend on. It starts at each partition's latest
offset: it reports what is produced while it runs, not the topic's history. A Kafka
event carries its topic and record key. There is no row to read back, so the run's
rule results cite record keys. The operation of a Kafka event is `PRODUCE`.

## Set up an event-triggered brief

The listener has one switch: the briefs that run when its data changes. Saving an
active brief of that kind turns the connection's listener on. Pausing or deleting
the last one on that connection turns it off.

1. **Check the connection.** In **Settings > Integrations > Data sources**, the
   PostgreSQL connection must pass Test with the login that will read it, and the
   ledger must be installed. A Kafka connection needs nothing more.
2. **Open a new brief.** Open **Briefs** in the rail and select **CREATE NEW
   SCHEDULE**. The editor is titled **New brief**. Under **What to ask**, type the
   question each run asks, or pick one under **Start from a common question**.
3. **Choose When data changes.** Under **When**, select **When data changes**. The
   time options give way to the event settings.
4. **Say which changes count.** The note under these settings says that saving turns
   the connection's data listener on, on the managed runner, and installs nothing.
   Under **Where to look**, tick the connections each run reads.
   - **Listen to**: the PostgreSQL or Kafka connection. Only those types are listed.
   - **Run after this many events**: `1` analyses every change, `5` a batch of five.
   - **Wait for more events (seconds)**: so a burst of changes becomes one run. 0 to 3600.
   - **At most one run every (minutes)**: the cooldown. The default is 10 minutes, the
     least is 1 minute and the most is 24 hours.
   - **Only tables or topics starting with**: for example `ops.freight_invoices`.
     Empty means all.
   - **Only this change**: **INSERT**, **UPDATE**, **DELETE** or **PRODUCE**. **Any
     change** means all.
5. **Save.** Select **Save brief**. On Briefs the new brief's card shows the **EVENT**
   chip beside **ACTIVE**, and **NEXT RUN** reads **On the next matching event**.
6. **Watch the listener.** **DATA LISTENERS** heads the Briefs page, one row per
   connection. It shows the state the runner last reported (**LISTENING**,
   **STARTING**, **DEGRADED**, **NOT LISTENING** with the reason, or **OFF**), the
   events and bytes read, how long it has listened, and **Metered to**. The control
   plane polls the runner every 15 seconds, so the row reads **LISTENING** shortly
   after you save.
7. **Read what the run found.** When matching events arrive, the card's **LAST
   TRIGGER** shows how many events fired the run and the first of them (table or
   topic, operation, key), how many of their rows were read back and how many are no
   longer there, the run's outcome, and, when the analysis finishes a few minutes
   later, **RULE RESULTS FROM THESE CHANGES**. Each rule shows its verdict, its id
   and category, and **Rows:** the keys of the rows it is about. The same rules
   appear among the business rules on **Why**.

## What an event-fired run reports

A brief that runs when data changes fires a fetch with the events that fired it
(the first and the newest, at most 25) and the connection that saw them. For
PostgreSQL, the runner reads back the rows those events name, at most 50, with the
connection's own login: a parameterised `SELECT` by key on each table. A key whose
row is gone (deleted since) is reported as gone, never guessed. The
analysis receives them as the changes that triggered the run and gives each rule it
finds the keys of the triggering rows it is about.

Only keys that really fired the run are kept. A key the analysis cites that was not
a triggering row is dropped, and a rule that cites none is not attributed to the
run. Each result is shown with the rows it rests on, so you can check it against the
source. An event-fired run never reuses an earlier answer to the same question: its
subject is the rows that fired it.

## Usage counters

A listener's activity is counted against the account of the person who created the
brief that switched it on:

| Metric | Quantity |
| --- | --- |
| `listener_events` | events read |
| `listener_seconds` | seconds spent listening |

Each record is written once: a repeated report or a restarted control plane never
records the same usage twice. Briefs shows the account next to **Metered to**, with
the events and bytes read.
