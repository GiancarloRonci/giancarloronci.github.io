---
title: "Expected results and lessons learned: benchmarks, KPIs and business value"
description: "How to measure an AIOps system with agents: what published benchmarks say, which KPIs to follow, how to estimate the value and what the design teaches."
date: 2027-01-02
translationKey: "results-lessons-learned-agentic-aiops"
parent: "telecom-ai-network-assurance"
order: 10
categories: ["ai-analytics", "data-strategy"]
cover:
  src: "/assets/images/posts/risultati-lezioni-agentic-aiops.svg"
  alt: "A pair of scales: coins on one pan, a clock on the other; the pivot in the centre is a question mark"
tags: ["AIOps", "KPI", "Benchmark", "Business Value"]
draft: false
---

Thursday, 6:20 pm, fourteen cells slow down. Over nine articles we have designed the system that notices, investigates, proposes and checks. At 6:48 pm the limit is corrected.

A good story. But it is, precisely, a story: I wrote it, and I already knew the cause.

So I begin with a statement. **This system is designed, not built.** I have no results to show, and readers should be wary if I showed any. I can do three more honest things: say what others have achieved, explain how it would be measured, and tell what I learned by designing it.

## What others have achieved

| Who | What they measured | Result |
| --- | --- | --- |
| OpenRCA, 2026 study | Five models, on 335 software failures | From 3.9% to 12.5% of causes fully correct |
| Meta, 2024 | Finding the change responsible, in its own code | 42%, on past investigations |
| Microsoft, RCACopilot, 2023 | Assigning the cause to a category | Up to 77%, on a year of incidents |
| Microsoft, Azure transport network, 2026 | Times on its own network | Root cause analysis 80% faster, repair up to 25% faster |

It goes from 4% to 80%. Those who want to sell choose the last row, those who want to criticise choose the first. **But they are answers to different questions.**

- **The question was more or less difficult.** OpenRCA asks for the exact element, time and reason, starting from raw data. RCACopilot chooses a category, with the information already collected by dedicated procedures. Meta searches only among changes, after reducing thousands of candidates to a few hundred.
- **Who measures matters.** The last row comes from those who built the system and offer it to customers. It does not give the starting point, nor how many cases. That does not mean it is false, only that it cannot be checked.
- **None is our network.** Even the “telecom” part of OpenRCA concerns an operator’s software systems, not antennas and nodes.

I draw a single conclusion, but a useful one: **the best results come where the problem has been narrowed down before asking the model.** It is the idea this project rests on: detect, group, point to a node, and only then investigate. So I expect to do better than OpenRCA. How much better, I don’t know.

## How good must it be to be useful?

Better to turn the question around. Instead of “how accurate will it be?”, let’s ask: **below what accuracy would it waste time?**

A wrong diagnosis is not worth zero. Somebody has to read it, check it and discard it, and then start again.

Let’s work it out, with my own assumptions:

- today a diagnosis takes a person 45 minutes;
- checking the system’s one takes 10;
- if it is right, we save 45 − 10 = **35 minutes**;
- if it is wrong, we lose **10**.

| Correct diagnoses | Calculation, per incident | Average effect |
| --- | --- | --- |
| 12 in 100 | 0.12 × 35 − 0.88 × 10 | **4.6 minutes lost** |
| 22 in 100 | 0.22 × 35 − 0.78 × 10 | About zero |
| 50 in 100 | 0.50 × 35 − 0.50 × 10 | 12.5 minutes saved |
| 80 in 100 | 0.80 × 35 − 0.20 × 10 | 26 minutes saved |

With the accuracy of the best model on OpenRCA, the system **would create more work**. Break-even is around 22%.

The table also says where it pays to invest. If checking a diagnosis took 5 minutes instead of 10, break-even would fall to 11%. That is why every statement carries its own evidence: **it does not only serve to avoid errors, it serves to find them quickly.**

## What it is worth

### People’s time

With 40 investigations a day and a labour cost of 50 euros an hour, again as assumptions:

| | 50% correct diagnoses | 80% correct diagnoses |
| --- | --- | --- |
| Saving per incident | 12.5 minutes | 26 minutes |
| Hours per month | 250 | 520 |
| Value per month | 12,500 euros | 26,000 euros |

On the other side are the costs. The [language model](/glossary/#llm) counts for little, as we saw in the [ninth article](/posts/aiops-production-readiness/):

| Monthly cost | Assumption |
| --- | --- |
| Language model, tests included | 2,000 euros |
| Servers, storage, licences | 6,000 euros |
| People who maintain it: two and a half | 18,000 euros |
| **Total** | **26,000 euros** |

At 50% the system runs **at a loss**. At 80% it barely breaks even, and without counting what it cost to build.

It is an uncomfortable result, and I prefer to write it down. **If the only goal is to save the operations centre time, on a network of this size the project probably does not pay.** On a network ten times larger the sum changes, because the hours grow with the incidents and the maintenance team much less.

### Customers’ time

The greatest value lies elsewhere: the fault lasts less.

On Thursday the degradation lasted 28 minutes. Suppose that by hand it would have taken 90, and that each cell served 300 people:

- 14 cells × 300 = 4,200 people affected;
- 90 − 28 = 62 minutes less;
- 4,200 × 62 = 260,400 minutes, or about **4,300 hours of degraded service avoided**.

What is an hour of service given back to a customer worth? I don’t know, and I would be wary of anyone who gives a number without explaining it. The operator can derive it from its own data: calls to customer care, refunds, penalties in business contracts, customers who leave after a disruption. It is the first question to ask management, **before** building anything.

## Which indicators to follow

A KPI (*Key Performance Indicator*) is a number chosen to understand whether we are going in the right direction. A few of them, each with the way it can mislead:

| KPI | What it says | How it can mislead |
| --- | --- | --- |
| Time to detect (MTTD) | How long before we notice | It falls if everything is reported |
| Time to diagnose | How long it takes to get an accepted cause | It falls if the first answer is accepted |
| Correct diagnoses | How many were right, once the incident is closed | It rises if only easy cases are counted |
| “I don’t know” | How often the system stops | At zero, it is guessing |
| Customer-hours of degradation | How much customers suffered | It also changes with traffic and the weather |
| Repeated incidents | Whether we treat the cause or the symptom | To be read over months, not weeks |

The most famous one is missing: **MTTR**, the mean time to resolution. I left it out on purpose.

### Why average duration misleads

Most incidents are short, and a few are extremely long. A single two-day incident moves the month’s average more than a hundred better diagnoses.

A study published by Google showed this with data from three companies. It simulated a product that **really** shortens every incident by 10%, then looked at the average. In two of the companies, in about 40% of cases the average got *worse*. The product worked, and the number said the opposite.

I repeated the test on our case. Each incident has a diagnosis, 45 minutes on average, and a repair, 100 minutes but highly variable. The system halves the diagnosis and does not touch the repair. I compare 100 incidents with the system and 100 without, and repeat 20,000 times:

| What we look at | The system works, but seems useless or harmful | The system is useless, but seems to save at least 20 minutes |
| --- | --- | --- |
| Total duration | **23%** of the time | **25%** of the time |
| Duration of the diagnosis | Less than 1 in 1,000 | Less than 1 in 1,000 |

*The data is synthetic and the [script](https://github.com/GiancarloRonci/giancarloronci.github.io/blob/master/scripts/simulazione-prova-sul-campo.mjs) is public.*

Looking at total duration, one time in four we reject a good system, and one time in four we pass a useless one.

The lesson: **measure the part you change.** The system shortens the diagnosis, so we measure the diagnosis. We still look at total duration, but it does not decide.

## How I would run the field trial

![All incidents go through the system, then a draw divides them into two groups: in one the operator sees the diagnosis, in the other not. At the end the diagnosis times are compared](/assets/images/posts/risultati-lezioni-agentic-aiops/en/prova.svg)

1. **Measure first.** Three months without agents, recording when each diagnosis starts and ends. Today, in many operations centres, this data does not exist.
2. **Draw lots.** The system investigates every incident, but a draw decides whether the operator sees the result. Comparing “before” and “after” is not enough: in the meantime the season, the people and the network change.
3. **Make an exception for serious cases.** If many customers are affected the diagnosis is always shown, and the case leaves the comparison.
4. **Write the criterion beforehand.** For example: “diagnosis shorter by at least a third, and at least 50% of causes correct. Otherwise we stop.” Written afterwards, the criterion adapts to the result.
5. **Listen.** Numbers do not say whether people trust it, nor whether they have stopped thinking for themselves.

The fourth point is the hardest, because it forces us to accept the possibility of stopping. But a project that cannot fail its own test is not taking one.

## What I learned

**The agents are the small part.** Ten articles, and only one is entirely about agents. Identities, [topology](/glossary/#topology), times, procedures: that is where it is decided whether the investigation succeeds. A better model does not repair a wrong map.

**Comparing is worth more than reasoning.** Thursday’s decisive evidence is not a brilliant deduction. It is that the cells on node B were fine. A good comparison costs one query.

**Whoever has to disagree is more valuable than whoever has to agree.** If I had to remove agents, the reviewer would be the last.

**“I don’t know” is a feature.** It has to be designed, tested and rewarded, otherwise the system fills the gap with something plausible.

**Every step must be useful by itself.** Tidy data, detection and grouping have value even if the first agent never starts.

### What I would do differently

- **I would start from measurement**, not from architecture. The break-even sum at 22% should have been in the first article.
- **I would start with a single agent and a reviewer.** The full team is the most attractive design and the least justified by the evidence.
- **I would store incidents “as they were at that moment” from day one.** It is the only thing that cannot be recovered afterwards.
- **I would remove technology.** At the beginning a database, a few reading tools and some versioned files are enough. The rest is added when it hurts not to have it.

### What I don’t know

- How accurate it would be on a real network.
- How dirty the real data is. Usually, more than people declare.
- Whether after a year operators would still be able to run an investigation by themselves. It is the risk that worries me most, and I have not found a convincing solution. Practising without the system now and then is a start.

## When it pays, and when it does not

| It pays if | Traditional AIOps is enough if |
| --- | --- |
| Causes cross several domains, such as radio and transport | Faults stay inside a single system |
| Diagnoses take many sources and a long time | Causes are few, known and repeated: rules are enough |
| Topology and change log are reliable | The basic data is incomplete: start from that |
| The network is large, or an hour of disruption costs a lot | There are only a few incidents a month |
| Somebody will maintain the system for years | It is a project with an end date |

The third row rules out more projects than all the others. But it has a positive side: putting the data in order pays anyway, and there is no need to wait for any model.

## In short

A system like this can shorten diagnoses. It can also lengthen them, if it is wrong too often. The difference does not show in a demo: it shows with a draw, a starting measurement and a criterion written beforehand.

The value lies above all in the time given back to customers, and much less in the hours saved. And the hard part is not artificial intelligence. It is knowing your own network well enough to ask it a precise question.

We started from [a Thursday at 6:20 pm](/posts/telecom-ai-network-assurance/): phones with full bars and videos that would not play, no alarm, and a person forced to open five systems to understand why. The goal was not to replace them. It was to let them find, on opening the first, the evidence already in order and the right question at the top.

The decision remains theirs.

## Sources

Pages used to write and check this article.

- [Why Do AI Agents Systematically Fail at Cloud Root Cause Analysis?](https://arxiv.org/abs/2602.09937) (2026): five models on OpenRCA
- [Leveraging AI for efficient incident response](https://engineering.fb.com/2024/06/24/data-infrastructure/leveraging-ai-for-efficient-incident-response/) (Meta, 2024): the 42% on past investigations
- [Automatic Root Cause Analysis via Large Language Models for Cloud Incidents](https://arxiv.org/abs/2305.15778) (Microsoft, 2023): RCACopilot
- [Evolving the Network Operations Agent Framework](https://techcommunity.microsoft.com/t5/telecommunications-industry-blog/evolving-the-network-operations-agent-framework-driving-the-next/ba-p/4496607) (Microsoft): the results declared on the Azure transport network
- [Incident Metrics in SRE](https://sre.google/resources/practices-and-processes/incident-metrics-in-sre/) (Google): why mean time to resolution misleads
