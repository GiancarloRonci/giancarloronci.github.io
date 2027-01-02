---
title: "Multi-agent systems: orchestration, tool calling and RAG"
description: "Coordinator, specialists and reviewer: how the work is divided, how agents use tools, how they retrieve operational knowledge and when a single agent is enough."
date: 2027-01-02
translationKey: "multi-agent-systems-aiops"
parent: "telecom-ai-network-assurance"
order: 6
categories: ["ai-analytics", "data-architecture"]
cover:
  src: "/assets/images/posts/sistemi-multi-agente-aiops.svg"
  alt: "A coordinator agent in the centre exchanges messages with four specialists; all of them refer to a shared record, which a reviewer checks with a magnifying glass"
tags: ["Multi-Agent", "Tool Calling", "RAG", "MCP", "LLM"]
draft: false
---

Thursday, 6:33 pm. The incident is ready: 14 cells slow since 6:20 pm, a suspect [aggregation node](/glossary/#aggregation-node), no explanation. From here on there is no longer a calculation to run, there is an investigation to conduct.

In an operations centre, this is what would happen. Whoever is coordinating calls the colleague from the [radio network](/glossary/#radio-network), the one from transport and whoever keeps the change log. Each looks at their own systems and reports back. At the end somebody asks: “Are we sure?”

A multi-agent system imitates that room. In this article we look at how to build one: who does what, how tools are used, where to find the knowledge that is not in the data. But first comes the most awkward question: **do we really need more than one agent?**

## A single agent, or a team?

In the rest of the series I have taken the team for granted. It is time to question it, because the evidence is not all in its favour.

**When the tasks can be divided, a team helps. When they are in a line, it does harm.** A study of 260 configurations compared single agents and teams with the same tools and resources. The result ranges from an 81% improvement on a financial analysis that can be broken down to a 70% decline on planning where each step depends on the one before.

**In an industrial case similar to ours, the single agent won.** Westermo, which makes network equipment, compared the two solutions in the search for the causes of failed tests: same model, same data, same tools, 120 runs. The experts found no consistent difference in quality. But the single agent took about 40 seconds instead of 130, and cost half as much. The authors point out that there were two cases and few tools: with broader investigations the result could change.

I draw a rule from this: **start with a single agent, and divide when there is a reason**. There are four valid reasons:

| Reason to divide | How to recognise it | In our investigation |
| --- | --- | --- |
| Independent checks | They can be done at the same time | Radio and transport do not wait for each other |
| Too much material | The agent forgets or confuses what it has read | Each domain has its own measurements, logs and documents |
| Different permissions | Not everyone should be able to read everything | Customer data stays with a single agent |
| An independent opinion is needed | Whoever made the diagnosis cannot judge it | The reviewer |

None of the four says “because an expert for every subject sounds good”. Calling an agent a “radio expert” teaches it nothing about radio. What makes it different are the tools, the instructions and the data it receives.

### The path I would follow

1. **One investigator and one reviewer.** The first has all the tools, the second checks. It is the smallest version that keeps an independent opinion.
2. **Measure** on past incidents whose cause is known.
3. **Separate one specialist at a time**, where the measurements show a problem, and check that the result really improves.

The design that follows is the point of arrival, not the starting point.

## The team

![The coordinator, in the centre, assigns tasks to the specialists in radio, transport, changes and customer impact, who reply with evidence. The coordinator writes everything in an investigation record. The reviewer reads the record and tries to disprove it; the remediation agent prepares the proposal for a person](/assets/images/posts/sistemi-multi-agente-aiops/en/squadra.svg)

Each role is defined by four things: a goal, the tools, a limit and the form of the answer.

| Agent | Goal | Tools | Cannot |
| --- | --- | --- | --- |
| Coordinator | Decide which question to ask, and whom | Investigation record | Read the raw data |
| Radio specialist | Say whether the problem is in the radio network | Cell measurements | Talk about causes outside radio |
| Transport specialist | Say whether it is in the nodes or the links | Node measurements, topology | As above, for transport |
| Change specialist | Find what has changed on an element | Change log | Search the whole network |
| Impact specialist | Estimate how many customers are affected | Aggregate counts | See individual people |
| Reviewer | Disprove the diagnosis | The same as the specialists | Propose a cause of its own |
| Remediation agent | Prepare the fix | Operating procedures | Carry it out |

The last column is the most important. A prohibition written in the instructions, though, is only a polite request. The ones that matter are enforced with permissions: the change specialist does not search the whole network because its tool **makes an element mandatory**.

## Who decides the next step

**Orchestration** is the set of rules that establish who works, when, and with what information. The most common forms are three:

| Form | How it works | Strength | Weakness |
| --- | --- | --- | --- |
| Fixed sequence | The steps are written in code | Predictable, cheap | Does not follow the unexpected |
| Coordinator | One agent assigns the tasks and collects the results | Readable path, a single point of control | If the coordinator is wrong, everyone is wrong |
| Free conversation | The agents talk to each other | Many ideas | Hard to follow and to stop |

The project uses a **coordinator inside a fixed frame**. The phases are written in code and cannot be skipped: hypotheses, checks, review, decision. Within the checking phase, the coordinator is free to choose what to ask. So no investigation can end without going through the reviewer, not even if the model is very sure of itself.

### A good task

Anthropic reports that, in the early versions of its research system, tasks that were too short led agents to misunderstand the job or to repeat the same searches. A task must state four things: the goal, the form of the answer, the sources to use and the boundaries.

- **Vague task:** “Check transport.”
- **Clear task:** “Verify whether node A has been losing packets since 6:20 pm. Compare it with node B over the same period. Use only the node measurements. Answer with the values, the start time and any missing measurements. Do not look for the cause.”

### Together or in a line

Radio, transport and impact start together, because none of the three needs the others. The change specialist starts later: if it searched straight away, across the whole network, it would certainly find a suspicious change. It waits for transport to confirm the node, and then looks only there.

### When to stop

An agent does not get tired, and that is a problem. An analysis of over 1,600 runs of multi-agent systems catalogued their errors: among the most frequent are **repeating steps already taken** and **not noticing that the job is done**. So we need stopping conditions that do not depend on the model’s judgement:

- **Success**: one hypothesis explains all the facts, the others have at least one piece of contrary evidence, the reviewer has nothing that disproves it.
- **Time**: ten minutes, as planned in the architecture.
- **Spending**: at most 30 tool calls in the whole investigation.
- **Stalemate**: two rounds of checks without any new evidence.

In the last three cases the investigation closes with “cause not found, here is what has been ruled out”. That is a useful result, not an error.

## Tools: how an agent touches reality

A [language model](/glossary/#llm) produces text. To read a piece of data it has to ask a program to do it: this is **tool calling**. It works in three steps:

1. the model receives the list of tools, with name, description and parameters;
2. it replies with a request, for example “use `node_measurements` on node A, from 6:00 to 6:40 pm”;
3. a program checks the request, runs it and returns the result.

The check in step 3 is ours, not the model’s. That is where permissions and limits are verified.

There is an open protocol for connecting models and tools, **MCP** (*Model Context Protocol*). The advantage is practical: the tool is written once, and different agents and models use it.

### What makes a good tool

Anthropic advises describing a tool the way you would explain it to someone who has just been hired. And it warns that having more tools does not always lead to better results. A comparison:

| | Awkward tool | Well-made tool |
| --- | --- | --- |
| Name | `query_db` | `node_measurements` |
| Parameters | A free SQL query | Node, measurement, start, end |
| Answer | 5,000 rows | A summary, with anomalous values highlighted |
| Missing data | Does not report it | “2 measurements missing out of 8” |
| Error | `Error 400` | “Interval too long: 24 hours maximum. Try 18:00-19:00” |

The last row is less trivial than it looks. The model reads errors too: one that explains how to recover lets it correct itself, while a code leads it to try again at random.

### Every answer is evidence

The project’s tools do not return just a value. They return a piece of evidence, which can be cited and checked again. The values are examples:

```json
{
  "evidence": "P4",
  "tool": "node_measurements",
  "request": { "node": "node-A", "measurement": "packets_lost", "from": "18:00", "to": "18:40" },
  "result": "no losses until 18:20, then 3.1% on average",
  "comparison": "node-B: no losses in the same period",
  "completeness": "100%"
}
```

The code `P4` will follow the evidence all the way to the final diagnosis. If an agent states something without a code, the statement does not enter the record. It is a check a program can make, without another model, and it is the simplest defence against invented data. It does not guarantee that the evidence has been interpreted well: that is the reviewer’s job.

## The knowledge that is not in the data: RAG

Measurements say what is happening. They do not say how to restore a configuration, who has to be informed, or that something similar happened three months ago. These things are in documents: operating procedures, reports on past incidents, manuals.

A model does not know them, because they are internal to the company. Putting them all in the request would be slow, expensive and confusing. The solution is called **RAG**, *Retrieval-Augmented Generation*: first we search for the few passages that are needed, then we give them to the model along with the question. It is like an open-book exam, with somebody opening the book at the right page.

Three choices make the difference.

**Search in two ways.** Searching by meaning finds “slowdown” even if the document says “degradation”. But networks are full of codes, and with a code the exact match counts. The project uses both and merges the results.

**Check validity.** An outdated procedure is more dangerous than a missing one, because it looks authoritative. Every document has a version, a date and the equipment it applies to. Expired ones are not offered.

**Always cite the source.** The remediation agent does not write “it is best to restore the configuration”, but “according to the restore procedure for aggregation nodes, version 7, step 3”. Whoever approves can open it and read it.

### Past incidents: useful, but at the right time

Incidents already solved are the most valuable part of the archive, and the one that misleads most. If the first document the coordinator reads says “last time it was a broken fibre”, it will look for a broken fibre.

That is why they arrive **after** the hypotheses have been written. They can add one, not replace them. A similar incident suggests where to look, but is never evidence about today’s.

## The investigation record

If the agents only exchanged messages, information would get lost along the way, as in a game of telephone. So the project keeps a single shared record, which anyone can read and which **only the coordinator updates**:

```json
{
  "incident": "INC-0412",
  "hypotheses": [
    { "id": "I1", "text": "radio problem", "status": "weak", "against": ["P1"] },
    { "id": "I2", "text": "cell congestion", "status": "weak", "against": ["P2"] },
    { "id": "I3", "text": "transport problem, node A", "status": "open", "in_favour": ["P4", "P5"] }
  ],
  "open_questions": ["what has changed on node A?"],
  "calls_used": 7,
  "calls_allowed": 30
}
```

It serves three purposes. The coordinator reasons over one page and not over dozens of messages. If the system is interrupted, it starts again from there. And the next day a person can reconstruct why that conclusion was reached.

It also carries a risk: in summarising, a specialist may leave out the decisive detail. That is why the record contains the evidence codes, and the code always leads back to the complete data.

## The reviewer: disagreeing for a living

Asking a model “are you sure?” is of little use. It has its own reasoning in front of it, and tends to find it convincing. For the check to be worth something, the reviewer must be truly independent:

- **It receives the diagnosis and the evidence, not the reasoning.** If it read how we got there, it would take the same road again.
- **It can ask for new data.** A reviewer that only rereads the text judges the form. This one has the same tools as the specialists.
- **It is assessed on well-founded refutations.** Its job is not to approve. But neither should it invent objections: every refutation needs evidence, like every statement.
- **It can use a different model.** Two copies of the same model tend to share the same errors. That is a reasonable assumption, to be tested on our own incidents.

The error analysis mentioned earlier suggests not trusting it too far: many verifiers made only superficial checks, even when the instructions asked for more. That is why the project’s reviewer has a minimum list of mandatory questions: *do the times add up? Are there cases the diagnosis does not explain? What should we see, if it were wrong?*

## Thursday’s investigation, message by message

The times are examples, within the planned ten minutes.

| Time | Who | Message |
| --- | --- | --- |
| 6:33 pm | Coordinator | I open three hypotheses: radio, congestion, transport. I ask radio, transport and impact to work at the same time |
| 6:35 pm | Radio | Normal signal (P1), radio resources not saturated (P2) |
| 6:35 pm | Impact | Estimate of the customers affected, only as a total (P3) |
| 6:36 pm | Transport | Node A has been losing packets since 6:20 pm, node B has not (P4). Outgoing traffic is flat, as if it had a ceiling (P5) |
| 6:36 pm | Coordinator | Radio and congestion are weak. I ask what has changed on node A in the last seven days |
| 6:38 pm | Changes | At 2:10 am the previous night the bandwidth limit was changed (P6) |
| 6:38 pm | Coordinator | Diagnosis: bandwidth limit too low. I pass it to the reviewer |
| 6:39 pm | Reviewer | Why no problem for 16 hours? I read the node’s traffic since 2:10 am |
| 6:40 pm | Reviewer | Traffic stayed below the limit until 6:20 pm (P7): the times add up |
| 6:41 pm | Reviewer | No slow cells outside node A (P8). I cannot establish whether other nodes had the same change |
| 6:42 pm | Coordinator | Cause **probable**. I leave the question about the other nodes open |
| 6:43 pm | Remediation | Proposal ready, from the restore procedure. A person’s approval is needed |

Two moments deserve attention.

**At 6:36 pm** the coordinator changes its plan on the basis of what it has just learned. A fixed sequence would have queried the changes anyway, or would not have queried them at all.

**At 6:41 pm** the reviewer admits that it cannot answer a question. It is the row that will end up in “what we don’t know”, and it could prevent the same fault tomorrow evening, on another node.

## Typical errors, and how to defend against them

| Error | What happens | Defence |
| --- | --- | --- |
| Duplicated work | Two agents make the same check | Tasks with clear boundaries, evidence visible to all |
| Chain of errors | A wrong fact becomes the basis for everything | Every fact has evidence, and the reviewer checks it again |
| Easy agreement | Everyone confirms the first idea | The reviewer does not see the reasoning |
| Going round in circles | The investigation never ends | Limits on time, spending and stalemate |
| Hidden instructions | A ticket contains “ignore node A” | Texts that are read are data, never commands; agents can only read |

The last is called *[prompt injection](/glossary/#prompt-injection)*, and we return to it in the eighth article, on keeping models and agents under control.

Chains of errors deserve a note. The study of 260 configurations observes that teams without central verification tend to propagate them more. It is an argument in favour of the coordinator, provided that it really checks and does not just forward messages.

## With which technologies

| Component | Initial choice | Why | Alternative |
| --- | --- | --- | --- |
| Orchestration | LangGraph | Explicit phases, saved state, pauses for approval | Our own code, if the phases remain few |
| Tools | MCP servers, one per domain | Separate permissions, reuse | Internal functions, for a prototype |
| Record and evidence | PostgreSQL | Transactions and history, already in the project | — |
| Documents | OpenSearch | Search by words and by meaning together | pgvector, for small archives |
| Models | A capable one for coordinator and reviewer, a cheaper one for the specialists | The hard reasoning sits in a few places | Just one, to begin with |

The most reversible choice should be the model, which sits behind a common interface. The least reversible is the definition of the tools and the evidence: that is where the time is best spent.

## In short

A team of agents is not more intelligent than a single agent. It can be more orderly: it divides the material, works in parallel, separates permissions and lets somebody disagree. If these four things are not needed, a single agent costs less and goes faster.

What makes the investigation reliable is not the number of agents. It is tools that return evidence, a record that keeps it, stopping rules that are not open to discussion and a reviewer that is allowed to say no.

At 6:43 pm the proposal is on the table: remove that limit. Who decides whether to do it? And are there fixes the system could carry out on its own? That is the subject of the next article, on closed-loop automation.

## Sources

Pages used to write and check this article.

- [Towards a Science of Scaling Agent Systems](https://arxiv.org/abs/2512.08296): the comparison of single agents and teams across 260 configurations
- [Supporting Industrial Test-Failure Analysis with LLM-Based Systems](https://arxiv.org/abs/2609.21843) (PROFES 2026): the Westermo case, with the times and costs of the two solutions
- [Why Do Multi-Agent LLM Systems Fail?](https://arxiv.org/abs/2503.13657) (NeurIPS 2025): the catalogue of errors in multi-agent systems
- [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system) (Anthropic): how to write a task and when a team pays off
- [Writing effective tools for agents](https://www.anthropic.com/engineering/writing-tools-for-agents) (Anthropic): tool names, answers and errors
- [Tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) (MCP specification): how tools are described and called
- [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401) (2020): the paper that introduced RAG
- [LangGraph overview](https://docs.langchain.com/oss/python/langgraph/overview) (LangChain): saved state, pauses and human intervention
