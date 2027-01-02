---
title: "Introduction to Agentic AIOps: from alarms to agents that investigate"
description: "What AIOps is, what AI agents add to it and when they are worth using: the concepts and strategic choices behind the project."
date: 2026-12-31
translationKey: "introduction-to-agentic-aiops"
parent: "telecom-ai-network-assurance"
order: 1
categories: ["ai-analytics", "data-strategy"]
cover:
  src: "/assets/images/posts/introduzione-agentic-aiops.svg"
  alt: "Scattered signals and alarms converge into a five-step cycle: observe, correlate, diagnose, act, learn. At the centre of the cycle, an agent"
tags: ["AIOps", "Agentic AI", "Telecom", "AI Strategy"]
draft: false
---

In a network operations centre, the longest part of a fault is often not fixing it. It is understanding what broke.

In [this project’s scenario](/posts/telecom-ai-network-assurance/), at 6:20 pm one Thursday, 14 cells slow down without triggering a single critical alarm. The cause is a wrong change on a transport node, made the night before. Correcting it takes a few minutes. Getting there means consulting five systems, forming a few hypotheses and ruling out the wrong ones.

AIOps was created to shorten that path. AI agents promise to shorten it further, by taking on the very part that has so far been left to people: the investigation. In this article I clarify the two concepts, how the work is divided, and which strategic choices come before the technology.

## The problem: many signals, little meaning

A telecom network observes itself, all the time. Every cell produces performance measurements, every device logs events, every management system generates alarms. Data is not what is missing. Three things are:

- **selection**: a single fault can generate hundreds of alarms, almost all of them consequences rather than causes;
- **connection**: radio, transport and core often have different tools, names and teams, while faults cross the boundaries;
- **context**: a value says little unless you know what is normal, what has changed and who is affected.

Adding another dashboard solves none of the three. It only shifts the work to the eyes of whoever is watching it.

## What AIOps is

**AIOps**, *Artificial Intelligence for IT Operations*, is a term introduced by Gartner in 2016. It refers to applying large-scale data, [machine learning](/glossary/#machine-learning) and automation to the running of live systems. It is not a product but a set of capabilities, which can be described as a five-step cycle:

1. **Observe**: collect measurements, logs, events and [topology](/glossary/#topology) in a place where they can be related to each other.
2. **Correlate**: recognise anomalies and group the signals that describe the same problem.
3. **Diagnose**: trace the symptom back to the cause.
4. **Act**: propose a fix, or apply it when the risk allows.
5. **Learn**: use the outcome of each incident to handle the next one better.

The first two steps are the most solid ground for traditional AIOps: statistics and machine learning handle them well. The third is harder, because every new fault calls for new questions. A rule written in advance only recognises the faults someone had foreseen.

## What makes a system “agentic”

Many products now call themselves agentic, so we need a criterion. There is a simple one, proposed by Anthropic, that separates two ways of building a system with a [large language model](/glossary/#llm) (LLM):

- in a **workflow** the path is written beforehand, in code: the model carries out steps decided by others;
- in an **agent** the model itself decides, as it works, the next step and which tool to use.

The scenario shows the difference. Faced with a slow cell, a workflow always checks the same things in the same order: signal, load, alarms. An agent that has seen a normal signal can decide to ask what the 14 cells have in common, and then what has changed on that shared node. Nobody wrote that sequence for it.

So by **Agentic AIOps** I mean an AIOps system in which the investigation, and part of the proposed fix, is entrusted to agents that choose their own steps within limits we have set.

The benefit and the risk have the same origin. A system that chooses its path can deal with an unforeseen case, but it can also choose the wrong path. For the same reason, Anthropic recommends starting with the simplest possible solution and adding complexity only when it is needed.

## To each its own task

The most common mistake is to see agents as the successors of traditional AIOps. They are an extra layer, and it only works if the one below is solid.

| Task | Suitable approach | Why |
| --- | --- | --- |
| Watching the measurements of thousands of cells | Statistics and machine learning | Huge volumes, minimal cost, repeatable results |
| Grouping related alarms | Algorithms on time and topology | The relationships are known and verifiable |
| Running an established procedure | Traditional automation | The path is known: nobody needs to choose it |
| Investigating a case with no rule | AI agents | The questions depend on the previous answers |
| Explaining the diagnosis to the decision-maker | AI agents | It takes synthesis, clear language and references to the evidence |
| Approving a risky action | A person | Responsibility cannot be delegated |

A practical rule follows: **the agent comes in where the procedure ends**. If a reliable sequence of checks already exists for a fault, automate it. It costs less, runs faster and always gives the same result.

## The strategy: how much autonomy, and in what order

For an operator the question is not “do we use agents?” but “what level of autonomy do we want to reach, and for which activities?”. [TM Forum](/glossary/#tm-forum) offers a shared scale, from 0 to 5. In short:

| Level | Name | What changes |
| --- | --- | --- |
| 0 | Manual management | The system helps with monitoring, people do the rest |
| 1 | Assisted management | The system runs some repetitive tasks, as configured |
| 2 | Partial autonomy | Closed loop for some units, under defined conditions |
| 3 | Conditional autonomy | The system adapts to changes in real time, in some domains |
| 4 | High autonomy | Predictive analysis and decisions, across domains |
| 5 | Full autonomy | Closed loop across all services, domains and the whole lifecycle |

In May 2026, according to TM Forum, the industry was between level 1 and level 2. Our scenario shows why the next leap is demanding: the symptom is in the [radio network](/glossary/#radio-network), the cause in transport. A system that reasons within a single domain can automate a great deal and never find that cause.

The scale has a limit, though: it can suggest that everything climbs together. In practice, **autonomy is granted activity by activity**. You can be far ahead in detection and stay cautious in remediation, and that is a sensible choice, not a delay.

### Choosing the first use case

A good starting point has four characteristics:

- **it is frequent**, so you learn quickly and can measure;
- **it takes up experts’ time**, so the benefit is visible;
- **it is solved by reading data**, with no need to change the network;
- **it has a verifiable answer**, meaning there are past incidents whose cause is known.

Investigating the degradation of a group of cells has all four. Automatically restarting equipment, which looks more impressive in a demo, has the opposite profile: little to discover and a lot to lose.

### Build or buy

The answer is rarely just one of the two. Data collection, detection and incident management are mature functions, usually better bought. An operator’s specific value lies elsewhere: in its topology, its procedures and the history of its incidents. That knowledge should be kept in house and in a reusable form, whoever supplies the agents.

Buyers should ask one more question. Gartner uses the term *agent washing* for the habit of presenting existing products, such as chatbots or automation tools, as agents when they lack real agentic capabilities. The earlier criterion helps to spot it: who decides the next step, the code or the model? And where can you read why it decided that?

## Limits to state up front

In June 2025 Gartner predicted that over 40% of agentic AI projects would be cancelled by the end of 2027, because of rising costs, unclear business value or inadequate risk controls. It is a prediction, not a measurement, but the three reasons make a good checklist for any project, this one included.

- **Cost.** A multi-agent investigation uses far more resources than a single question. It should start for an incident, not for every alarm.
- **Value.** If you do not measure how long a diagnosis takes today, you cannot show that you have shortened it. The baseline comes before the first agent.
- **Risk.** An agent can build a convincing, wrong explanation. You need evidence that can be checked, read-only permissions and a person who approves.

There is a fourth, mentioned less often: **agents do not repair bad data**. If the topology is out of date, the agent will look for the shared node on the wrong map, and it will find one.

## In short

Traditional AIOps answers “what is happening?”. Agents try to answer “why?”, and to say it in a way that lets a person decide. The second step only makes sense after the first, and neither removes the responsibility of those who run the network.

If I had to reduce the strategy to three decisions, they would be these: which investigation we want to shorten, how we measure it today, and what the system will never be allowed to do on its own. Without those answers, the choice of model can wait.

## Sources

Pages used to write and check this article.

- [AIOps](https://en.wikipedia.org/wiki/AIOps) (Wikipedia): the origin of the term and references to Gartner’s definition
- [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) (Anthropic): the distinction between workflows and agents, and the advice to start with the simplest solution
- [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system) (Anthropic): the resource usage of multi-agent systems
- [Autonomous Networks whitepaper](https://www.tmforum.org/wp-content/uploads/2019/05/22553-Autonomous-Networks-whitepaper.pdf) (TM Forum, 2019): the six levels of autonomy, summarised here
- [The road to Level 4](https://rcrwireless.com/20260519/carriers/road-to-level-4-point-solutions-wall-to-wall-autonomy-tm-forum) (RCR Wireless, May 2026): where the industry stands according to TM Forum
- [Gartner Predicts Over 40% of Agentic AI Projects Will Be Canceled by End of 2027](https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027) (Gartner, June 2025): the prediction, the reasons and the definition of *agent washing*
