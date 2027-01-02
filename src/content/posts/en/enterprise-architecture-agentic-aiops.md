---
title: "The enterprise architecture of an agentic AIOps system"
description: "Layers, data flows, integrations and security boundaries: the overall design of the system, and the architectural decisions with their alternatives."
date: 2026-12-31
translationKey: "enterprise-architecture-agentic-aiops"
parent: "telecom-ai-network-assurance"
order: 2
categories: ["data-architecture"]
cover:
  src: "/assets/images/posts/architettura-enterprise-aiops.svg"
  alt: "Six layers narrow towards the top, from network sources to people: sources, data, analysis, agents, action, people. On the right, a control column runs across all of them"
tags: ["System Design", "Data Architecture", "AIOps", "Event-Driven"]
draft: false
---

In demos, an agent system fits in a single picture: a [language model](/glossary/#llm) in the middle, a few tools around it, a convincing answer. In a telecom operator, that part may be the smallest in the whole design.

Around it are systems that have existed for years and that nobody will replace: alarm management, network inventory, ticketing, the change log. There is data arriving every few minutes from thousands of cells. And there are rules about who can see what, and who can touch the network.

In the [introductory article](/posts/introduction-to-agentic-aiops/) I divided the work between [machine learning](/glossary/#machine-learning), automation, agents and people. Here that division becomes an architecture: the layers, the path of an event and the main decisions, including the alternatives I ruled out.

## Requirements before components

An architecture is judged against requirements. We know the functional ones: monitor, recognise anomalies, investigate, propose. It is the others that shape the design.

| Requirement | Design target | Consequence for the architecture |
| --- | --- | --- |
| Time to diagnosis | Under 30 minutes from the start of the degradation | Continuous detection, not overnight |
| Traceability | Every conclusion points to the data behind it | The evidence is stored, not just the answers |
| No autonomous changes | The network changes only after approval | Reading and acting follow separate paths |
| Graceful degradation | If the agents stop, monitoring continues | Agents depend on detection, never the reverse |
| Model independence | Change the LLM without rewriting the system | The model sits behind a common interface |

These are targets chosen for this project, not industry figures. Another operator might want five minutes, and would have a different architecture.

### Orders of magnitude

A simple calculation guides half of the choices. Assume a network of 10,000 cells, 50 indicators per cell and one measurement every 5 minutes:

- 10,000 × 50 = 500,000 values every 5 minutes;
- about 1,700 values per second, on average;
- 144 million values per day.

On the other side, the incidents worth investigating might be a few dozen a day. The two numbers are millions of times apart, and they cannot go through the same components. The first flow needs cheap, continuous processing. The second can afford slow, expensive reasoning.

**The architecture is, first of all, a funnel**: each layer reduces the volume and increases the meaning.

## The overall view

```text
┌───────────────────────────────────────────────────┐ ┌─────────────┐
│ 6. PEOPLE         operations centre, approvals    │ │             │
├───────────────────────────────────────────────────┤ │   CONTROL   │
│ 5. ACTION         proposals, procedures, checks   │ │             │
├───────────────────────────────────────────────────┤ │  identity   │
│ 4. AGENTS         coordinator, specialists,       │ │  permissions│
│                   reviewer                        │ │  traces     │
├───────────────────────────────────────────────────┤ │  costs      │
│ 3. ANALYSIS       anomalies, correlation,         │ │  quality    │
│                   incidents                       │ │             │
├───────────────────────────────────────────────────┤ │             │
│ 2. DATA           time series, events,            │ │             │
│                   topology, knowledge             │ │             │
├───────────────────────────────────────────────────┤ │             │
│ 1. SOURCES        radio, transport, core,         │ │             │
│                   management systems              │ │             │
└───────────────────────────────────────────────────┘ └─────────────┘
```

**1. Sources.** The network and the systems that manage it. The project does not modify them: it connects to them.

**2. Data.** The layer that makes the sources comparable. It holds four kinds of data with different needs: [time series](/glossary/#time-series) for measurements, events for alarms and changes, a graph for the [topology](/glossary/#topology), documents for procedures and past incidents.

**3. Analysis.** Statistics and machine learning turn measurements into anomalies, and anomalies into incidents. This is where the volume collapses.

**4. Agents.** They start when there is an incident. They read data through defined tools and produce a diagnosis with its evidence.

**5. Action.** It turns the diagnosis into a proposal based on a known procedure and, once approved, hands it to the automation systems already in use.

**6. People.** They see the diagnosis, the evidence and the doubts. They approve, correct or reject.

**Control** runs across every layer, because identity, permissions, traces and costs cannot be added at the end. It is the part most often missing from demos, and the one that decides whether a system reaches production.

## The path of an event

Let’s follow Thursday’s degradation, which began at 6:20 pm, through the layers. The times are a design budget: how long each step may take, not how long it took.

| Step | Layer | What happens | Budget |
| --- | --- | --- | --- |
| 1 | Sources | The cell closes its measurement period | 5 min |
| 2 | Data | The measurement arrives, is checked and linked to the right cell | 2 min |
| 3 | Analysis | The value is anomalous; a second measurement is awaited as confirmation | 5 min |
| 4 | Analysis | The 14 cells become a single incident | 1 min |
| 5 | Agents | Hypotheses, checks, review | 10 min |
| 6 | Action | The proposal is ready for whoever has to decide | 1 min |

The total is 24 minutes. The interesting part is how it splits: more than half goes by before any artificial intelligence starts investigating, between the measurement period, data arrival and confirmation. A faster model would only improve step 5. To go much lower, you would have to **measure more often**, and therefore collect and store more data.

It is a concrete choice: for performance measurements [3GPP](/glossary/#3gpp) allows periods of 5, 15 or 30 minutes and longer. With 15 minutes instead of 5, the same path would take more than 40 minutes, all else being equal.

## Connecting to what exists

An operator already has the systems we need. The question is how to read them without building a custom integration for each one. Standards help:

| What we need | System | Reference standard |
| --- | --- | --- |
| Performance measurements | Radio and core network management | 3GPP TS 28.550, by file or streaming |
| Telemetry from transport equipment | Routers and aggregation nodes | OpenConfig gNMI |
| Alarms | Alarm management | TM Forum TMF642 |
| Topology and equipment | Resource inventory | TM Forum TMF639 |
| Changes | Change management | TM Forum TMF655 |
| Tickets | Support and faults | TM Forum TMF621 |

A standard, however, settles the form and not the meaning. The alarm may call a cell one thing and the inventory another, and neither interface says they are the same cell. An experienced person knows. An agent does not.

A November 2026 study measured the weight of this gap on a synthetic 5G network. The same agent carried out the same tasks in two ways: with the standard interfaces, and with a **semantic layer** that states the equivalences between systems. With the more capable model, data requests halved, from 18.7 to 8.5 per task, and on the larger dataset the share of tasks solved went from 78% to all of them. It is a single study, on synthetic data, but the message is familiar to anyone who works with data: **the relationships that stay in people’s heads are an agent’s first limit**.

That is why the project’s data layer includes an [identity registry](/glossary/#identity-registry), which links the names of the same resource across systems, and a graph of the topology. This is data modelling work, not AI.

## Security boundaries

A system that reads from the whole network is an attractive target, and an agent can be deceived even by text written in a ticket. Three boundaries reduce the possible damage.

**Reading and acting are separate.** Agents have read-only credentials. The component that executes has its own credentials and accepts only approved proposals. Even an agent completely out of control would have no way to modify a node.

**Tools are few and explicit.** An agent is not given access to a database: it is given functions such as “measurements for this cell in this interval”. These can be exposed through [MCP](/glossary/#mcp), the open protocol for connecting models and tools. Its specification warns that descriptions of a tool’s behaviour should be considered untrusted unless they come from a trusted server. A “read-only” label is information: the real permission lives in the system underneath.

**Personal data stays out.** Diagnosing a degradation takes measurements per cell, not the behaviour of an individual. Customer impact is expressed in aggregate counts. It is also a prudent choice: in Europe, traffic and location data have specific rules in the ePrivacy Directive, on top of the general ones on data protection.

## The decisions, and the alternatives ruled out

An architecture is best understood from what it rejected. These are the choices that weigh most.

| Decision | Alternative ruled out | Why | What it costs us |
| --- | --- | --- | --- |
| Agents start on an incident | Agents reading the continuous stream | Predictable costs and results | A fault that goes undetected is not investigated |
| Streaming for measurements and alarms, batch for inventory and documents | Streaming for everything | Topology changes slowly: speed would not help | Two modes to operate |
| A store suited to each kind of data | One database for everything | Time series and graphs are queried in very different ways | More components, and an identity registry to maintain |
| A central coordinator | Agents talking freely to each other | A traceable path, a controllable stop | The coordinator is a critical point |
| Specific, read-only tools | Free access through SQL | Fewer errors, clear permissions, limited costs | Every new question may need a new tool |
| Execution left to existing automation | An agent acting on the equipment | Controls and procedures already proven | We depend on what those systems cover |

The last column is the one usually missing from presentations. A decision without a cost is not a decision: it is a preference, or a cost we have not found yet.

The row I consider most delicate is the first. If detection does not see the problem, the agents will never start, however capable they are. One safety valve is to let a person open an investigation too, starting from a customer report.

## What to build first

The full design should not be built all at once. A reasonable order follows the dependencies:

1. **Data and identities** for a single geographical area: measurements, alarms, topology, changes.
2. **Detection and correlation**, useful on their own even without agents.
3. **A read-only investigation**, compared with the one people carry out.
4. **The proposed fix**, with approval.
5. **Extension** to other areas and other types of fault.

Each step produces something useful even if the next one never comes. It is a good criterion for any architecture: if the value appears only at the end, the project has a single checkpoint, and it is the last one.

## In short

Agents occupy one layer out of six. They work if the ones below reduce the volume and state the relationships, and if the one alongside controls identity, permissions and costs. The language model is the easiest component to replace; the topology, the identities and the procedures are the hardest to rebuild.

The next article goes down into the layer that supports all the others: which data is needed, how to model it, and what happens when the map of the network does not match the network.

## Sources

Pages used to write and check this article.

- [Semantic Network Management: What Standardized APIs Leave Unsaid, and What It Costs AI Agents](https://arxiv.org/abs/2611.37761) (November 2026): the comparison between standard interfaces and a semantic layer
- [ETSI TS 128 550](https://www.etsi.org/deliver/etsi_TS/128500_128599/128550/16.05.00_60/ts_128550v160500p.pdf) (3GPP TS 28.550): measurement periods and data delivery by file or streaming
- [Open APIs](https://www.tmforum.org/oda/open-apis/table) (TM Forum): the list of interfaces, including TMF621, TMF639, TMF642 and TMF655
- [gNMI specification](https://github.com/openconfig/reference/blob/master/rpc/gnmi/gnmi-specification.md) (OpenConfig): configuration and telemetry of network equipment
- [Tools](https://modelcontextprotocol.io/specification/2025-06-18/server/tools) (MCP specification): human control and the reliability of tool descriptions
- [Directive 2002/58/EC](https://eur-lex.europa.eu/eli/dir/2002/58/eng) (EUR-Lex): the rules on traffic and location data
