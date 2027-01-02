---
title: "Intelligent anomaly detection in network time series"
description: "From fixed thresholds to machine learning: how to recognise a real degradation among seasonality, peaks and noise, and how to choose the trade-off between false alarms and missed faults."
date: 2027-01-02
translationKey: "intelligent-anomaly-detection"
parent: "telecom-ai-network-assurance"
order: 4
categories: ["ai-analytics"]
cover:
  src: "/assets/images/posts/rilevamento-intelligente-anomalie.svg"
  alt: "A time series follows the same expected band every day; on the last day it drops out of the band, at a circled point, while staying above a dashed fixed threshold"
tags: ["Anomaly Detection", "Machine Learning", "Time Series", "AIOps"]
draft: false
---

A cell is transmitting at 11 Mbit/s. Is that a problem?

There is no way to answer. If that cell, at that hour, usually runs at 12, it is an ordinary Thursday. If it usually runs at 23, something has broken. The same number is normal or worrying depending on what we expected.

On Thursday, at 6:20 pm, 14 cells halve their throughput and no critical alarm goes off, because the value stays above the threshold set for all of them. In this article we look at how to notice anyway, within minutes and without flooding the people in the operations centre with alerts. The data is what we prepared in the [previous article](/posts/telecom-data-observability/).

## What makes data strange: the value, the moment or the whole

An anomaly is data that departs from what we expected. It can do so in three ways, and they are worth telling apart, because each one calls for a different check.

### The value is strange: point anomaly

A cell’s latency, usually around 30 milliseconds, reads 10 seconds. There is no need to know what time it is, or which cell it is: a value like that is never right.

**How to recognise it:** looking at the single value is enough. A fixed threshold will do.

### The moment is strange: contextual anomaly

The cell from the opening is transmitting at 11 Mbit/s. It is a possible value, which in another cell or at another hour would be normal. But this one, on a Thursday at 6:20 pm, usually runs at 23. What is strange is not the number: it is finding it there, at that hour.

**How to recognise it:** the value has to be compared with those of the same cell at similar moments. A threshold that is the same for all cells cannot do that.

### The whole is strange: collective anomaly

Here the data, taken piece by piece, would not say much. It is the whole that does not add up. This happens in two forms:

- **over time**: a cell reads exactly 18.4 Mbit/s for three hours. The value is good, but a real measurement always swings a little. The counter has probably got stuck;
- **across cells**: one cell slowing down can have a thousand reasons. If 14 slow down, at the same moment and in the same area, a coincidence is hard to believe.

**How to recognise it:** several measurements have to be looked at together, from one cell over time or from many cells at the same instant.

### And Thursday’s fault?

It is of two types at once. Each of the 14 cells has a **contextual** anomaly: it is slow compared with its own usual level. Together they form a **collective** one: they slowed down at the same moment. None of them has an impossible value, which is why the fixed thresholds stay silent.

The article follows the same order: first we learn to recognise a single cell that departs from its usual level, then we use the group to discard false alarms.

### Strange does not mean faulty

A concert fills the cells around the stadium, and a public holiday empties those around the offices. These are real anomalies, but nobody has anything to repair. Detection only says “I was not expecting this”. Establishing whether it is a problem, and why, is the job of the stages that follow.

## Why one error in a thousand is already too many

Imagine a method that, faced with a normal measurement, is wrong once in a thousand times. It sounds excellent. To find out whether it really is, we have to ask **how many times a day we will use it**.

Let’s do the sum for a single indicator, throughput:

| Step | Calculation | Result |
| --- | --- | --- |
| Measurements a day from one cell | one every 5 minutes, for 24 hours | 288 |
| Measurements a day from the whole network | 288 × 10,000 cells | 2,880,000 |
| Errors a day | one in every thousand measurements | **2,880** |

That is 2,880 false alarms a day, two a minute, even on a day when nothing breaks. The method has not got worse: we are simply asking it the same question almost three million times.

### Real faults get lost in the pile

Now let’s add a fault like Thursday’s, and suppose it lasts two hours. The 14 cells produce 24 measurements each: that makes 336 correct alerts, if the method recognises them all.

So whoever looks at the day’s list finds 336 true alerts among 2,880 false ones. **Only one in ten is well founded**, even though the method has missed nothing. After a few days like that people stop looking, and at that point even the correct alarms are no use.

The reason is that faults are rare. When almost all the measurements are normal, even a small percentage of errors on the normal ones easily outnumbers the few real cases.

### What we take from this

Making the method more precise helps, but it is not enough on its own. Two choices change the result:

- **Ask fewer questions.** Every extra indicator adds another 2,880 errors a day: with 50 there would be 144,000. In this project we watch six per cell, chosen among those a user notices or that help to interpret them. The others remain available for the investigation.
- **Ask for more than one piece of evidence.** A single strange value is a clue, not an alarm. It becomes an alert only if it lasts over time, if the deviation is large enough to matter and if it involves several cells together. A random error is unlikely to pass all three checks, while a real fault usually does.

The rest of the article builds these checks, one at a time.

## From the threshold to the expected value

### The fixed threshold

“Tell me if throughput falls below 5 Mbit/s.” It is clear, costs nothing, and for some things it is still the right choice: a maximum temperature, a full disk, a contractual limit.

For performance it works badly, because a single figure has to suit the cell in the city centre and the one in the countryside, at four in the morning and at seven in the evening. If it is low it sees nothing, if it is high it goes off all the time.

### The cell’s average

The next step is to give each cell its own reference: its average, with a tolerance of three standard deviations. That accounts for *where*, but not for *when*. In the evening traffic grows and throughput falls, every day. In the cell’s average, that daily drop widens the tolerance, and inside a wide tolerance a fault at night goes unnoticed.

### Comparison with similar moments

The idea we use is that of an experienced engineer: compare this Thursday at 6:20 pm with **the other Thursdays at 6:20 pm**.

For each cell we take the five previous weeks, same day and same time, plus the ten minutes before and after. That makes 25 values. From these we derive two numbers:

- the **median**, the middle value: it is what we expect;
- the **MAD** (*median absolute deviation*), the typical distance from the median: it is how much the value usually swings.

```python
from statistics import median

def score(value, history):
    expected = median(history)
    swing = median(abs(x - expected) for x in history)
    return 0.6745 * (value - expected) / swing
```

The result says how many typical swings away the value has moved. It is the modified Z-score; the NIST statistics handbook reports the recommendation to treat a value beyond 3.5, in either direction, as suspect. The 0.6745 factor only serves to make it comparable with standard deviations.

Why the median and not the mean? Because the history contains past faults too. One disastrous Thursday shifts the mean and widens the standard deviation, so the system learns to consider normal what was not. The median barely notices.

A practical warning: if all 25 values are equal, the swing is zero and the formula cannot be computed. It needs a minimum below which it does not go.

### Confirmation and relevance

Two filters remain, simple and very effective:

- **Confirmation**: the value must be anomalous for two consecutive measurements.
- **Relevance**: throughput must be at least 20% below the expected value. A very stable cell can have a deviation that is statistically enormous and practically invisible.

## The test, on simulated data

To compare the methods I simulated 994 cells for six weeks: a daily rhythm, quieter weekends, random noise. The first five weeks serve as history. In the sixth I inserted three two-hour faults, each on 14 cells, and I repeated the whole thing four times.

| Method | 6:20 pm, −50% | 3:00 am, −50% | 6:20 pm, −30% | False alerts a day on 10,000 cells |
| --- | --- | --- | --- | --- |
| Fixed threshold at 5 Mbit/s | 0% | 0% | 0% | 0 |
| Fixed threshold at 15 Mbit/s | 89% | 18% | 38% | about 25,000 |
| Cell average − 3 deviations | 100% | 34% | 98% | about 150 |
| Comparison with similar moments | 100% | 100% | 100% | about 17,000 |
| The same, with confirmation and relevance | 100% | 100% | 100% | about 600 |

*Percentage of faulty cells detected during the fault. The data is synthetic and the [script](https://github.com/GiancarloRonci/giancarloronci.github.io/blob/master/scripts/simulazione-anomalie.mjs) is public (comments in Italian).*

Three things deserve attention.

**There is no right value for the fixed threshold.** At 5 it sees nothing. At 15 it goes off 25,000 times a day and still misses almost all the faults at night.

**The cell’s average is a surprise.** For the 6:20 pm fault it does very well, with very few false alerts. Its flaw shows up at night, when it finds one fault in three. Had I tried only our scenario, I would have concluded that it was enough. That is a good reason never to assess a method on a single case.

**The best method, on its own, is unusable.** It finds everything, but at 17,000 false alerts a day nobody would listen to it. The two filters cut them by a factor of about 28, and the price is 5 minutes: the alert comes at the second measurement instead of the first.

Six hundred alerts a day are still too many for a person, but they do not reach a person. If we require at least five cells on the same node to be anomalous together, in the simulation the false alerts become **zero**. In reality it will not be so, because neighbouring cells also share harmless events, such as a storm or a football match. But that is the direction, and we take it up again in the next article.

A simulation shows how the methods behave, not how well they will perform on a real network. My data is tidier than real data, and the faults are clear-cut.

## One indicator is not enough

Throughput has dropped. On its own, the news is open to opposite explanations. Next to the other indicators, much less so:

| Throughput | Radio resources in use | Total traffic | Most likely reading |
| --- | --- | --- | --- |
| Falling | Nearly all | Rising | Congestion: too many users at once |
| Falling | Normal or falling | Falling | The limit is elsewhere, for example in transport |
| Normal | Falling | Falling | Fewer people than usual: no fault |

On Thursday, at 6:20 pm, we are in the second row. Detection does not know the cause, but it hands the investigation the combinations, not just the individual deviations.

When there are many indicators and the combinations cannot be listed, [machine learning](/glossary/#machine-learning) methods come into play. **Isolation Forest**, for example, isolates the cases that separate easily from all the others, without needing examples of faults. It also sees combinations nobody had thought of, but it is less good at explaining why.

## Which technique, and when

| Technique | When it pays off | Its limit |
| --- | --- | --- |
| Fixed threshold | Physical or contractual limits | Ignores the context |
| Median and MAD for similar moments | Regular weekly rhythms | Needs a few weeks of history |
| Decomposition (STL) | Trends and seasonality that change over time | More computation, more parameters |
| Isolation Forest | Many indicators together | Less immediate explanations |
| Neural networks | Complex relationships, plenty of data, a team to look after them | Cost, maintenance, hard to explain |

Starting from the second row is not settling for less. TSB-AD, a comparison presented at NeurIPS 2024 with 40 algorithms and over a thousand time series, concludes that simpler architectures and statistical methods **often** do better than the most advanced neural networks. Neural networks look promising when there are many series to read together.

So the project’s rule is this: the simplest method is the reference, and a more complex one replaces it only if it beats it on our own incidents.

## Why we do not use an LLM here

It is a fair question, given that the rest of the project is built on agents. There are three reasons.

**Volume.** The six chosen indicators produce 60,000 values every 5 minutes. Having a [language model](/glossary/#llm) read them would cost a lot, for a calculation that a three-line function does almost for free.

**Repeatability.** The same data must give the same outcome, today and in a month’s time. Otherwise a threshold cannot be tuned, nor can we explain why the alert went off yesterday.

**Results.** A 2024 study tried language models on 11 datasets: they can find anomalies, but the best deep learning models do 30% better. General models trained specifically on time series disappoint too: according to a paper presented at ICLR 2026, five well-known families do not differ significantly from one-line calculations, such as the variance over a moving window.

The LLM comes later, when the question is no longer “is it strange?” but “what could have caused it?”.

## How to evaluate a detector

### Count incidents, not points

A two-hour fault contains 24 measurements. Recognising 20 out of 24 or 4 out of 24 makes little difference to whoever has to act: what counts is noticing, and noticing early. So the evaluation is done per incident, with four questions I take from Google’s workbook on *Site Reliability Engineering* (SRE), the discipline of keeping live services reliable:

- **Precision**: how many alerts were real incidents?
- **Recall**: how many real incidents were flagged?
- **Detection time**: how long before the alert arrived?
- **Reset time**: how long before it cleared, once the problem was solved?

An example: in one month there are 40 real incidents. The system flags 60, of which 36 are right. Precision is 36 out of 60, or 60%. Recall is 36 out of 40, or 90%. Is that a good result? It depends on how much a useless alert costs compared with a fault discovered by customers. That is for whoever runs the network to decide, not for whoever builds the model.

In our case we can afford moderate precision, because correlation and investigation stand between detection and people. A false alert costs computation, not a phone call at three in the morning. A missed fault, on the other hand, is recovered by nobody: the agents do not start.

### With few faults available

Known faults are few, and the labels are imprecise: a ticket says when somebody opened the ticket, not when the problem started. Three precautions help:

- **Respect time.** The reference is built on the past and tested on the future. Mixing the dates gives the method information it would not have had.
- **Insert artificial faults** into real data, of different intensities and at different hours. That is what I did in the simulation.
- **Distrust scores that are too high.** A widely used evaluation technique, *point adjustment*, treats a whole fault as recognised if a single point of it is caught. One study showed that in this way even a **random** score can look like the state of the art. Counting per incident carries the same risk, unless false alerts are counted just as carefully.

## What goes wrong in operation

**The fault becomes normal.** If a degradation lasts three weeks out of five, the median adopts it. Periods with a known incident must be excluded from the history.

**The calendar.** A Christmas that falls on a Thursday is not a Thursday. Public holidays are compared with other holidays or with Sundays, and major events need a list.

**Planned work.** During maintenance, anomalies are expected. They are not deleted: they are recorded with a label. If they continue after the work has ended, they are news.

**New cells.** Without history there is no expected value. For the first weeks we use that of similar cells, by area and by type.

**Bad data.** A missing value is not a zero, and one marked `suspect` should not be judged like the others. If the measurements are missing, the correct message is “I don’t know”, which is different from “all is well”.

## How it works in the project

The work is divided into two rhythms:

- **Every night** the expected values are computed: 10,000 cells, 6 indicators and the 2,016 five-minute intervals in a week make about 121 million rows. It is a job for ClickHouse, where the measurements already are.
- **Every 5 minutes** Apache Flink compares the measurements that have just arrived with the expected values, applies the filters and publishes the anomalies.

The alternative would be to compute everything on the spot. The reference would be fresher, but every measurement would mean reading five weeks of data again. An expected value computed the night before is almost identical, and costs much less.

The result is not a red light, but an object the next stage can use. The values are examples:

```json
{
  "cell": "cell-14",
  "indicator": "average_user_throughput",
  "start": "Thursday 6:20 pm",
  "observed": 11.2,
  "expected": 23.4,
  "deviation": "-52%",
  "score": -6.8,
  "consecutive_measurements": 2,
  "data_completeness": "100%"
}
```

The most useful field is `expected`. It lets a person, or an agent, understand why the value was judged strange, and disagree.

The times add up too. The degradation starts at 6:20 pm. The first measurement closes at 6:25 and arrives by 6:27; the second, by 6:32. In twelve minutes the system has 14 confirmed anomalies, and nobody has been disturbed yet.

## In short

Detecting an anomaly means comparing a value with what it was reasonable to expect, there and at that moment. A well-chosen median and two filters are enough to begin with, and give an honest reference for judging everything else. The hard part is not finding oddities, but finding few of them, and being able to explain them.

So at 6:32 pm we have 14 anomalies. Are they 14 problems or just one? And what caused it? That is the subject of the next article, on event correlation and the search for the cause.

## Sources

Pages used to write and check this article.

- [Detection of Outliers](https://www.itl.nist.gov/div898/handbook/eda/section3/eda35h.htm) (NIST): the modified Z-score and the 3.5 threshold
- [The Elephant in the Room: Towards A Reliable Time-Series Anomaly Detection Benchmark](https://thedatumorg.github.io/TSB-AD) (NeurIPS 2024): the comparison of 40 algorithms
- [When Foundation Models are One-Liners](https://iclr.cc/virtual/2026/poster/10010437) (ICLR 2026): general time-series models compared with elementary calculations
- [Large language models can be zero-shot anomaly detectors for time series?](https://arxiv.org/abs/2405.14755) (2024): language models put to the test on anomalies
- [Towards a Rigorous Evaluation of Time-series Anomaly Detection](https://arxiv.org/abs/2109.05257): the limits of *point adjustment*
- [Alerting on SLOs](https://sre.google/workbook/alerting-on-slos/) (Google SRE Workbook): precision, recall, detection time and reset time
