---
title: "Event correlation and root cause analysis: from symptom to cause"
description: "How many signals become a single incident, and how topology, time, recent changes and comparisons lead from the symptom to the cause."
date: 2027-01-02
translationKey: "event-correlation-root-cause-analysis"
parent: "telecom-ai-network-assurance"
order: 5
categories: ["ai-analytics"]
cover:
  src: "/assets/images/posts/correlazione-eventi-root-cause-analysis.svg"
  alt: "Many scattered signals flow into a single box, the incident; from there a path climbs a chain of nodes up to the circled one, the cause"
tags: ["Event Correlation", "Root Cause Analysis", "Causal Analysis", "AIOps"]
draft: false
---

Thursday, 6:32 pm. The system is holding 14 confirmed anomalies, all of which started at 6:20 pm. In the same hour, elsewhere in the network, there are others: an isolated cell in the suburbs, two near a stadium, a device under maintenance.

An experienced engineer looks at the list and says: “These fourteen are the same thing. The others are not.” Then adds: “And it is not a problem with the cells.” In two sentences, they have done two different jobs:

- **correlation**: working out which signals describe the same problem;
- **root cause analysis**: working out what caused it.

In this article we look at how to teach both to a system. We start from the anomalies of the [previous article](/posts/intelligent-anomaly-detection/) and end with a hypothesis that has its evidence beside it.

## First of all, remove the noise

One fault makes many devices speak at once. If an [aggregation node](/glossary/#aggregation-node) went down, each of its 14 cells could report that it is unreachable, that it has lost synchronisation and that it is no longer carrying data. That makes 42 alarms, plus those of the node, for a single fault.

Three clean-ups shorten the list before any reasoning starts:

- **Duplicates.** The same alarm, on the same object, repeated every minute, is one alarm with a counter. The same goes for alarms that keep switching on and off.
- **Cascades.** If the node is down, its cells’ alarms are consequences. They are linked to the node’s alarm.
- **Planned maintenance.** A device stopped for work is an expected anomaly.

The rule is **link, do not delete**. An alarm hidden by mistake is a lost clue, while a linked one can always be reopened. [TM Forum](/glossary/#tm-forum)’s alarm model points the same way: it has a field for correlated alarms, one for the “parent” alarm, one that says whether the alarm is the root cause and one for planned work.

## When two signals are the same problem

There are three ways to answer, and each looks at something different.

| Criterion | The question | Where it goes wrong |
| --- | --- | --- |
| **Time** | Did they start together? | In a large network, many things start together by chance |
| **Topology** | Do they depend on the same element? | Everything depends on the core, if you climb high enough |
| **Similarity** | Did they appear together in the past? | It does not recognise a fault never seen before |

None is enough on its own. The project uses the first two together, with a simple rule: two anomalies belong to the same incident if they start **within ten minutes** of each other and share **an aggregation node or a router**. The core does not count, because it would join anything to anything.

Similarity serves as a suggestion. An algorithm can learn from the history that two alarms often appear together, and point it out. Research on telecom networks has been working on this idea for years, because writing every rule by hand is not sustainable. It is most useful where the map is incomplete.

### Joining too much, joining too little

There are two ways to get it wrong:

- **Joining too little**: one fault becomes 14 incidents, and 14 identical investigations start.
- **Joining too much**: two different faults end up in the same incident. The cause of the first is found, everything is closed, and the second stays there.

The first mistake costs time and money, but it is visible. The second is hidden, which makes it the more dangerous one. That is why an incident stays **open and editable**: it can take in a cell that gets worse later, and it can be split if some of the signals remain unexplained.

By 6:33 pm the 14 anomalies have become one incident. Now the hard part begins.

## Symptom, correlation and cause

Three words that everyday speech mixes up:

- the **symptom** is what we observe: the cells are slow;
- a **correlation** is a link between two things that move together: the cells slow down, and at the same moment the node loses packets;
- the **cause** is the thing without which the problem would not have happened: the wrong bandwidth limit.

One question tells them apart: **if I act on this, does the problem go away?** Restarting the cells would not help, because they are a symptom. The lost packets are a symptom too, only closer to the cause. Removing the limit, on the other hand, would solve it.

A cause often has a cause of its own. Why was the limit wrong? Perhaps a typing error, perhaps an old configuration template. Whoever has to restore the service this evening stops at the first point they can act on. To keep it from happening again we go further, but calmly and the next day.

## Step one: where to look

[Topology](/glossary/#topology) narrows the field. [Two articles ago](/posts/telecom-data-observability/) we saw the query that finds the elements shared by the slow cells. Here we have to choose among those it found.

![A regional router serves two aggregation nodes. Under node A all the cells are slow, under node B they are all healthy. If the fault were in the router, node B’s cells would be slow too](/assets/images/posts/correlazione-eventi-root-cause-analysis/en/punto-comune.svg)

The reasoning is that of a detective. For each suspect we ask: *if this were the culprit, what should I be seeing?* Then we count what does not add up:

| If the fault were in… | Slow cells it does not explain | Healthy cells that should be slow |
| --- | --- | --- |
| A single cell | 13 | 0 |
| **Aggregation node A** | **0** | **0** |
| Regional router | 0 | 1,186 |
| Core | 0 | 9,986 |

Node A is the only one that explains everything without predicting anything false. The router explains the 14 slow cells, but it should have slowed down another 1,186, which are fine.

### When the data is dirty

On Thursday the sums work out perfectly. In reality a faulty cell may have gone undetected, a healthy one may be slow for reasons of its own, and a row of the map may be wrong. A rigid rule, such as “the culprit is the smallest element that explains **all** the slow cells”, then collapses: one unrelated cell is enough, and it points to the router or the core.

The alternative is to accept a few exceptions, and charge for them:

```python
def cost(suspect):
    return 4.4 * suspect.slow_unexplained + 1.6 * suspect.healthy_that_should_be_slow
```

The suspect with the lowest cost wins. The two weights come from two estimates: how many affected cells actually show up as slow (here 80%) and how many cells in general are slow for other reasons (here 1%). With other estimates, the weights change.

To see how much the choice matters, I simulated a network of 9,632 cells and broke a random element a thousand times in each situation. The table shows how often each rule pointed to the right one.

| Situation | Explains all the cells | Highest share of slow cells | Lowest cost |
| --- | --- | --- | --- |
| Faulty node, perfect data | 100% | 100% | 100% |
| Faulty node, noisy data | 0% | 100% | 100% |
| Faulty node, 10% of the map wrong | 0% | 100% | 100% |
| Faulty node, about half of its cells affected | 0% | 82% | 99% |
| Faulty router, noisy data | 0% | 0% | 100% |

*In the noisy cases one affected cell in ten goes undetected, 0.2% of healthy cells show up as slow and 2% of the map is wrong, unless stated otherwise. The data is synthetic and the [script](https://github.com/GiancarloRonci/giancarloronci.github.io/blob/master/scripts/simulazione-causa-radice.mjs) is public (comments in Italian).*

**With perfect data the rules look the same.** Anyone testing them only on a clean example would pick the simplest, and watch it fail on its first day in operation.

**The highest share misleads when the fault is further up.** If a router fails, almost all of its 86 nodes have very high shares. By pure chance one of them reaches 100%, and gets blamed in the router’s place.

**The simulation’s 100% is not a promise.** Every fault hits a single element, the noise is independent and the map is wrong at random. In a real network, errors gather precisely where somebody has just been working. And if there are two faults at once, the method names one of them: that is why, after every answer, we check which cells remain unexplained.

## Step two: what has changed

We know where to look. A system that worked and no longer does has usually been touched by something: more traffic, a physical fault, or a person.

How often is it a change? The public figures depend a great deal on what is being counted. Google reports that roughly **70%** of its systems’ outages come from changes. ENISA, the European Union’s cybersecurity agency, finds faulty software changes or updates in **14%** of the serious telecom incidents reported in 2024: fewer than cut cables (23%), but in first place for hours of service lost by users. These are two different worlds, and the second figure counts only the most serious incidents and only software. The shared conclusion is that changes should be looked at straight away, and that they are not the only explanation.

### A strong clue, not proof

On node A there is a change made at 2:10 am the night before. Case closed?

Let’s do a sum. A network with 10,000 cells has about 700 aggregation nodes. If 70 of them are touched every night, **any given node has a one in ten chance of having been changed**, even when that has nothing to do with it. And if we look at the last seven days, it becomes about one in two.

Two rules follow:

- **The suspect first, then the change.** Looking for changes on the node that topology points to is an investigation. Searching the whole network for a change that looks like a cause is a fishing trip: something always turns up.
- **Coincidence is not enough: it takes a mechanism.** We must be able to explain *how* that change produces *that* symptom.

Four questions check the mechanism:

| Question | On node A |
| --- | --- |
| Does it come before the problem? | Yes: 2:10 am against 6:20 pm |
| Is it in the right place? | Yes: on the node shared by the 14 cells |
| Can it produce this symptom? | Yes: a bandwidth limit drops the excess packets |
| Does it also explain *when* and *how much*? | Yes: the losses begin when traffic reaches the limit |

The fourth is the strictest. Sixteen hours pass between the change and the fault, and at first sight that looks like evidence for the defence. But the mechanism predicts exactly that delay: the limit goes unnoticed while traffic is low. An explanation that predicts an odd detail is worth more than one that merely does not contradict it.

## Step three: what would have happened otherwise

The question about the cause is, in the end, a question about a world we cannot see: **how would the cells have done without that problem on the node?** In statistics this is called a *counterfactual*. It cannot be observed, but it can be estimated.

The simplest way is to use the neighbouring cells, served by another node. They have the same hours, the same weather, similar residents. The values are examples:

| | Before 6:20 pm | After 6:20 pm | Change |
| --- | --- | --- | --- |
| 14 cells on node A | 23.8 Mbit/s | 11.2 Mbit/s | −12.6 |
| Neighbouring cells, node B | 24.1 Mbit/s | 23.0 Mbit/s | −1.1 |
| **Difference** | | | **−11.5** |

![Two lines start close together and fall slightly until 6:20 pm. Then node B’s cells continue almost flat, while node A’s collapse. A dashed line shows how they would have done without the problem: the gap is 11.5 Mbit/s](/assets/images/posts/correlazione-eventi-root-cause-analysis/en/celle-vicine.svg)

The healthy cells lose something too, because there is more traffic in the evening. That drop of 1.1 would have come anyway. The rest, 11.5 Mbit/s, is what sets node A apart. The method is called *difference in differences*, and it is widely used in economics.

It works on one condition: without the fault, the two groups would have moved **in parallel**. We check by looking at the previous days. If area A usually slows down in the evening much more than area B, the comparison does not hold.

There is an independent confirmation. Detection expected 23.4 Mbit/s for those cells, based on previous Thursdays. From the neighbouring cells we get 22.7. Two different routes lead to almost the same number.

But be careful about what we have shown: that the problem concerns whatever sits below node A. The comparison **does not say** that the cause is the bandwidth limit. The mechanism supports that, and the fix will confirm it.

### What about methods that discover causes on their own?

There are *causal discovery* algorithms, which try to rebuild the graph of causes from the data alone. They are fascinating, and for now I would leave them in the lab. A study presented at ASE 2024 tested 9 methods of this kind and 21 methods for finding root causes, on software systems: **none** stands out in all situations, and results on synthetic data may not reflect those on real systems.

In a network, moreover, we already know a good part of the graph: it is the topology. Asking an algorithm to guess what the inventory knows would be a waste. Better to correct the inventory.

## Lining up the hypotheses

No piece of evidence decides on its own. We put them in a table, with the hypotheses on one side and the facts on the other:

| Observed fact | Radio problem | Congested cells | Router fault | Limit on node A |
| --- | --- | --- | --- | --- |
| Normal signal quality | Against | Neutral | Neutral | Neutral |
| Radio resources not saturated | Neutral | Against | For | For |
| Node shared by the 14 cells | Against | Against | Neutral | For |
| The router’s other cells are healthy | Neutral | Neutral | Against | For |
| Packets lost on the node from 6:20 pm | Against | Against | Against | For |

“Against” means that the hypothesis does not explain that fact, or predicts the opposite. The right way to read the table is by column, looking for the **“against”** entries. Evidence in favour can almost always be found, even for a wrong hypothesis: “the cells are slow” favours all four. A well-checked piece of contrary evidence, by contrast, can be enough to rule one out. Here three columns have at least one, and the fourth has none.

### How far to trust it

It would be natural to close with a percentage: “bandwidth limit, 94%”. But such a number makes sense only if, of all the diagnoses declared at 94%, about 94 in 100 turn out to be right. Until we have enough incidents to check that, it is false precision.

The project uses three levels, defined by what has been verified:

- **Possible**: no contrary evidence, but there are open alternatives.
- **Probable**: it explains all the facts, the alternatives have at least one piece of contrary evidence, the mechanism is clear.
- **Confirmed**: the remedy was applied and the problem went away, while nothing similar was happening elsewhere.

On Thursday we stop at “probable”. Confirmation comes only with the fix, which is the real experiment. And even there we need the comparison with the neighbouring cells: if we remove the limit at 10 pm, when traffic is already falling, the cells would improve anyway.

## Who does what

| Step | Who does it | Why |
| --- | --- | --- |
| Removing duplicates and cascades | Rules | Known logic, large volumes |
| Grouping into incidents | Algorithm on time and topology | Repeatable and verifiable |
| Ranking the suspect points | Algorithm | It is a count |
| Assessing changes and mechanism | AI agents | They have to read descriptions written by people and connect them to the symptoms |
| Comparing with the neighbouring cells | A calculation function, called by an agent | The calculation is fixed, the choice of comparison is not |
| Looking for contrary evidence | Reviewer agent | The questions depend on the case |

The dividing line is the one that runs through the whole series: where a sum is enough, we use a sum. A [language model](/glossary/#llm) counting 14 cells out of 1,200 can get it wrong, and a query cannot.

So what reaches the agents is an incident that has already been prepared. The values are examples:

```json
{
  "incident": "INC-0412",
  "start": "Thursday 6:20 pm",
  "cells": 14,
  "symptoms": ["throughput falling", "latency rising"],
  "suspects": [
    { "element": "node-A", "slow_unexplained": 0, "healthy_that_should_be_slow": 0 },
    { "element": "router-3", "slow_unexplained": 0, "healthy_that_should_be_slow": 1186 }
  ],
  "comparison_cells": "node-B",
  "data_warnings": []
}
```

The last field looks useless when it is empty. It is the one that would have held “cell 14 appears on two different nodes”, and would have kept the right diagnosis from being thrown out because of one wrong row.

## The most common mistakes

**Stopping at the first explanation.** A recent change on the right node is so convincing that people stop looking. That is why the project has a reviewer.

**Always looking for last time’s cause.** Past incidents are a good starting point, and a bad conclusion.

**Insisting on a single cause.** Sometimes it takes two: a limit that is too low *and* a football match that brings more traffic. Neither would have caused trouble alone.

**Not being able to say “I don’t know”.** If all the suspects have contrary evidence, the right answer is “cause not found, here is what has been ruled out”. It saves time for whoever carries on.

## In short

Correlating means deciding which signals tell the same story. Finding the cause means asking what, had it gone differently, would have avoided the problem. Topology says where to look, changes say what is different, the neighbouring cells say what would have happened anyway. None of the three is enough, and the most useful evidence is often the evidence against.

So far I have spoken of “agents” that read, compare and doubt, without saying how they work together. Who decides the next question? How do they pass information to each other? And do we really need more than one? That is the subject of the next article, on multi-agent systems.

## Sources

Pages used to write and check this article.

- [Alarm](https://tmforum-schemas.readthedocs.io/en/latest/Resource/Alarm/) (TM Forum schemas): the fields for correlated alarms, root cause and planned work
- [An Influence-based Approach for Root Cause Alarm Discovery in Telecom Networks](https://arxiv.org/abs/2105.03092) (2021) and [TempOpt](https://arxiv.org/abs/2508.08814) (2025): learning the relationships between alarms from data
- [Introduction](https://sre.google/sre-book/introduction/) and [Effective Troubleshooting](https://sre.google/sre-book/effective-troubleshooting/) (Google SRE Book): the weight of changes and the typical mistakes of anyone looking for a cause
- [Telecom Security Incidents 2024](https://enisa.europa.eu/sites/default/files/2025-07/ENISA_Telecom_Security_Incidents_2024_en_0.pdf) (ENISA, 2025): the causes of telecom incidents in Europe
- [Difference in differences](https://en.wikipedia.org/wiki/Difference_in_differences) (Wikipedia): the method and the parallel trends assumption
- [Root Cause Analysis for Microservice System based on Causal Inference: How Far Are We?](https://arxiv.org/abs/2408.13729) (ASE 2024): the comparison of causal methods
