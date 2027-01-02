---
title: "Production readiness: scalability, resilience, costs and deployment"
description: "What it takes for an AIOps system with agents to hold up in live operation: loads, failures, spending limits and a gradual release."
date: 2027-01-02
translationKey: "production-readiness-agentic-aiops"
parent: "telecom-ai-network-assurance"
order: 9
categories: ["data-architecture", "data-engineering"]
cover:
  src: "/assets/images/posts/aiops-production-readiness.svg"
  alt: "A bridge supported by five piers, with a row of blocks crossing it; one pier is missing, drawn only as a dashed outline, but the bridge holds"
tags: ["Production Readiness", "Scalability", "Resilience", "FinOps", "Deployment"]
draft: false
---

The Thursday, 6:20 pm incident was a gentle case: 14 cells, one node, one cause, all the data in place.

Imagine another evening. A regional router fails. 1,200 cells are down, and there are thousands of alarms. Some of the measurements do not arrive, because they travelled through that very router. And the [language model](/glossary/#llm) struggles to respond, because the link to the Internet is overloaded.

It is the evening when the system is needed most, and the one when it has the most reasons not to work.

A demo shows that something **can** work. *Production readiness* is about a different question: **what happens when something goes wrong?** In this article I approach it from four sides: load, failures, costs and the way to reach production.

## What grows, and with what

Before talking about scalability we need to know what increases. In the project there are two flows, which grow for different reasons.

| | Measurements | Investigations |
| --- | --- | --- |
| How many | 144 million values a day | A few dozen a day |
| They grow with | The size of the network and how often we measure | The number of incidents |
| Pattern | Constant, predictable | In bursts |
| The risk | Storage and computation | The peak |

**The first flow can be calculated.** 10,000 cells, 50 indicators, 288 five-minute periods a day: 144 million. If each value takes 50 bytes, a cautious assumption before compression, that is about 7 GB a day and 650 GB every three months. It is a normal volume for a database built for this.

It is worth knowing what makes it explode. Doubling the cells doubles the data. Measuring every minute instead of every 5 multiplies it **by five**. The second request comes more often than the first, usually with the words “it’s only data”.

**The second flow cannot be calculated from the average.** Take 40 investigations a day, an assumption I will use throughout the article: that is fewer than two an hour, it seems like nothing. But incidents do not arrive in an orderly line.

## The worst case: 86 investigations at once

Back to the failed router. In our network it serves 86 [aggregation nodes](/glossary/#aggregation-node). If each node becomes an incident, 86 investigations start at the same moment.

Suppose we can run 5 in parallel, at 10 minutes each. Let’s work it out:

- 86 divided by 5 is 17.2, so it takes 18 rounds;
- 18 rounds of 10 minutes are **180 minutes**.

The last diagnosis arrives after three hours. And it would be the same as the other 85.

The instinctive reaction is to increase capacity. But 86 investigations in parallel, with the consumption assumptions we will see further on, read about 2.6 million tokens a minute (a *token* is a piece of a word, the unit in which models count text). Providers impose limits per minute, and beyond those they refuse requests. Above all, we would be paying 86 times for the same answer.

The right solution is to **do less work**:

1. **Group higher up.** Correlation climbs the [topology](/glossary/#topology): 86 slow nodes with a router in common are one incident, not 86. It is why the [fifth article](/posts/event-correlation-root-cause-analysis/) comes before the agents.
2. **Wait a moment.** If more than 20 incidents open within 5 minutes, the system enters **storm mode**: it suspends individual investigations and first looks for a common element.
3. **Give priority.** What remains in the queue is ordered by customers affected, not by time of arrival.
4. **Let things expire.** An investigation that has been waiting for 30 minutes describes a network that no longer exists. It is closed or redone, not run late.

Google’s reliability handbook devotes a chapter to these cases. The conclusion is similar: an overloaded service must refuse part of the work, or do a lighter version of it, and not try to do everything ever more slowly.

## When a piece is missing

Every component stops sooner or later. How much does that weigh, all together?

Suppose the investigation needs five components: collection, storage, topology, model, tools. Each works 99.9% of the time. It looks excellent. But **all five are needed together**, so the percentages multiply:

0.999 × 0.999 × 0.999 × 0.999 × 0.999 = 0.995

99.5% means about **three and a half hours a month** in which the system cannot investigate. And the sum is optimistic, because it assumes that failures are independent. On the evening of the router they are not.

Improving every piece costs a lot. There is a better road: make sure that a missing piece **takes something away**, and not everything.

![Four steps: with everything working the complete proposal arrives; without the model, a single incident with the suspect node; without topology, the anomalous cells; without measurements, the alarms from the equipment remain](/assets/images/posts/aiops-production-readiness/en/gradini.svg)

This is called **graceful degradation**. Each step is worse than the one before, but is always better than an empty screen.

| What is missing | What the system does | What it declares |
| --- | --- | --- |
| Radio measurements | Investigates transport and changes | “Radio not verified”: the cause stays at most **possible** |
| The change log | Finds the node, not the reason | “Changes cannot be consulted” |
| Up-to-date topology | Uses the last valid copy | The date of the copy |
| The language model | Delivers the grouped incident, without a diagnosis | “Investigation not available” |
| The approval system | No action | People proceed by hand |

The third column matters as much as the second. A system that investigates with half the data and does not say so is more dangerous than one that is switched off.

### The network that watches itself

A telecom operator has a problem all its own: **the system uses the network it has to watch**. If the model is reached over the Internet, and the Internet goes through the failed router, the agents disappear along with the cells.

In the [seventh article](/posts/closed-loop-automation-aiops/) we saw that in 2021 Facebook lost its alternative access network too. I draw three rules from it:

- the system is reached through a **management network separate** from the customers’ one;
- the path to the model has an alternative that does not go through the same equipment;
- emergency procedures also exist **on paper**, or on a computer that depends on nothing.

### Retrying, without making things worse

If a request fails, we try again. It is reasonable, and it can do damage.

Suppose the agent makes up to 3 attempts, that for each of them the tool makes another 3, and that the connection to the database behaves the same way. A single problem generates 3 × 3 × 3 = **27 requests**, aimed at a database that is already in trouble.

The countermeasures are well known, and both Google and Amazon describe them:

- **retry at a single point** in the chain;
- **wait longer and longer** between one attempt and the next;
- **add a little randomness** to the wait, so that not everyone retries at the same instant;
- **stop** after a few attempts, and go down a step.

The agents’ tools only read, so repeating them is harmless. Carrying out a change, on the other hand, **never repeats by itself**: first we check whether it has already happened.

### Picking up where we left off

At 6:38 pm the server hosting the coordinator restarts. Is the investigation lost? No, because the investigation record is saved in the database at every step. Another server reopens it and continues, with the evidence already collected. If too much time has passed, though, it starts again from the beginning: the evidence from 6:36 pm does not describe 7:30 pm.

## How much it costs

### The cost of an investigation

Here is an estimating model. The quantities are my assumptions, to be replaced with measurements as soon as they exist:

| Item | Assumption |
| --- | --- |
| Requests to the model per investigation | 25 |
| Text read at each request | 12,000 tokens |
| Text written at each request | 600 tokens |
| Investigations per day | 40 |

For each investigation: 25 × 12,000 = **300,000 tokens read**, and 25 × 600 = **15,000 written**.

For prices I use Anthropic’s January 2027 price list for Claude Opus 5.6: 4 dollars per million tokens read, 20 per million tokens written.

- Reading: 0.3 million × 4 = 1.20 dollars
- Writing: 0.015 million × 20 = 0.30 dollars
- **Total: 1.50 dollars per investigation**

With the assumed 40 investigations a day that is 60 dollars, about **1,800 a month**. The cost grows in proportion: with 80 investigations it doubles.

**The largest item is reading**, because at every step the agent rereads almost everything it has already read. That is why providers offer *caching*: text that is repeated costs much less. If 80% of the reading is repeated:

- new text, to be read and stored: 0.06 million × 5 = 0.30 dollars
- repeated text: 0.24 million × 0.20 = 0.05 dollars
- writing: 0.30 dollars
- **Total: about 0.65 dollars**, less than half

It works only if the fixed part, meaning instructions and tools, comes first and does not change. Putting the exact time in the first line is enough to lose the whole benefit.

### The costs people forget

- **The tests.** Forty incidents, repeated 5 times, are 200 investigations: 300 dollars without caching **at every change of recipe**, as much as 5 days of operation.
- **[Shadow running](/glossary/#shadow-running)**, which doubles the spending for as long as it lasts.
- **Everything else.** Servers, storage, licences, and above all the people who keep the system standing. In a project like this I expect the language model to be a minor item. But it is the only one that can grow tenfold overnight.

### Spending limits

| Limit | Value | When it is reached |
| --- | --- | --- |
| Per investigation | 30 tool calls, 10 minutes | It closes with what it has found |
| Per day | 150 dollars | Only incidents affecting the most customers are investigated |
| Per month | Decided with whoever pays | A warning at 50% and at 80%, never a surprise |

The daily limit does not **switch off** the system. It would switch it off on the very evening of the router. It makes it more selective.

## Where to run it

| | Cloud | On premises | Mixed |
| --- | --- | --- | --- |
| Getting started | Fast | Slow: purchasing, installation | Medium |
| Sensitive data | Leaves, with contractual guarantees | Stays | Only summaries leave |
| Models available | The most capable | Only those that can be installed | The most capable |
| Peaks | You pay when you need them | You have to buy for the maximum | Model peaks in the cloud |
| If the Internet goes down | It stops | It continues | It goes down a step |

The project chooses the **mixed** option. Measurements, topology, detection and correlation sit close to the network. The language model is an external service, which receives only the text of the evidence: values, technical names, times. No personal data.

The main reason is not cost. It is that the indispensable part, the one on the lower steps, keeps working without the Internet.

If company rules forbid even this, an open model installed on site is a real possibility. It should be tried on the same test incidents, and compared using numbers and not impressions. In any case the choice does not belong to engineers alone: security and legal should be involved at the start, not when everything is ready.

## Getting there one step at a time

The eighth article described the release of a new recipe. This is about the first time, for the whole system:

| Phase | What the system does | We move on when |
| --- | --- | --- |
| 1. Shadow, 6 weeks | It investigates, but nobody sees | The diagnoses stand comparison with people’s own |
| 2. One area, advice only | It shows diagnoses and evidence to one shift | Those who use it consult it spontaneously |
| 3. Whole network, advice only | The same, for everyone | It has come through at least one large-scale failure |
| 4. Actions with approval | A single procedure, a single area | No unexpected action |

**The criterion for phase 2 is the strictest.** People can be made to open a screen, but not to trust it. If after a month nobody looks at it without being asked, the problem will not be solved by moving forward.

The phases have an exit condition, not a date. And each must be able to go back to the one before.

### Breaking things on purpose

An emergency plan that has never been tried is a hypothesis. Before phase 3, on an agreed day, we hold a drill:

- we switch off the model: do the operators still receive the incident?
- we block a data source: does the system declare it?
- we replay the evening of the router with recorded data: does storm mode kick in?
- we restart a server halfway through an investigation: does it resume?

Google observes that the code for degraded moments is the code used least, and therefore the one that can be trusted least. The only remedy is to use it.

## The checklist

At Google, taking charge of a service is preceded by a formal check, the *Production Readiness Review*. This is my version for the project. The rule is that every question is answered **with evidence, not with a yes**.

| Question | The evidence |
| --- | --- |
| Does it withstand the peak? | The result of replaying the evening of the router |
| What is left if the model is missing? | The drill, with its date |
| Can we go back? | The measured time of the last rollback |
| How much does an investigation cost? | The average and the worst case of the last month |
| What happens at the spending limit? | A test with the limit lowered |
| Who is called if it stops at 3 in the morning? | A name, a shift, a number |
| Who can switch it off, and how? | The procedure, carried out by someone who did not write it |
| Does personal data stay out? | A check on real traces |
| Can data be recovered after a failure? | A complete restore, not just the existence of backups |
| Do operators know when *not* to trust it? | Training, with examples of wrong diagnoses |

If an answer is missing, it does not mean we cannot start. It means that somebody has to accept that risk, in writing and under their own name.

## With which technologies

| Need | Initial choice | Why | Alternative |
| --- | --- | --- | --- |
| Running the components | Kubernetes | Restarts and distributes services by itself | A few virtual machines, to begin with |
| Investigation queue | A table in PostgreSQL | A few dozen a day, simple priorities | A queueing system, if they grow a lot |
| Access to models | A single gateway | Limits, costs and change of provider in one place | Direct calls, only in the prototype |
| Rebuildable environment | Terraform | The infrastructure is described in versioned files | The cloud provider’s tools |
| Monitoring | OpenTelemetry and Grafana | A single place for system and agents | Whatever the operator already uses |

**The second row is deliberate.** For forty investigations a day, a dedicated queueing system is one more component that can break. Every piece added has to be maintained at three in the morning too.

## In short

A system is ready when we know what happens if something is missing.

Data grows with the network, and can be calculated. Investigations arrive in bursts, and the defence is not more capacity but less work: group, give priority, let things expire. Every component that stops takes away one step, not the whole staircase. Costs have a ceiling that makes the system selective, without switching it off.

And the checklist asks for evidence, because “yes, it should work” is the sentence that comes before many incidents.

The project is now complete on paper. The most honest question remains: **is it worth it?** How much could it return, how would we prove it, and what would I do differently? That is the subject of the last article.

## Sources

Pages used to write and check this article.

- [Addressing Cascading Failures](https://sre.google/sre-book/addressing-cascading-failures/) (Google): overload, repeated attempts and graceful degradation
- [Handling Overload](https://sre.google/sre-book/handling-overload/) (Google): giving requests a priority
- [The Evolving SRE Engagement Model](https://sre.google/sre-book/evolving-sre-engagement-model/) (Google): the *Production Readiness Review*
- [Timeouts, retries, and backoff with jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/) (Amazon): how to retry without making the problem worse
- [Static stability using Availability Zones](https://aws.amazon.com/builders-library/static-stability-using-availability-zones/) (Amazon): continuing to work when a dependency stops
- [Pricing](https://platform.claude.com/docs/en/about-claude/pricing) (Anthropic): the prices used in the estimate, consulted on 2 January 2027
- [Rate limits](https://platform.claude.com/docs/en/api/rate-limits) (Anthropic): the limits on requests and tokens per minute
