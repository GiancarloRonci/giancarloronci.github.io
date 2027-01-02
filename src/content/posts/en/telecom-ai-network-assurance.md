---
title: "Telecom AI Network Assurance: a multi-agent system that investigates network faults"
description: "The design of a multi-agent system that watches a telecom network, spots anomalies, looks for their cause and proposes a fix. The scenario, the agents, and the role of AIOps."
date: 2026-12-31
type: project
translationKey: "telecom-ai-network-assurance"
categories: ["ai-analytics", "data-architecture"]
cover:
  src: "/assets/images/posts/telecom-ai-network-assurance.svg"
  alt: "Three degraded antennas depend on the same network node, seen through a magnifying glass; on the right, a coordinator agent with three specialists"
tags: ["AIOps", "Multi-Agent", "Telecom", "Root Cause Analysis", "Network Assurance"]
draft: false
---

Thursday, 6:20 pm. In an area on the east side of the city, videos freeze and pages struggle to load. Phones show full signal bars. Calls to customer care are rising, while the network operations centre sees no critical alarm: the antennas are on and the links are up.

And yet something is wrong. Traditional alarms go off when a device fails or when a measurement crosses a threshold set in advance. Here nothing has failed and no critical threshold has been crossed: the network works, but much more slowly than usual for that hour.

To find out why, an experienced engineer opens one system after another: the alarms, the statistics of the cells (the areas covered by the antennas), the map of the transport network (the links between the antennas and the rest of the network), the change log, the tickets. Each one tells part of the story. Putting the parts together is the real work.

This project starts here: how do you design a system of AI agents that can run that investigation on its own, and reach a reasoned diagnosis with the evidence beside it?

It is a project described on paper, not a product: the scenario and its numbers are invented, and there is nothing to install. The design choices, however, are the ones you would really have to make, and we will try to describe them in as much detail as possible.

Those choices will be at the heart of the series. In the articles we will **discuss** them one by one: what the alternatives were, why we prefer one, what it costs us and under which conditions the decision would be different. In a project like this there is rarely a single right answer, and the reasoning matters as much as the conclusion.

We will also go into detail on the **technologies**: for each component we will say which ones we would use, what they do and why we prefer them to others.

## What it has to do

The system has four tasks, in sequence:

1. **Monitor** the network, continuously reading measurements, alarms and events.
2. **Identify anomalies**, telling real degradation from normal swings in traffic.
3. **Investigate the causes**, querying different sources and testing more than one hypothesis.
4. **Suggest a fix**, explaining why, at what risk, and how to roll back.

There is also something it must not do: change the network on its own. In this project the system proposes and a person decides.

## Where AIOps comes in

**AIOps** stands for *Artificial Intelligence for IT Operations*. The term was introduced by Gartner in 2016 and refers to the use of data, machine learning and automation to run live systems. It was born in IT, but a telecom network has the same problem, often on a larger scale: too many signals, too many systems, too little time.

Its main capabilities are the foundations of the project:

| AIOps capability | The question it answers | In our scenario |
| --- | --- | --- |
| Anomaly detection | Is this value unusual, for this cell at this hour? | Throughput is well below the typical level for a Thursday at 6:20 pm |
| Event correlation | Are these signals the same problem? | 14 cells degraded since 6:20 pm become a single incident |
| Root cause analysis | What caused it? | The 14 cells share a transport node |
| Guided remediation | What should we do, and at what risk? | Roll back a recent change, after approval |
| Learning from incidents | Can we get there sooner next time? | The outcome goes into the knowledge base |

One point needs clearing up, because it causes confusion: **AIOps does not mean putting a language model in front of the alarms**. Watching thousands of time series is a job for statistical methods and machine learning, which are cheap and give repeatable results. LLM-based agents come later, when someone has to decide where to look, connect clues of different kinds and explain the conclusion.

## What an AI agent is

A **large language model** (LLM) takes in a text and produces another. If we ask it why a cell is slow, it can list the most common causes, but it does not know what is happening in that cell: it cannot go and look.

An **AI agent** is a system that puts the model in a position to do so. It has four elements:

- **a goal**: for example, finding the cause of a slowdown;
- **a language model**, which reasons over what it knows and chooses the next step;
- **tools**: the functions it can use, such as reading a cell’s measurements or searching the change log;
- **a working memory**: what it has already checked and what it has found.

The model does not touch the systems directly. It asks to use a tool, an ordinary program carries out the request and returns the result. This creates a loop:

```text
 goal
   │
   ▼
 decides the step ──► uses a tool ──► reads the result
   ▲                                         │
   └───────── goal not yet reached ──────────┘
```

An example: the agent asks for the signal quality of a slow cell. It is normal, so the problem must be looked for elsewhere, and the next request is about the link that serves the cell. Had the signal been poor, it would have asked a different question. That is the difference from an automated procedure, which follows steps written in advance: **the agent chooses the next step based on what it has just discovered**.

The same freedom is also its limit. An agent can take the wrong path, stop too soon or misread a piece of data. That is why the boundaries are set by whoever designs it: which tools it can use, with what permissions, for how many steps, and when it must stop and ask a person.

The [introduction to Agentic AIOps](/posts/introduction-to-agentic-aiops/) goes into detail on when an agent is worth using and when a procedure is enough.

## The agents

The simplest route would be a single agent with access to everything. For many problems that is enough, and it is the right place to start. In an investigation like this one, though, dividing the work brings four advantages:

- **Attention.** A model can keep only a limited amount of information in view. Each specialist examines the data of its own domain and reports only the useful facts, so the coordinator does not get lost in the details.
- **Expertise.** Each specialist has the instructions and tools of its domain, and only the permissions it needs.
- **Time.** The checks on radio, transport and changes can run side by side.
- **Control.** Whoever has built a diagnosis tends to confirm it. A separate agent can call it into question.

So the project divides the work the way an operations centre would, with a coordinator and a few specialists:

```text
 measurements, alarms, events
          │
          ▼
 Detection and correlation       (statistics and machine learning)
          │  one incident
          ▼
 Coordinator agent ◄──────────► Specialist agents
          │                      · radio network
          │                      · transport network
          │                      · changes and configuration
          │                      · customer impact
          ▼
 Reviewer agent                  (tries to disprove the diagnosis)
          │
          ▼
 Remediation agent ──► approval by a person
```

- The **coordinator** receives the incident, forms the hypotheses, assigns the checks and decides when the evidence is enough.
- The **specialists** each query the sources of their own domain, read-only, and return facts along with where they came from.
- The **reviewer** has the opposite job: looking for evidence that contradicts the diagnosis.
- The **remediation agent** turns the cause into a proposal, starting from existing operating procedures.

This division has a price: more agents mean more steps to coordinate and more text to process. Describing its own multi-agent research system, Anthropic reports token usage about 15 times that of a normal chat. That is why the agents do not start at every fluctuation, but only when detection has already produced an incident worth investigating. The criteria for choosing between one agent and several will have their own article, the sixth in the series.

## The investigation, step by step

Back to Thursday, 6:20 pm.

**The incident.** Detection flags 14 cells with falling throughput and rising latency since 6:20 pm. Correlation groups them: same area, same starting time.

**The hypotheses.** The coordinator opens three: a radio problem, congestion from too many users, a problem in the transport network.

**The checks.** The radio specialist finds normal signal quality and radio resources that are not saturated: the first two hypotheses lose ground, but stay open. The transport specialist discovers that all 14 cells go through the same aggregation node, the point where traffic from many cells comes together, and that packets are being lost there. Neighbouring cells, served by another node, are working well.

**The decisive clue.** The change specialist finds a configuration change on that node, made at 2:10 am the previous night: a bandwidth limit set too low. As long as traffic stays below the limit, nothing happens. When traffic exceeds it, the node drops the excess packets: data has to be sent again, throughput falls and videos freeze.

**The review.** A recent change on the right node is a strong clue, but it could be a coincidence. The reviewer tries to disprove the diagnosis with three questions:

- *If the limit is the cause, why did nothing happen all day?* Traffic on the node stayed below the threshold until late afternoon. The losses begin at 6:20 pm, when it gets there with the evening peak.
- *Are there degraded cells that do not go through that node?* No: the problem stops where the node’s reach ends.
- *Was the same change made elsewhere?* The change log is not enough to tell. The question stays open, and has to be declared.

**The decision.** The coordinator closes the investigation when three conditions hold: one hypothesis explains all the observed facts, each of the others is contradicted by at least one piece of evidence, and the reviewer has found nothing that disproves the diagnosis. Here all three hold, and only now do the radio problem and congestion go from “weak” to “ruled out”.

**The diagnosis.** The system does not just answer “it’s the transport node”. The remediation agent adds the proposal, and whoever has to decide receives a report:

| Field | Content |
| --- | --- |
| Start of the incident | Thursday, 6:20 pm |
| Probable cause | Wrong bandwidth limit on the aggregation node, introduced at 2:10 am the previous night |
| Supporting evidence | Node shared by the 14 cells, packet loss that begins at 6:20 pm, when the limit is reached, healthy neighbouring cells |
| Hypotheses ruled out | Radio problem (normal signal), radio congestion (resources not saturated) |
| What we don’t know | Whether other nodes received the same change |
| Proposal | Restore the previous configuration and monitor the cells for 30 minutes |

The “What we don’t know” row may be the most useful. A diagnosis that states its own limits can be assessed; one that shows only confidence can only be believed.

## Where machine learning is needed, and where an LLM is

Very different techniques are at work in the investigation we have just followed. They all end up under the label “AI”, but choosing the wrong one is expensive, in money or in errors. Here is who did what on Thursday, from 6:20 pm onwards:

| Step | Technique | Why this one |
| --- | --- | --- |
| Noticing that 14 cells are slow | Statistics; machine learning if many indicators have to be read together | 60,000 values every 5 minutes, always to be judged in the same way |
| Joining them into a single incident | Algorithm on times and topology | The relationships between cells and nodes are known: we only have to follow them |
| Deciding what to check | **LLM** | The next question depends on the last answer |
| Reading the measurements and comparing them with neighbouring cells | Calculation, called by the LLM as a tool | The LLM chooses the comparison, but a program does the sums |
| Understanding a change described in words in the log | **LLM** | It is text written by a person, differently every time |
| Trying to disprove and explaining the diagnosis | **LLM** | It takes reasoning about the case and clear language |
| Restoring the limit | Traditional automation, after approval | The path is already known: nothing has to be invented |

The LLM appears in three rows out of seven. It is the part people notice most, not the part that works most.

### Statistics and machine learning are not the same thing

The detector chosen for the project is **statistics**: it compares each cell with the same days and times in previous weeks. It learns nothing by itself, and precisely for this reason it can be explained in one sentence.

**Classic machine learning**, meaning a model that derives the rules from the data, comes in when such a simple rule is not enough. In our case that happens if many indicators have to be judged together, each almost normal but unusual in combination. One suitable method is *Isolation Forest*. It is a later step, to be taken only if it beats statistics on our own incidents.

### What is behind the tools

The LLM does not see the network: it sees the answers of its tools. And inside those tools there is almost always something traditional:

| The agent asks | Behind the tool there is |
| --- | --- |
| “Is the signal of these cells normal?” | A query and a statistical comparison |
| “What do they have in common?” | A path on the network map |
| “What has changed on this node?” | A search in the change log |
| “How is the configuration restored?” | A search in the procedures, by words and by meaning |

It is the combination that counts: **the LLM brings flexibility, the tools bring the facts.** An LLM without tools can only guess. Tools without an LLM answer only the questions somebody foresaw.

### Three questions for choosing

Faced with a new task, ask the questions in this order, stopping at the first yes:

1. **Can the rule be written down?** Use a rule, a query or an automation.
2. **Is the rule too complex, but is there plenty of numerical data to derive it from?** Statistics, then machine learning.
3. **Does it take understanding a text, or choosing the next step according to what is discovered?** An LLM, with tools and limits.

The order follows cost and difficulty of control: each step is more flexible than the one before, but also more expensive and less predictable.

To go deeper: the division of tasks is in [article 1](/posts/introduction-to-agentic-aiops/), the comparison of detection methods in [article 4](/posts/intelligent-anomaly-detection/), the algorithms on topology in [article 5](/posts/event-correlation-root-cause-analysis/), the agents’ tools in [article 6](/posts/multi-agent-systems-aiops/).

## Why it is hard

In our scenario the agents reach the right cause. But in reality, how often do they? That question decides whether a project like this makes sense, and answering it takes measurements, not demos.

One public measurement exists, on a task very similar to ours. **OpenRCA**, presented at ICLR 2025, is a benchmark, meaning a test that is the same for everyone: it gives an AI model the data collected during a failure and asks it to find the cause. There are 335 failures, from enterprise software systems, and the true cause is known, so every answer can be checked. The best model tested at the time, even with a purpose-built agent, solved 11.34% of them: about one in nine.

Models have improved since then, but for a designer what matters most is understanding **why** they get it wrong. A 2026 study covering 1,675 runs of the same test finds two errors common to all the models, from the smallest to the most capable: **inventing an interpretation of the data** and **exploring incompletely**. The authors conclude that these depend on the agent’s architecture more than on the individual model, and that rewriting the prompts is not enough to solve them.

Those are not telecom networks, but the lesson applies here too. And telecom research points the same way: recent papers propose multi-agent systems for the radio network and the core network (the central part, which manages access and routes users’ traffic), and report that general-purpose models struggle without domain-specific knowledge.

Three of the project’s choices come from here. The first two concern the architecture, meaning how the system is built:

- **Evidence**, against invented interpretations. Every statement must point to the data it comes from. If the data is not there, or says something else, the error can be seen.
- **The reviewer**, against incomplete investigations. Disproving a diagnosis means looking where nobody has looked yet: the cells outside the node, the earlier hours, the other nodes. Searching for contradictions therefore forces further exploration before closing.

The third is a method of verification, which is why it does not appear in the diagram of the agents:

- **Evaluation**, to know how often the system is right. Before using it, we give it past incidents whose cause is known and compare its answers with the true ones. The test is repeated every time the system changes.

None of the three guarantees the right answer. Together, though, they make errors less likely and easier to discover, whichever model we use.

## How much autonomy

The industry already has a scale for thinking about this. TM Forum, the association of operators and their suppliers, defines six levels of network autonomy. In short:

- **0**: the system helps with monitoring, everything else is manual;
- **1**: the system runs some repetitive, preconfigured tasks;
- **2**: under defined conditions, some parts of the network correct themselves;
- **3**: in some domains, the system adapts to changes on its own;
- **4**: the system analyses and decides across domains, even ahead of problems;
- **5**: the network is autonomous in everything.

In May 2026, according to TM Forum, the industry as a whole sat between level 1 and level 2.

**And this project?** It does not sit on a single step. In the investigation it is ambitious: it connects different domains, radio and transport, on its own, as the higher levels require. In the intervention it stays low by choice: no change goes ahead without a person’s approval, so the network does not correct itself. This is the combination we want, because a wrong investigation wastes time, while a wrong change can cause another failure.

That is why autonomy is granted by type of action, not all at once. Reading data is different from restarting a cell, which is different from changing the configuration of a node that serves dozens of them.

Finally, part of the analysis may already come from the network. 3GPP, which writes the specifications for mobile networks, describes in TS 28.104 a management data analytics function that can indicate the cause of a problem and recommended actions. Where an operator has one, our system does not replace it: it uses the results as one more source, to be checked like the others.

## What comes next

The series follows the phases of a project, in ten articles:

- **the foundations**: [what Agentic AIOps is](/posts/introduction-to-agentic-aiops/) (1), [the overall architecture](/posts/enterprise-architecture-agentic-aiops/) (2), [data and observability](/posts/telecom-data-observability/) (3);
- **the intelligence**: [anomaly detection](/posts/intelligent-anomaly-detection/) (4), [correlation and root cause](/posts/event-correlation-root-cause-analysis/) (5), [the multi-agent system](/posts/multi-agent-systems-aiops/) (6);
- **operations**: [closed-loop automation](/posts/closed-loop-automation-aiops/) (7), [keeping models and agents under control](/posts/mlops-llmops-agentops/) (8), [going to production](/posts/aiops-production-readiness/) (9);
- **the balance sheet**: [benchmarks, KPIs and business value](/posts/results-lessons-learned-agentic-aiops/) (10).

Each one can be read on its own, but the scenario is always that Thursday at 6:20 pm.

## Sources

Pages used to write and check this article.

- [AIOps](https://en.wikipedia.org/wiki/AIOps) (Wikipedia): the origin of the term and references to Gartner’s definition
- [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system) (Anthropic): the pattern with a coordinator and specialised agents, and its token usage
- [OpenRCA](https://proceedings.iclr.cc/paper_files/paper/2025/file/d29b8d53678015079e1d245c023e49d2-Paper-Conference.pdf) (ICLR 2025): the benchmark on software failures and its results
- [Why Do AI Agents Systematically Fail at Cloud Root Cause Analysis?](https://arxiv.org/abs/2602.09937): the analysis of agent errors on OpenRCA
- [Leveraging Multi-Agent System and Fine-Tuned Small Language Models for Automated Telecom Network Troubleshooting](https://arxiv.org/abs/2511.00651): a multi-agent system for radio and core networks
- [Reasoning Language Models for Root Cause Analysis in 5G Wireless Networks](https://arxiv.org/abs/2507.21974): how general-purpose models struggle with 5G faults
- [Autonomous Networks whitepaper](https://www.tmforum.org/wp-content/uploads/2019/05/22553-Autonomous-Networks-whitepaper.pdf) (TM Forum, 2019): the six levels of autonomy
- [The road to Level 4](https://rcrwireless.com/20260519/carriers/road-to-level-4-point-solutions-wall-to-wall-autonomy-tm-forum) (RCR Wireless, May 2026): where the industry stands according to TM Forum
- [ETSI TS 128 104](https://www.etsi.org/deliver/etsi_ts/128100_128199/128104/19.03.00_60/ts_128104v190300p.pdf) (3GPP TS 28.104): management data analytics for mobile networks
