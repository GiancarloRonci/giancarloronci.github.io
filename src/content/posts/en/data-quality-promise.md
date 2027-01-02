---
title: "Data quality is a promise, not a list of checks"
description: "Hundreds of green tests and nobody trusts the numbers. Why technical checks are not enough, and what each dataset really needs: an explicit promise on freshness, completeness and accuracy, agreed with the person accountable for it, measured and kept."
date: 2026-12-13
categories: ["data-quality", "data-governance"]
cover:
  src: "/assets/images/posts/qualita-dati-promessa.svg"
  alt: "On the left a grid of small light blue check marks; on the right a single card with three rows, a clock, a completeness bar and a target, closed by a seal"
tags: ["Data Quality", "Data Governance", "Data Contract", "Data Catalog", "SLA"]
translationKey: "data-quality-promise"
updated: 2026-12-13
draft: false
---

Monday morning, the weekly sales report is wrong. The sales director notices it, not the data team. The data team opens the monitoring and finds everything green: three hundred tests passed, no failed [pipelines](/glossary/#pipeline), no alerts overnight.

In the end the problem is trivial. The source system loaded only half of Friday’s orders, and the tests checked that columns were not empty and that keys were unique. They were. No test knew that Friday has twice as many orders as Monday, and nobody had ever written down that the Monday report must contain all of last week’s orders.

This is not rare. Many data teams have hundreds of checks and, despite that, a company that does not trust the numbers. The reason is that technical checks answer a different question from the one people who use the data are asking.

## The paradox of a thousand tests

A data test tells you whether a pipeline behaved the way its author expected: unique keys, mandatory fields filled in, values within a range. It is useful, and without tests you get nowhere. But someone reading a report does not ask whether the `order_id` column is unique. They ask three simpler things.

- **Is the data up to date?** Am I looking at yesterday, or three days ago?
- **Is it complete?** Are all orders, all stores, all markets in it?
- **Is it right?** Does it match the source system, or the financial statements?

The point is that none of these three words means anything in absolute terms. “Up to date” means a few seconds for the fraud team, and the day after month-end close for financial controlling. Until someone has said which level is needed, every green test answers a question nobody asked, and every problem is a surprise.

## From check to promise

The difference between a check and a promise is simple: the data team writes a check for itself, and makes a promise to whoever uses the data. A promise has a recipient, an agreed threshold and someone who answers for it.

Software has had this idea for a long time: SREs talk about *service level objectives*, measurable targets on what the user experiences, not on what the system does. In data people call it a *data contract* or a *data [SLA](/glossary/#sli-slo-sla)*. The name matters little. What matters is that every important dataset has a short card, written so that someone who does not know the tables can understand it.

## What a promise contains

As with [a metric definition](/posts/how-to-define-a-metric/), a promise works when it has a few fixed fields, always the same.

1. **Dataset and purpose.** Which dataset, and what it is used for: “sales orders, for the weekly report and the forecast”.
2. **Freshness.** By what time the data is available, and on which days. “By 7 am every working day, with orders up to the previous midnight.”
3. **Completeness.** What must be there for the data to count as complete: all stores, all markets, a row count consistent with history.
4. **Accuracy.** What the data is checked against, and with what tolerance. “The daily total matches the ERP, with a maximum difference of 0.5%.”
5. **Level.** How many times a year the promise may be missed. No promise is 100%, and writing it down avoids pretending otherwise.
6. **Domain owner.** The business person who answers for what the data means and who can get the source fixed. I wrote about this in the article on [data governance](/posts/data-governance-chi-decide/).
7. **Technical owner.** Who in the data team steps in when the promise is missed.
8. **What happens when it breaks.** Who is notified, how quickly, and what people opening the report see in the meantime.

Here is what the card might look like for the Monday case.

| Field | Value |
| --- | --- |
| Dataset | Sales orders |
| Used for | Weekly sales report, forecast, commissions |
| Freshness | By 7 am on working days, with orders up to the previous midnight |
| Completeness | All stores and all online channels; daily rows between 70% and 130% of the average for the same weekday over the last 4 weeks |
| Accuracy | Daily total equal to the ERP, maximum difference 0.5% |
| Level | Kept in at least 48 weeks out of 52 |
| Domain owner | Head of sales operations |
| Technical owner | Data engineering team, on-call rota |
| If it breaks | Domain owner notified by 8 am; banner on the report showing the last complete day |

With this card, the Monday problem would have surfaced at 7 am, not at 11: the completeness check would have seen half of the expected orders, and the report would have shown a warning instead of a wrong number.

## Who sets the threshold

The temptation is to let the data team choose the thresholds. That is a mistake, because a threshold is not a technical choice: it is a cost choice.

Going from data available by 7 am to data refreshed every fifteen minutes can mean rewriting a pipeline, paying for more compute and organizing on-call cover. Going from 95% to 99.9% reliability costs much more than it seems. Not every dataset is worth it.

That is why the threshold is chosen by the domain owner, together with the people who use the data. The data team’s job is to put the price of each level on the table: “by 7 am we can guarantee with what we have; by 6 am needs an agreement with the ERP provider; every fifteen minutes is a project”. It is the same conversation needed on [technical debt](/posts/debito-tecnico-priorita-business/): an investment decision taken explicitly, not a wish.

## Measure, and show the measure

A promise nobody measures quickly becomes a good intention. The measuring should be done by the pipeline, not by hand: every load records when it finished, how many rows it brought in, and whether the completeness and accuracy checks passed.

Then the measure has to be visible where people look for data. The natural place is the [data catalog](/posts/what-is-a-data-catalog/): next to each dataset, its promise and today’s status. “Updated at 6:42 am, complete, promise kept in 50 weeks out of 52.” Whoever opens the catalog knows at once whether they can trust it, without writing to the data team.

A practical note: the history of kept promises is also the best argument a data team has in front of management. Saying “the platform is stable” convinces few people; showing that the promises on the most important data were kept 50 weeks out of 52, and what happened in the other two, convinces many more.

## Fix the root cause, not downstream

When a promise breaks, the most common reaction is to fix the data in the [data warehouse](/glossary/#data-warehouse): a rule that drops duplicates, a correction table, a filter in the report. The problem disappears from the dashboard and stays in the source, where it will come back next week, in another report.

A downstream fix is sometimes needed, as an emergency measure. But every time you make one, the real question should be opened too: why did the source produce that data? The answer is often outside the data team: a field filled in by hand in the store, an integration nobody monitors, a process changed without notice. This is where the domain owner becomes essential, because they are the only one with the authority to change the process the data comes from.

A useful rule: every missed promise produces a short root cause analysis, and the causes get counted. After a few months you almost always find that most problems come from a few sources. That is where the investment should go.

## Start small

The opposite mistake to having no promises is the data quality programme that wants to cover everything: a framework with ten quality dimensions, cards for every table, a committee. After six months there are many documents and nobody reads them.

The opposite works better. Pick the ten datasets that matter most, the ones decisions are made on every week or that end up in front of a regulator. For each one, write a promise with the domain owner, in an hour. Measure for a month. Fix the problems that come up. Then move on to the next ten.

A simple standard the business actually uses is worth more than a complete framework nobody adopts.

## And AI?

There is one more reason to write promises now. More and more often, data is read by AI assistants and agents, not only by people. Someone who opens a three-day-old report usually notices: the date at the top, a number that does not add up, a colleague who points it out. An AI assistant does not. It answers confidently with whatever data it finds.

If the promise and its status are written somewhere readable, in the catalog or in the dataset’s [metadata](/glossary/#metadata), the assistant can check them before answering and say “yesterday’s orders are not complete yet”. If they are written nowhere, the assistant has no way of knowing. It is the same problem I described for the [“active customer”](/posts/ai-active-customer/): AI does not make up the meaning of data, but it cannot guess what nobody has put in writing either.

## An exercise to get started

Take the most-read report in your company and trace it back to the main dataset behind it. Try to answer three questions in writing: by what time must it be updated, what does it mean for it to be complete, and what is it checked against to be right.

Then ask the same three questions to the business person who uses that report. If the answers match, you have your first promise: write it down and start measuring it. If they do not, you have found the reason that report causes arguments every Monday.

## Further reading

- [Service Level Objectives](https://sre.google/sre-book/service-level-objectives/) (Google, Site Reliability Engineering): where the idea of a measurable target on what the user experiences comes from
- [Open Data Contract Standard](https://bitol-io.github.io/open-data-contract-standard/latest/) (Bitol, Linux Foundation): an open standard for writing data promises in a format both people and machines can read
- [Source freshness](https://docs.getdbt.com/reference/resource-properties/freshness) (dbt Labs): a concrete example of measuring data freshness in a pipeline
- [Data Mesh Principles and Logical Architecture](https://martinfowler.com/articles/data-mesh-principles.html) (Zhamak Dehghani): data treated as a product, with domain owners and declared service levels
