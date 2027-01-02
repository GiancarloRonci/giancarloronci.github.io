---
title: "Business Intelligence in the Age of AI: The Value of Human Expertise"
description: "A query that runs and returns an inflated total, an undocumented table, a shop that vanishes from the data, the commentary on the November report. Examples of what to ask AI, and of the mistakes that people who know the data and the company will find."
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

In this article I try to show, through a few examples, what an AI assistant can do for people who work in Business Intelligence and Data Analytics: write a query, document a table, look for anomalies in sales, answer a question about a dashboard, draft the commentary on a report. For each example I show what you ask, what comes back and where it pays to double-check, because wrong answers usually look perfectly normal. We also try to say why the AI assistant might get it wrong, which often comes down to how little [context](/glossary/#context) we gave it.

It’s meant for people who work with data and want to figure out which task to start with. The examples come from a chain of homeware shops I made up so as to have some numbers to show; each example has its own, and they aren’t meant to be compared with one another. The assistant’s answers are made up too, with plausible mistakes. All of it applies to a general-purpose chatbot as much as to the AI features in BI software; when I’m talking about a particular product, I name it.

## Example 1. A query that runs and gets it wrong because it doesn’t know every detail

The head of the chain’s online store asks how much was sold in November on each channel, and how much was collected in shipping fees. We know there are two tables, `orders` and `order_lines`. You give an AI assistant the structure, type the question in more or less the same words, and get this query back:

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

It runs first time. Sales are right and shipping is inflated. To see why, you have to ask a question the query doesn’t answer: what does one row stand for in each of the two tables? In `orders` a row is a whole order, in `order_lines` it’s a single product within an order. People who work with [data warehouses](/glossary/#data-warehouse) call this granularity, or data grain, and it’s the level of detail at which a table records the facts. Shipping fees sit at the level of the order, quantities and prices at the level of the line.

Two orders are enough to see it. The first has three products at 20, 30 and 50 euros, plus 6 euros of shipping; the second has one product at 40, plus 5 of shipping. The join brings the two levels together and keeps the finer one, so you end up with four rows:

| Order | Product price | Shipping fee |
| --- | --- | --- |
| First | €20 | €6 |
| First | €30 | €6 |
| First | €50 | €6 |
| Second | €40 | €5 |
| **Total** | **€140** | **€23** |

Sales come to 140 and that’s correct, because each price appears only once. The first order’s 6 euros, on the other hand, have been copied onto all three of its lines. The customer paid them once, the sum counts them three times, and so shipping should be 11 and the query wrongly says 23.

Anyone who has written SQL for a while has made this mistake at least once, so there’s no need to be shocked. The syntax is correct, the database doesn’t complain and the result looks like a result. But what’s obvious on two orders isn’t on twenty thousand: you get a total that’s a bit high, perhaps put down to a good month, and nobody redoes the sum. To fix it, first add up the lines of each order, only for the order value (see the `WITH` section at the top of the query), and then do the join, which this time creates no duplicates when calculating shipping. Bear in mind that shipping fees sit at the level of the master table, called `orders`.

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

And the assistant? We had given it the structure of the tables, meaning the names and types of the columns. That tells it `shipping_fee` is a number. It doesn’t tell it that the number applies to the whole order and that, once repeated on the lines, it can no longer be summed. Someone who knows the online store knows this without thinking, because they know what a shipment is. The assistant can work it out from the names, and often does, but if nobody tells it, it’s guessing, and the query it writes looks the same whether it guesses right or wrong.

To be fair, this is the kind of mistake you get from a request written in a hurry. Explain what one row stands for in each table, and which amounts can be summed at that level, and a good assistant is unlikely to fall for it. The trickier case is when the context is all there and the answer is wrong anyway.

Let’s look at a second example, still based on the same data: this time the request is orders, sales and average value by month, leaving out cancelled orders. The assistant is told that `orders` has one row per order, that `amount` is the product total including VAT, and that cancelled orders have `status = 'CANCELLED'`. That’s what the documentation says. The query is the one I’d write myself:

```sql
SELECT DATE_TRUNC('month', order_date) AS month,
       COUNT(*) AS orders,
       SUM(amount) AS sales,
       SUM(amount) / COUNT(*) AS average_value
FROM orders
WHERE status <> 'CANCELLED'
GROUP BY 1
ORDER BY 1;
```

| Month | Orders | Sales | Average value |
| --- | --- | --- | --- |
| May | 950 | €38,000 | €40.00 |
| June | 1,050 | €38,000 | €36.19 |

It looks as if orders went up by 10% in June and customers are spending less. In fact the two months are identical: a thousand orders of 40 euros, fifty of them cancelled.

What happened is that on 1 June the online store changed platform. When an order was cancelled, the old one changed its status. The new one leaves the order as it is and records a second one with a negative amount. In sales the two cancel out, so the total even agrees with the accounts. In the count, though, a cancelled order is worth two. Once you know, you just count reversals as −1, putting `SUM(CASE WHEN amount < 0 THEN -1 ELSE 1 END)` in place of `COUNT(*)`, and June goes back to 950 orders of 40 euros.

You couldn’t tell from the table structure, and the documentation was still stuck in May. An assistant that can query the data has some chance of noticing, if you ask it to. Before the query I’d have it look at the minimum and maximum of `amount` and the number of rows per `status`, month by month: the negative amounts that turn up in June, and the cancelled orders that vanish that same month, are easy to spot. And I’d ask it to list what it took for granted, so that whoever worked on the platform change can read the list.

I’d still use AI to write SQL, every day. I’d try the result on a couple of orders I know, including a cancelled one, before sending it to anyone.

Then there’s the matter of what “sales” means: with or without VAT, with or without cancelled orders. The assistant hardly ever asks, it just picks. I’ve written [a whole article](/posts/ai-active-customer/) about this whole business.

## Example 2. The table nobody documented

The data warehouse has a table called `returns`. Whoever created it has since changed jobs, a two-hundred-line query fills it every night, and the documentation is an unsettling comment that says “fix this”.

This is the job I’d start with, because it’s boring, we all put it off, and a mistake can be corrected without much harm, as long as you find it before the documentation is published. You paste the code of the nightly query and ask the assistant to describe the columns. I’d add one condition: for each of them it has to say whether it read the meaning in the code or is guessing from the name. You get something like this.

| Column | Proposed description | Where it comes from |
| --- | --- | --- |
| `return_id` | Return identifier | Code |
| `amount` | Amount of the return, excluding shipping | Code: shipping is subtracted |
| `ref_dt` | Date the customer requested the return | Guessed from the name |
| `status` | 1 open, 2 approved, 3 closed | Guess: the code only has the numbers, with no explanation |

Read in a hurry, it all looks fine. The four descriptions are written in the same confident tone, and “1 open, 2 approved, 3 closed” is just what you’d expect. Then you ask the person who handles returns, and it turns out that `ref_dt` is the refund date and that 3 means “rejected”. Two descriptions out of four are wrong.

Suppose nobody had asked, and the descriptions had gone into the [data catalog](/posts/what-is-a-data-catalog/) as they were. An analyst has to work out how much was refunded in November. They read that 3 means “closed”, filter on `status = 3` and get 2,400 euros. Those are the sixty rejected returns, precisely the ones where nothing was refunded. The real refunds are the 340 with status 2, and they’re worth 13,600 euros.

With the date, what happens is less conspicuous. A customer buys on 3 November, requests a return on the 13th and is refunded on the 27th. Anyone who believes `ref_dt` is the request date calculates 24 days instead of 10, and concludes that customers take more than three weeks to make up their minds. Two of those weeks are our own processing time, which doesn’t show up anywhere in the report.

In both cases the query is correct, and whoever wrote it did the right thing: they read the documentation. That’s what makes the mistake hard to find. Had the field been left blank they would have asked someone, whereas a well-written description gives them no reason to. And if tomorrow another assistant uses the catalog as context, it will start from there and repeat the same mistake, this time without flagging it as a guess.

That’s why the rows marked as guesses have to go to someone who knows the process, before anything is published. The others can be spot-checked against the code, because “I read it in the code” is also something the assistant says. For status codes, a check on the numbers helps too: add up the amounts by `status` and compare them with the refunds in the accounts. If the accounts say 13,600 for November, you can see straight away that the right code is 2.

You can do the same with the calculated fields in a dashboard. Tableau Agent, to name one, will also explain calculations that already exist, and with some inherited formulas full of nested IFs that’s a relief. From the formula it can read that gift cards are excluded from sales. The reason, decided in a meeting three years ago, isn’t in the formula, and if you ask for it you risk getting an explanation that is sensible and made up. You have to find a person who was there and get the story, then write it into the [metric definition](/posts/how-to-define-a-metric/) so nobody has to go looking again.

## Example 3. Forty shops to look at every Wednesday

Every night the chain’s forty shops send the data warehouse a file with the day’s sales. On Wednesday morning someone opens Tuesday’s report and scrolls through forty rows, looking for anything odd: a shop that sold too little, one that sold too much, a figure that doesn’t add up. It’s slow work, and after the twentieth row you look less and less carefully.

The first idea is to paste the table into a chat and ask: “See any anomalies?”. The assistant answers, but you don’t know what it counts as an anomaly, and if you ask again it may point you to different shops. I’d give it the rule and have it write a script that applies it. The rule is this: for each shop take the sales of the last eight Tuesdays, work out the median, meaning the value in the middle, and flag the shop if yesterday was more than 40% away from it. Tuesdays are compared with Tuesdays because a Saturday always sells more, and I use the median because a single exceptional day doesn’t shift it, as it would the average.

The script runs and prints: “39 shops analysed, 2 anomalies”. There’s little point in showing all 39 rows here, so the table has the two shops that were flagged, Verona and Padua, plus Bologna as an example of a shop where everything is normal. The other 36 are summed up in the last row: they’re like Bologna, with differences below 40%.

| Shop | Yesterday’s sales | Median of the last 8 Tuesdays | Difference from the median | Flagged |
| --- | --- | --- | --- | --- |
| Bologna | €7,900 | €8,100 | −2% | No |
| Verona | €3,900 | €8,250 | −53% | Yes |
| Padua | €14,100 | €8,300 | +70% | Yes |
| Other 36 shops | … | … | Below 40% | No |

Take Verona, to see where the median comes from. Its last eight Tuesdays, in order, are 7,900, 8,000, 8,100, 8,200, 8,300, 8,400, 8,600 and 9,100 euros. The two values in the middle are 8,200 and 8,300, and the median is halfway between them: 8,250. Yesterday Verona sold 3,900 euros, 53% less, so it goes past the 40% threshold and gets flagged.

So far it has worked well. Instead of forty rows there are two left to look at, and the assistant can also suggest where to look. For Verona, say, it proposes checking the receipts hour by hour, and it turns out the last one is from 13:10. Either the shop closed early or only half the file arrived: to find out, you call them. In Padua there’s a receipt for 6,000 euros, a hotel that bought linen. It’s a real sale and there’s nothing to correct.

The bigger problem, though, is in the other number in that message. There are forty shops and the script analysed 39. The missing one is Trento, which didn’t send its file that night. In the sales table Trento doesn’t have a row that says zero, it has no row at all, and the script only checks the rows it finds. So it flags Verona, which sold half as much as usual, and says nothing about the shop we know nothing about. Whoever reads the message sees two anomalies, deals with them and thinks the job is done.

The assistant wrote what it was asked to write. Nobody had said in the request that there are forty shops and that all of them have to be there, because to us it seems obvious. The fix is simple: the script has to start from the list of open shops, look up yesterday’s sales for each one, and flag as an anomaly any shop that has no data. It’s worth giving it the calendar of closures too, or on the first public holiday it will flag the entire chain.

Before trusting it I’d run a test: take a shop out of the data on purpose and see whether the script notices. If it says nothing, it isn’t ready. On the 40% threshold I don’t have a rule. Set that high, it won’t see a shop that slips by 5% every week, but lower it too much and you get an endless list every time and stop reading it.

That leaves the question the area manager will ask: why did Verona sell so little? Put it to the assistant and it will always give you an explanation, bad weather, the long weekend or a competitor opening nearby. None of that is in the data you gave it. The answer is with whoever picks up the phone in Verona.

## Example 4. “Which shop grew the most?”

Plain-language questions are the feature you see in every demo, and the one I trust least. The sales director types: “Which shop grew the most in 2025?”. Answer: Rimini, +48%, from 640,000 to 947,000 euros.

The numbers are exact. But Rimini opened in May 2024, so this is comparing eight months with twelve. As a monthly average it went from 80,000 euros to just under 79,000. Strictly speaking you should compare the same months, May to December, but this is already enough to see that the 48% growth isn’t there.

Anyone who has worked there for a few years knows this without looking at the data. The assistant can know it if the model contains the opening date and if it’s written down somewhere that growth is calculated like for like.

There are tools for telling it. In Power BI you can prepare *verified answers* for Copilot, meaning answers approved by a person, which kick in when a question resembles certain phrases. In Amazon Redshift the query editor administrator can add table descriptions and sample queries to be used as context for the generated SQL. Tableau Pulse goes another way: deterministic statistical models calculate the values, and generative AI is left with the wording. All of these have to be set up and kept up to date by someone, which the demo doesn’t usually mention.

Before opening the feature to the whole company I’d prepare twenty or so questions I know the answer to, with a case like Rimini among them, and run them again after every change to the model. And I’d insist on seeing the period and filters used under every number.

## Example 5. The commentary on the report

It’s the last day to send senior management the online store’s November report. The table is ready and the numbers are right. What’s missing is the text that goes with them, which is what management will actually read, since many people barely glance at the table.

| | October | November |
| --- | --- | --- |
| Sales | €436,000 | €412,000 |
| Orders | 9,900 | 10,300 |
| Average order value | €44.04 | €40.00 |
| Return rate | 5.2% | 6.1% |

You paste in the table and write: “Prepare a four-line commentary for senior management”. The assistant replies:

> In November sales fell by 5.5%, despite a 4% increase in orders. The decline is due to average order value, which went from 44 to 40 euros as a result of the November promotions. Returns also rose, up 0.9%.

It’s well written and it catches the news of the month, which is that orders are up while sales are down. You’d be tempted to copy it and send it. Before that, though, I’d take it apart, one claim at a time, asking where each of them comes from.

| What the draft says | Does it come from the data? | What I do with it |
| --- | --- | --- |
| Sales fell by 5.5% | Yes | Keep it, but something is missing |
| Orders rose by 4% | Yes | Keep it |
| The decline is due to average order value | Yes, you can calculate it | Keep it |
| It’s the result of the November promotions | No | Verify it or remove it |
| Returns rose by 0.9% | The number does, the unit is wrong | Correct it |

That the decline is due to average order value can be checked with two multiplications. The 400 extra orders, at 44.04 euros each, would have brought in about 17,600 euros. The 4.04 euros less on each of the 10,300 orders took away about 41,600. The difference is 24,000 euros, exactly what’s missing between October and November. Here the assistant is right.

But where did the promotions come from? They’re not in the table. Black Friday is in November, the assistant put two and two together, and it may even be right. Or people bought more napkins and fewer duvets, and promotions have nothing to do with it. This is the most dangerous of the three mistakes, because it sits in the middle of a sentence that is otherwise correct, and because causes lead to decisions. If management reads that promotions brought sales down, it may well cut them the following month, and nobody has ever checked whether it was true. To find out you’d have to look at orders with and without a discount, which aren’t in that table.

On returns, the number is right and the sentence is wrong. The rate went from 5.2% to 6.1%, so it rose by 0.9 percentage points. “Up 0.9%” means something else, namely a rate that goes from 5.2 to barely 5.25. In proportion the increase is 17%. Someone who reads “0.9%” moves on, someone who reads “17%” asks what’s going on.

Then there’s what the draft doesn’t say, which you won’t notice by rereading because there’s nothing there to read. October has 31 days and November 30. If you look at average sales per day, they go from about 14,060 to about 13,730 euros, a drop of 2.4%. It’s still a drop, but it’s less than half of that 5.5%, and the meeting goes in another direction.

After the corrections, the commentary becomes this:

> In November the online store sold 412,000 euros, 5.5% less than in October. November is a day shorter: on a daily average the drop is 2.4%. Orders rose by 4%, but they’re worth 40 euros on average instead of 44, and this explains the whole decline. The return rate went up from 5.2% to 6.1%. We’re checking whether the lower average value comes from the promotions or from the products sold.

It’s less sparkling than the draft, but every sentence can be defended if someone asks a question. And the hypothesis about promotions is still there, presented as a hypothesis.

Part of this work can be done up front, in the request. I’d write: “Use only the data in the table. If you suggest a cause, flag it as a hypothesis to be verified. Distinguish between percentages and percentage points. Take into account the number of days in the two months”. It helps a good deal, but you still need to read the text through, and Microsoft says so too in its guide to Copilot summaries in Power BI. If time is short, I’d at least check the figures and every “thanks to”, “because of” and “as a result of”: that’s where things that weren’t in the data tend to slip in.

## What I wouldn’t paste in lightly

Almost nothing I’ve described needs real data. The queries can be written from the column names and a few fake orders, and you can run the checks on negative amounts yourself in the data warehouse, without pasting anything. For the `returns` table the code is enough, once you’ve checked there are no passwords in it. The commentary does need the totals, and a monthly sales figure that isn’t out yet is already confidential, so that calls for a tool the company has approved.

Approved means someone has read the terms and knows whether the data is used to train models and how long it stays there. AWS, for example, says in its documentation that queries, data and schemas passed to Redshift’s generative SQL are not used to train foundation models. The free account opened with a personal email is another matter, and a customer list that ends up there isn’t coming back.

If the assistant is connected directly to the data warehouse, I’d give it read-only access and the same permissions as the person asking. It sounds obvious, but with one shared technical account anyone can ask in the chat for things the dashboard won’t let them see.

## If I were starting tomorrow

I’d start with documentation, on a single area and with one person reviewing. I’d keep free-form questions on the dashboard for later, even though they’ll be the first thing you’re asked for, because the people asking often have no way of noticing that an answer is wrong.

For a few weeks I’d note how long the assistant takes and how long I take to check it. For some jobs it won’t add up, and you may as well do them by hand as before. I’d also keep a list of the mistakes found, because they tend to be the same ones over and over, and a list like that also tells you what your documentation is missing. Rimini’s opening date, for instance.

## Conclusions

In all of these examples the assistant saved work. The query, the script, the column descriptions and the draft commentary were usable, with some corrections. For this kind of task I see no reason to do without it.

Those corrections, though, were always made by a person, and without that person the mistakes would have ended up in the reports and the documentation. Some mistakes you find by reading carefully, like the shipping fee counted three times or the percentage points mistaken for percentages. All it takes is knowing the trade and making time to check.

The others take someone who knows the company. That the platform had changed in June, that 3 means “rejected”, that Rimini opened in May and that there are forty shops, the assistant had no way of knowing, because nobody had told it. The people who work there knew, and often it doesn’t even occur to them that it needs saying. Some of these things can be written down where the assistant can read them, but writing them down also takes a person who knows them.

Then there’s the work that comes before and after the answer. Someone decided that the question was worth asking, that a 40% deviation was worth a look, that the sentence about promotions couldn’t go out as it was. Someone phoned Verona. With the assistant you spend less time writing code and text, and the time saved is what I’d put into this.

That’s why the idea of using these tools to do without the people who know the data worries me a little: they’re the ones who notice the mistakes. If your team is about to bring one in, decide beforehand who checks the results and who answers for them, and give them the time to do it. The assistant prepares the number, but it’s a person who takes it into the meeting, and that’s who will get the questions.

## Which assistants to start from

For the jobs in this article, these are the ones I’d look at first. Each row is in alphabetical order, and what it says comes from the vendors’ documentation.

| What for | Assistants | Why |
| --- | --- | --- |
| Analysing a file, writing a script, drafting a commentary | ChatGPT, Claude | They write and run code on the files you upload, and you can read the code |
| Writing SQL in the data warehouse | Amazon Q in Redshift, Gemini in BigQuery | They work where your tables and metadata already are |
| Documenting tables | Gemini in BigQuery | It suggests table and column descriptions, which you correct before saving |
| Letting people who don’t write SQL ask questions of the data | Cortex Analyst (Snowflake), Genie (Databricks) | They rely on definitions and sample queries checked by people who know the data |
| Working on dashboards and reports | Copilot in Power BI, Tableau Agent, Tableau Pulse | They live inside the tool your colleagues already use |

There’s no outright winner, and the choice depends a lot on where your data already is: if your data warehouse is on Snowflake, starting from Genie makes little sense. I’d be careful about expecting excellent results. In BIRD, one of the most widely used tests for AI-generated SQL, as of December 2026 the best system answers about 84% of the questions correctly, against 93% for people. And there the questions already come with some hints on how to interpret them.

To decide, I’d try two of them on the same ten questions about your own data, and keep the one that gets fewer wrong and shows more clearly how it reached the answer.

## Further reading

Official documentation for the features mentioned, consulted in December 2026.

- [Explore Your Data with Tableau Agent](https://help.tableau.com/current/online/en-us/web_author_einstein.htm) (Tableau): creating calculated fields and having them explained
- [About Tableau Pulse](https://help.tableau.com/current/online/en-us/pulse_intro.htm) (Tableau): what is calculated and what is written by AI
- [Prepare your data for AI: verified answers](https://learn.microsoft.com/en-us/power-bi/create-reports/copilot-prepare-data-ai-verified-answers) (Microsoft): how to link approved answers to the most frequent questions
- [Create a narrative visual with Copilot](https://learn.microsoft.com/en-us/power-bi/create-reports/copilot-create-narrative) (Microsoft): text summaries in Power BI and their limits
- [Interacting with Amazon Q generative SQL](https://docs.aws.amazon.com/redshift/latest/mgmt/query-editor-v2-generative-ai.html) (AWS): generative SQL in Redshift, custom context and how data is used
- [Data insights overview](https://docs.cloud.google.com/bigquery/docs/data-insights) (Google Cloud): queries and descriptions generated by Gemini in BigQuery
- [Genie Agents concepts](https://docs.databricks.com/aws/en/genie-agents/concepts) (Databricks): instructions, sample queries and verified answers
- [Cortex Analyst](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst) (Snowflake): plain-language questions on a semantic model
- [Data analysis with ChatGPT](https://help.openai.com/en/articles/8437071-data-analysis-with-chatgpt) (OpenAI): file analysis with Python code
- [Create and edit files with Claude](https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude) (Anthropic): analysing and creating files, spreadsheets included
- [BIRD](https://bird-bench.github.io/): the test on generated SQL, with the current leaderboard
