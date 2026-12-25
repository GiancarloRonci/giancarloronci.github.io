---
title: "AI and Business Intelligence: where it helps and where you have to keep an eye on it"
description: "A query that runs and returns an inflated total, an undocumented table, a shop that vanishes from the data, the commentary on the November report. Examples of what to ask AI and what to double-check."
date: 2026-12-25
categories: ["ai-analytics", "bi-analytics"]
cover:
  src: "/assets/images/posts/ai-business-intelligence-esempi.svg"
  alt: "Five cards in a row, a query, a table, a series with one anomalous point, a question and a text; below, a checklist with a magnifying glass that finds an error"
tags: ["AI", "Business Intelligence", "Data Analytics", "SQL", "Reporting"]
translationKey: "ai-business-intelligence-examples"
updated: 2026-12-25
draft: false
---

In this article I try to show, through a few examples, what an AI assistant can do for people who work in Business Intelligence and Data Analytics: write a query, document a table, look for anomalies in sales, answer a question about a dashboard, draft the commentary on a report. For each example I show what you ask, what comes back and where it pays to double-check, because wrong answers usually look perfectly normal.

It’s meant for people who work with data and want to figure out which task to start with. The examples come from a chain of homeware shops I made up so as to have some numbers to show. The assistant’s answers are made up too, with plausible mistakes. All of it applies to a general-purpose chatbot as much as to the AI features in BI software; when I’m talking about a particular product, I name it.

## A query that runs and gets it wrong

The head of the chain’s online store asks how much was sold in November on each channel, and how much was collected in shipping fees. There are two tables, `orders` and `order_lines`. You give an AI assistant the structure, type the question in more or less the same words, and get this back:

```sql
SELECT o.channel,
       SUM(l.quantity * l.unit_price) AS sales,
       SUM(o.shipping_fee) AS shipping
FROM orders o
JOIN order_lines l ON l.order_id = o.order_id
WHERE o.order_date >= '2026-11-01'
  AND o.order_date < '2026-12-01'
GROUP BY o.channel;
```

It runs first time. Sales are right and shipping is inflated, because an order with three products has three lines and the join repeats the shipping fee on all of them.

Two orders are enough to see it. One has three products at 20, 30 and 50 euros, plus 6 euros of shipping; the other has one product at 40, plus 5 of shipping. Sales come to 140. Shipping should be 11 and the query says 23.

Anyone who has written SQL for a while has made this mistake at least once, so there’s no need to be shocked. But what’s obvious on two orders isn’t on twenty thousand: you get a total that’s a bit high and nobody redoes the sum. To fix it, add up the lines of each order first and join afterwards:

```sql
WITH line_totals AS (
  SELECT order_id, SUM(quantity * unit_price) AS sales
  FROM order_lines
  GROUP BY order_id
)
SELECT o.channel,
       SUM(l.sales) AS sales,
       SUM(o.shipping_fee) AS shipping
FROM orders o
JOIN line_totals l ON l.order_id = o.order_id
WHERE o.order_date >= '2026-11-01'
  AND o.order_date < '2026-12-01'
GROUP BY o.channel;
```

I’d still use AI to write SQL, every day. I’d tell it up front what one row stands for in each table, which is often enough to avoid this mess, and I’d try the result on a couple of orders I know before sending it to anyone. Here I’d also have added up shipping from the `orders` table alone, which is a one-line query.

Then there’s the matter of what “sales” means: with or without VAT, with or without cancelled orders. The assistant hardly ever asks, it just picks. I’ve written [a whole article](/posts/ai-active-customer/) about that and won’t repeat it here.

## The table nobody documented

The chain’s data warehouse has a table called `returns`. Whoever created it has since changed jobs, a two-hundred-line query fills it every night, and the documentation is a comment that says “fix this”.

This is the job I’d start with, because it’s boring, we all put it off, and a mistake can be corrected without much harm. You paste in the load code and ask for a description of the columns, with one condition: for each of them the assistant has to say whether it read the meaning in the code or is guessing from the name. You get something like this.

| Column | Proposed description | Where it comes from |
| --- | --- | --- |
| `return_id` | Return identifier | Code |
| `amount` | Amount refunded, excluding shipping | Code: shipping is subtracted |
| `ref_dt` | Date the customer requested the return | Guessed from the name |
| `status` | 1 open, 2 approved, 3 closed | Guess: the code only contains the filter `status = 3` |

The guesses go to the person who handles returns. Who may well reply that `ref_dt` is the refund date and that 3 means “rejected”. Without that third column, two wrong and beautifully written descriptions would have ended up in the [data catalog](/posts/what-is-a-data-catalog/), and you’d have been better off leaving them blank: when a field is blank, people ask.

You can do the same with the calculated fields in a dashboard. Tableau Agent, to name one, will also explain calculations that already exist, and with some inherited formulas full of nested IFs that’s a relief. What it can’t know is why, three years ago, someone decided to take gift cards out of sales. You have to find a person who was there and get the story, then write it into the [metric definition](/posts/how-to-define-a-metric/) so nobody has to go looking again.

## Forty shops to look at every Wednesday

The chain has forty shops, and on Wednesday mornings someone scrolls through Tuesday’s sales looking for whatever seems off.

You can paste the table into a chat and ask if there are any anomalies. An answer will come, only you can’t tell what criterion it used, and asking again may give you a different one. I’d ask for a script: compare each shop with the median of its last eight Tuesdays, flag anything more than 40% away. At least you can read it, and next week it will do the same thing.

Say it flags Verona, 3,900 euros against a median of 8,250, and Padua, 14,100 against 8,300. The assistant gives good advice on where to look (receipts by time of day, unusually large amounts), and sure enough, Verona’s last receipt is from 13:10. Either they closed early or the afternoon file never arrived, and the way to find out is to call them. In Padua a hotel bought 6,000 euros’ worth of linen.

All good, except that nothing arrived from Trento that Tuesday. Not a row with zero in it: no row at all. And the script, which compares the shops it finds in the data, says nothing about Trento.

That’s the kind of hole you only find if you thought of it beforehand. The script has to start from the list of shops that ought to be there, and it has to know about public holidays and special openings, or on the first holiday it will flag the entire chain. To test it I’d take a shop out of the sample data and see if it notices. On the threshold I don’t have a rule: 40% lets slow declines through, but set it too low and you get an endless list every week and stop reading it.

One more thing about Verona. If you ask the assistant why sales fell, it will always give you an explanation, bad weather or the long weekend or a competitor opening nearby. None of that is in the data you gave it.

## “Which shop grew the most?”

Plain-language questions are the feature you see in every demo, and the one I trust least. The sales director types: “Which shop grew the most in 2025?”. Answer: Rimini, +48%, from 640,000 to 947,000 euros.

The numbers are exact. But Rimini opened in May 2024, so this is comparing eight months with twelve. As a monthly average it went from 80,000 euros to just under 79,000. Strictly speaking you should compare the same months, May to December, but this is already enough to see that the 48% growth isn’t there.

Anyone who has worked there for a few years knows this without looking at the data. The assistant can know it if the model contains the opening date and if it’s written down somewhere that growth is calculated like for like.

There are tools for telling it. In Power BI you can prepare *verified answers* for Copilot, meaning answers approved by a person, which kick in when a question resembles certain phrases. In Amazon Redshift the query editor administrator can add table descriptions and sample queries to be used as context for the generated SQL. Tableau Pulse goes another way: deterministic statistical models calculate the values, and generative AI is left with the wording. All of these have to be set up and kept up to date by someone, which the demo doesn’t usually mention.

Before opening the feature to the whole company I’d prepare twenty or so questions I know the answer to, with a case like Rimini among them, and run them again after every change to the model. And I’d insist on seeing the period and filters used under every number.

## The commentary on the report

It’s the last day to get the November report to senior management. The numbers are there, the text isn’t.

| | October | November |
| --- | --- | --- |
| Sales | €436,000 | €412,000 |
| Orders | 9,900 | 10,300 |
| Average order value | €44.04 | €40.00 |
| Return rate | 5.2% | 6.1% |

You ask for a four-line commentary and the assistant writes:

> In November sales fell by 5.5%, despite a 4% increase in orders. The decline is due to average order value, which went from 44 to 40 euros as a result of the November promotions. Returns also rose, up 0.9%.

I think it’s a good draft: it saw that orders are up and sales are down, which is the news of the month. But where did the promotions come from? They’re not in the table. Black Friday is in November, the assistant put two and two together, and it may even be right. Or people bought more napkins and fewer duvets. Until someone checks, that phrase has to go.

Then the returns, which didn’t rise by 0.9% but by 0.9 percentage points. From 5.2 to 6.1 is a 17% increase, and management will want to know more.

I’d also add that November is a day shorter than October. Average sales per day fell by 2.4%. It’s still a drop, but open with the 5.5% and the meeting goes in another direction.

Reading over a text like this, I’d compare every figure with the table and stop at every “thanks to” and “as a result of”, which is where things that weren’t in the data tend to slip in. You can ask the assistant to use only the data provided and to label hypotheses as such. It helps, but you still need to read it through; Microsoft says so too in its guide to Copilot summaries in Power BI.

## What I wouldn’t paste in

Almost nothing I’ve described needs real data. The query can be written from the column names and two fake orders. For the `returns` table the code is enough, once you’ve checked there are no passwords in it. The commentary does need the totals, and a monthly sales figure that isn’t out yet is already confidential, so that calls for a tool the company has approved.

Approved means someone has read the terms and knows whether the data is used to train models and how long it stays there. AWS, for example, says in its documentation that queries, data and schemas passed to Redshift’s generative SQL are not used to train foundation models. The free account opened with a personal email is another matter, and a customer list that ends up there isn’t coming back.

If the assistant is connected directly to the data warehouse, I’d give it read-only access and the same permissions as the person asking. It sounds obvious, but with one shared technical account anyone can ask in the chat for things the dashboard won’t let them see.

## If I were starting tomorrow

I’d start with documentation, on a single area and with one person reviewing. I’d keep free-form questions on the dashboard for later, even though they’ll be the first thing you’re asked for, because the people asking often have no way of noticing that an answer is wrong.

For a few weeks I’d note how long the assistant takes and how long I take to check it. For some jobs it won’t add up, and you may as well do them by hand as before. I’d also keep a list of the mistakes found, because they tend to be the same ones over and over, and a list like that also tells you what your documentation is missing. Rimini’s opening date, for instance.

## Further reading

Official documentation for the features mentioned, consulted in December 2026.

- [Explore Your Data with Tableau Agent](https://help.tableau.com/current/online/en-us/web_author_einstein.htm) (Tableau): creating calculated fields and having them explained
- [About Tableau Pulse](https://help.tableau.com/current/online/en-us/pulse_intro.htm) (Tableau): what is calculated and what is written by AI
- [Prepare your data for AI: verified answers](https://learn.microsoft.com/en-us/power-bi/create-reports/copilot-prepare-data-ai-verified-answers) (Microsoft): how to link approved answers to the most frequent questions
- [Create a narrative visual with Copilot](https://learn.microsoft.com/en-us/power-bi/create-reports/copilot-create-narrative) (Microsoft): text summaries in Power BI and their limits
- [Interacting with Amazon Q generative SQL](https://docs.aws.amazon.com/redshift/latest/mgmt/query-editor-v2-generative-ai.html) (AWS): generative SQL in Redshift, custom context and how data is used
