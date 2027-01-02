---
title: "Telecom data and observability: measurements, alarms, topology and changes"
description: "Which sources are needed to investigate a network fault, how to model them and connect them to each other, and why topology matters most."
date: 2027-01-02
translationKey: "telecom-data-observability"
parent: "telecom-ai-network-assurance"
order: 3
categories: ["data-engineering", "data-modeling"]
cover:
  src: "/assets/images/posts/dati-telecom-osservabilita.svg"
  alt: "Four sources, namely measurements, alarms, changes and tickets, flow into a map of the network: a shared node connects several cells, and a dashed link marks a point where the map does not match the network"
tags: ["Telecom", "Observability", "Data Engineering", "Data Modeling"]
draft: false
---

Imagine that the investigation of Thursday, 6:20 pm, goes differently. There are still 14 slow cells, and the faulty node is the same one. But one of the 14 was moved to that node three weeks ago, and nobody updated the inventory.

The reviewer agent asks its question: are there degraded cells that do not go through that node? The map says yes, one. The right diagnosis is called into doubt by a wrong row, and no [language model](/glossary/#llm), however capable, has any way of noticing on its own.

In the previous articles I described the [tasks](/posts/introduction-to-agentic-aiops/) and the [architecture](/posts/enterprise-architecture-agentic-aiops/) of the system. Here I go down into the data layer: which sources are needed, how they connect, and how to tell whether it is the network that is faulty or its measurement.

## Monitoring and observing are not the same thing

**Monitoring** answers questions decided in advance: is the cell on? Is throughput below the threshold? **Observability** is the ability to ask new questions about a system by looking at it from the outside, without knowing its inner workings. OpenTelemetry, the leading open project for software telemetry, ties it to one question in particular: why is this happening?

For our project the difference is concrete. Nobody has prepared a dashboard called “slow cells that share a node changed the night before”. The agents must be able to compose that question on the spot, and they can do so only if the data can already be connected.

## The network in brief

A video reaching our mobile phone crosses three parts of the network, which are:

![The path of a video through the network. Phones connect by radio to three cells; the three cells come together in a single aggregation node, followed by the router, the core and the internet. Three boxes mark the radio, transport and core networks; an arrow shows the video travelling from the internet, upstream, to the phone, downstream](/assets/images/posts/dati-telecom-osservabilita/en/percorso-rete.svg)

- The **radio network** connects phones to the cells, meaning the areas covered by the antennas.
- The **transport network** carries traffic from the antennas to the centre. Aggregation nodes bring together the traffic of many cells.
- The **core network** recognises users, manages connections and routes traffic to the outside.

We can think of the network as a river: the source is the internet, the mouth is the phone. **Upstream** is whatever the video crosses first, **downstream** whatever it crosses afterwards. For the aggregation node, the router and the core are upstream; the cells and the phones are downstream.

One rule follows: **whoever is downstream suffers the faults of whoever is upstream**. If a cell fails, only the phones connected to that cell are affected. If the aggregation node fails, all the cells that receive their traffic from it slow down, even if they are working properly.

That is why a transport node in trouble shows up as a problem with the cells: that is where users’ experience is measured. The symptom and the cause sit in different archives.

## Six sources, six questions

| Source | Question it answers | Form of the data | Its limit |
| --- | --- | --- | --- |
| Performance measurements | How well is it working? | Time series | Says that something changed, not why |
| Alarms | What has a device reported? | Events with a start and an end | Silent if no threshold is crossed |
| Logs | What happened inside the device? | Text with a timestamp | High volume, different formats |
| Topology | What depends on what? | Graph | Ages without warning |
| Changes | What was touched, when and by whom? | Events | Records what was declared |
| Tickets | What have people noticed? | Free text | Arrives late, and is incomplete |

None of them is enough. On Thursday the alarms say nothing, the measurements point to the symptom, the topology to the shared point and the changes to the probable cause. **The value lies in the intersections.**

The last row of the table is less weak than it looks: a customer who calls is an independent sensor, and can report a problem that no measurement shows.

### The measurements in our scenario

For 5G networks, the names and formulas of many measurements are defined by a standard, 3GPP’s TS 28.552. **3GPP** is the international collaboration between standards bodies that writes the technical rules for mobile networks, from 3G to 5G. Thanks to those rules, phones and equipment from different manufacturers work together. **TS** stands for *Technical Specification*: a numbered document that is updated over time.

TS 28.552 is the document devoted to 5G performance measurements. For each measurement it states, among other things, the name, what it counts, how it is obtained and the unit it is expressed in. It is needed because “average throughput” calculated in two ways gives two numbers, and a meaningless comparison.

| Measurement | What it means | Thursday, from 6:20 pm |
| --- | --- | --- |
| Average throughput per user | How fast data arrives | Falling on the 14 cells |
| Latency | How long a packet takes | Rising on the 14 cells |
| Signal quality | How clean the radio link is | Normal |
| Radio resource usage (PRB) | How much of the cell’s capacity is taken, from 0 to 100% | Not saturated |
| Packets lost on the node | How much data the node drops | Rising |

**PRBs**, *Physical Resource Blocks*, are the portions into which a cell’s radio capacity is divided. This row is valuable because it eliminates a hypothesis: if nearly all of them are taken, the cell is congested. Here they are not, so users slow down even though the cell still has room.

## The model: three forms, one identity

Anyone who has designed a data warehouse will recognise much of the picture:

- **Measurements**: a fact table. One row holds a cell, an indicator, a measurement period and a value.
- **Events**: alarms, changes and tickets. Each row has an object involved, a start and, when there is one, an end.
- **Entities and relationships**: cells, nodes, links. These are the dimensions, plus a table that says who depends on whom.

What holds them together is an **identity registry**. The same cell may be called `MI-EST-0412-A` in the inventory, have a numeric code in the measurements and appear as “via Roma site, sector 1” in a ticket. The registry assigns a unique identifier and keeps all the other names, along with the source they come from.

It looks like an administrative detail, but everything else depends on it. Without a common name, an agent can read the right alarm and the right cell without knowing that they refer to the same thing.

## Topology, and its history

Topology is a **graph**: the nodes are the devices, the edges are the links. An IETF standard, RFC 8345, describes it in just this way, and adds a useful idea: networks have layers, and a link in one layer can state which elements of the layer below it relies on. This is what makes it possible to trace a slow cell back to a node the radio network knows nothing about.

### Today’s map does not explain yesterday’s fault

The easiest mistake is to keep only the current topology. If an investigation opens on Friday into a fault from Thursday, and a cell was moved overnight, the current map describes a network that did not exist at the time of the fault.

To see what “moving a cell” means, we need to take a step back. The **cell** talks to the phones by radio, but it cannot reach the internet on its own: it needs a road to the rest of the network. The **aggregation node** is the first junction on that road. It receives the traffic of many cells, over fibre or a radio link, and forwards it towards the core; on the way back it sends each cell the data meant for its phones. It is a bit like the junction that all the cars of a neighbourhood go through: if it is blocked, the neighbourhood’s streets are fine, but nobody gets far.

The operator decides which node each cell connects to, and the choice can change, for example to spread the traffic better. When it does, the antenna stays where it is: only the road its data takes changes.

So every link between a cell and a node has a period of validity:

| Cell | Node | Valid from | Valid to |
| --- | --- | --- | --- |
| Cell 14 | Node B | 10 March 2025 | three weeks ago |
| Cell 14 | Node A | three weeks ago | ongoing |

The table reads like this: until three weeks ago the traffic of cell 14 went through node B, and since then it has gone through node A. If node A fails on Thursday, cell 14 slows down. Anyone looking at the old row would search for the problem on node B, which is working.

Anyone who works with *slowly changing dimensions* (type 2) already knows the technique. The question becomes: **what did the network look like on Thursday at 6:20 pm?**

Stricter checks need a second date: when the system *learned* of the relationship. That separates “the map was wrong” from “the agent misread the map”, which call for very different corrections.

### The shared node is not enough

With the history available, the search for the shared point is a query. Suppose `cell_path` contains one row for each cell and each node its traffic crosses:

```sql
SELECT p.node,
       COUNT(*)      AS cells_served,
       COUNT(d.cell) AS cells_degraded
FROM cell_path p
LEFT JOIN degraded_cells d ON d.cell = p.cell
WHERE p.valid_from <= :incident_start
  AND (p.valid_to > :incident_start OR p.valid_to IS NULL)
GROUP BY p.node
HAVING COUNT(d.cell) > 0
ORDER BY cells_degraded DESC, cells_served ASC;
```

The column that matters is `cells_served`. The 14 cells share the aggregation node, but also the next router and the core, which serve a great many perfectly healthy cells too:

| Node | Cells served | Degraded cells |
| --- | --- | --- |
| Aggregation node A | 14 | 14 |
| Regional router | 1,200 | 14 |
| Core | 10,000 | 14 |

Asking only “what do they have in common?” would give three answers. The comparison with the healthy cells leaves one. The cells that work are evidence just as much as those that do not.

It is not a cause yet: it is the place to look for one. Getting from the shared point to the cause is the subject of the fifth article in the series.

### Declared and observed

The map can come from two places. The **inventory** says how the network should be, because someone recorded it. The **network itself** says how it is: many devices know which neighbours they are connected to.

The project keeps both and compares them every day. Where they agree, the relationship is reliable. Where they differ, it does not choose silently: it flags the difference, and passes it to the agents along with the data. In the opening scene, the reviewer would have read “cell 14 is on node B according to the inventory, on node A according to the network”. That is a useful doubt, not a refutation.

A 2026 paper, co-authored by a Dutch operator, goes in a similar direction. It puts logs, metrics and configurations of the core network in a graph that keeps the validity of each state over time, and extracts from the graph the part that concerns the incident. The authors also analysed the severe incidents of a major European operator: the largest category is the one with an **unidentified** cause, and the second is configuration errors. It is a single operator, and it concerns the core network, but that is exactly the type of fault behind our Thursday.

## Time is the most treacherous data

Connecting different sources means comparing times, and times lie in three ways.

**Time zones and clocks.** The change log writes 2:10 am in local time, while the device may write it in UTC. In Italy the difference is one hour in winter and two in summer: enough to make a change look later than the fault it caused. The rule is to store everything in UTC, synchronise the clocks and convert only when showing the data to a person.

**Happened and arrived.** The measurement for 6:20-6:25 pm may arrive at 6:27, or at 6:40 if a link is slow. Both times should be stored, and calculations use the first. What remains is deciding how long to wait for latecomers. Tools such as Apache Flink use a *watermark*, which is a declaration: up to this time, all the data should have arrived. Waiting longer gives a fuller picture and a slower diagnosis. In our budget the wait is two minutes; whatever comes later updates the data, and the update stays visible.

**Granularity.** Cells give one value every 5 minutes, while a transport node may give one every 10 seconds. Comparing them takes aggregation, and averages hide things: 20 seconds of heavy losses, diluted over 5 minutes, look like very little. That is why, alongside the average, we keep the maximum value for the period.

## Is it the network or the measurement?

A system that watches the network through its data sees two faults as if they were one. If the measurements disappear, the cell may be off, or whatever collects them may have stopped.

| What we see | If it is the network | If it is the measurement | How to tell |
| --- | --- | --- | --- |
| No data from one cell | The cell is off | The file did not arrive | Is there an alarm? Do neighbouring cells have more traffic? |
| No data from many cells | A widespread fault | The collection system has stopped | Do the cells depend on the same node or the same collector? |
| The same value for hours | Rare | A stuck counter | Are the cell’s other measurements moving? |
| A sudden jump | A real degradation | A changed formula or unit | Did it coincide with a software update? |

Two rules prevent the worst mistakes.

**Missing is not zero.** A missing value replaced with zero becomes a collapse in throughput, and the collapse becomes an anomaly. Missing data stays missing, and is counted as such.

**Quality travels with the data.** The 3GPP format for measurement files already has a field, `suspect`, which flags a value that is not very reliable. Too often it gets lost at the first load. In this project it stays with the value all the way to the agent, along with how complete the period is. A diagnosis built on half the measurements may be right, but whoever reads it has to know.

## With which technologies

We start from the volumes estimated in the architecture article: about 1,700 values per second, 144 million a day. That is a lot for a transactional database, and not much for tools built for this job.

| Component | What it does | Initial choice | When to change |
| --- | --- | --- | --- |
| Data transport | Receives the streams and keeps them so they can be read again | Apache Kafka | An equivalent managed service, if the team is small |
| Processing | Checks, aligns times, links identities | Apache Flink | Batches every few minutes, if the delay is acceptable |
| Measurements | Stores and aggregates the time series | ClickHouse | TimescaleDB, to stay on PostgreSQL |
| Topology, identities, events | Relationships with their history | PostgreSQL | A graph database, if paths become long and variable |
| Documents and logs | Text search | OpenSearch | The log archive already in use |

The choice I would discuss most is the fourth. **Topology is a graph, but that does not force us to use a graph database.** With tens of thousands of elements and paths of a few steps, relational tables with validity dates and recursive queries are enough, and the team already knows them. A graph database pays off when the questions become exploratory: alternative paths, dependencies across many levels, layers that intersect. The cost of starting simple is a possible migration. The cost of starting complex is paid every day.

## Where to start

With limited resources, the order is not that of the volumes:

1. **Identities**: a single name for the cells and nodes of one area.
2. **Topology with its history**, even if imperfect, with a date for every relationship.
3. **Changes**, linked to the same nodes. They are little data and explain a lot.
4. **Measurements**, with completeness and reliability beside the value.
5. **Alarms, logs and tickets**, which enrich a picture that is already connected.

People usually start from the measurements, because there are many of them and they make good-looking dashboards. But a measurement without topology can only say that something is wrong.

Before adding the agents there is a simple test: take ten past incidents and ask, for each one, whether the stored data would have allowed a person to reach the cause. If the answer is no, an agent will not get there either.

## In short

Measurements say that something has changed, topology says where to look, changes say why. They work together only if they share an identity, comparable times and a history. The rest is knowing how far to trust them: every value, every link on the map.

Now that the data is there, we need to know when it is strange. The next article is about anomaly detection: how to recognise a real degradation among peaks, habits and noise.

## Sources

Pages used to write and check this article.

- [Observability primer](https://opentelemetry.io/docs/concepts/observability-primer/) (OpenTelemetry): the definition of observability
- [ETSI TS 128 552](https://www.etsi.org/deliver/etsi_TS/128500_128599/128552/16.16.00_60/ts_128552v161600p.pdf) (3GPP TS 28.552): 5G performance measurements, including average throughput per user and PRB usage
- [ETSI TS 132 435](https://www.etsi.org/deliver/etsi_ts/132400_132499/132435/19.00.00_60/ts_132435v190000p.pdf) (3GPP TS 32.435): the format of measurement files and the `suspect` field
- [RFC 8345](https://www.rfc-editor.org/rfc/rfc8345.html) (IETF): the model of topology as a layered graph
- [PRISM: Cross-Layer Observability Framework for Mobile Core Networks](https://www.nitindermohan.com/documents/2026/pubs/ifip26-prism.pdf) (VodafoneZiggo and TU Delft, 2026): the graph with the history of states and the analysis of one operator’s incidents
- [Timely Stream Processing](https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/) (Apache Flink): event time, processing time and watermarks
