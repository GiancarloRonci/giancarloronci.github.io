---
title: "Kimball vs Data Vault: the difference explained with a single example"
description: "A customer who moves city, two systems that disagree, and the same query written twice. How things change between Kimball’s dimensional modeling and Data Vault, and when it pays to use them together."
date: 2026-12-20
categories: ["data-modeling", "data-architecture"]
cover:
  src: "/assets/images/posts/kimball-data-vault-differenze.svg"
  alt: "On the left a network of connected circles, diamonds and small cards, the Data Vault; an arrow leads to a star schema on the right, with a central table and four dimensions around it"
tags: ["Data Modeling", "Kimball", "Data Vault", "Star Schema", "Data Warehouse"]
translationKey: "kimball-vs-data-vault"
updated: 2026-12-20
draft: false
---

Take a customer, Rossi, who lives in Milan. On 5 March they place an order for 100 euros, on the 10th they move to Turin, and on the 20th they place another one for 200. The CRM records the new address straight away, while the e-commerce platform still has them in Milan.

Sooner or later, this story raises three questions in the company:

1. **How much did we sell in Milan in March?** This comes from the people who read the reports.
2. **Does Rossi live in Milan or in Turin, given that the two systems disagree?** This one lands on whoever has to integrate the data.
3. **What were the systems showing at the time?** An auditor asks this, possibly two years later.

Kimball’s dimensional model was designed to make the first one easy. Data Vault mostly deals with the second and the third: it keeps what each system said and when it said it, and leaves the job of making data pleasant to read to something else.

I will use this case for the whole article, because the difference is much easier to grasp by looking at the same rows in both models than by comparing definitions.

## The same customer in a star schema

Dimensional modeling has facts, the events you measure (orders, payments, shipments), and dimensions, which give them context: the customer, the product, the store, the date. The fact table sits in the middle with the dimensions around it, hence the name star schema.

Before drawing anything you have to settle the [grain](/glossary/#grain), that is, what one row of the fact table stands for. Here we keep one row per order. If we needed to analyse products we would have to go down to the order line, and that would be a different model. Grain is also one of the things you need to pin down when you [define a metric](/posts/how-to-define-a-metric/).

After the move, the customer dimension looks like this:

| customer_sk | customer_code | name | city | valid_from | valid_to |
| --- | --- | --- | --- | --- | --- |
| 1 | C042 | Rossi | Milan | 2025-01-01 | 2026-03-10 |
| 2 | C042 | Rossi | Turin | 2026-03-10 | 9999-12-31 |

And these are the facts:

| order_date | customer_sk | amount |
| --- | --- | --- |
| 2026-03-05 | 1 | 100 |
| 2026-03-20 | 2 | 200 |

When Rossi changes city, the load closes the Milan row and opens a new one with a different surrogate key. In Kimball’s terms this is a type 2 slowly changing dimension. The 5 March order stays attached to row 1, the one from the 20th goes to row 2, and whoever writes the query does not need to know any of this:

```sql
SELECT d.city, SUM(f.amount) AS sales
FROM fact_orders f
JOIN dim_customer d ON d.customer_sk = f.customer_sk
GROUP BY d.city;
-- Milan 100, Turin 200
```

One join is enough. The laborious part happened in the [ETL](/glossary/#etl), which had to detect the change, manage the dates and give each order the right key.

The other concept worth knowing is the conformed dimension. If sales and returns use the same customer dimension and the same product dimension, their numbers can sit side by side in a report. In Kimball’s approach, integration across the company happens almost entirely here, which is why agreeing on conformed dimensions usually takes more meetings than SQL.

## The same customer in a Data Vault

Dan Linstedt, who created Data Vault, separates what rarely changes in a company from what changes often. Rossi’s customer code will still be C042 years from now; their address, phone number and consents will not be the same.

So business keys go into hubs, which contain practically nothing else. Relationships between keys, such as “this order belongs to this customer”, go into links. Everything else, meaning the attributes and their history, goes into satellites, and you generally create at least one for each source system.

For Rossi, the hub, `hub_customer`, has a single row, which the move does not touch:

| customer_hk | customer_code | load_date | source |
| --- | --- | --- | --- |
| 783… | C042 | 2025-01-01 | CRM |

The satellite fed by the CRM, `sat_customer_crm`, has two:

| customer_hk | load_date | name | city |
| --- | --- | --- | --- |
| 783… | 2025-01-01 | Rossi | Milan |
| 783… | 2026-03-10 | Rossi | Turin |

The e-commerce one, `sat_customer_ecommerce`, where nobody has updated the profile, still has one:

| customer_hk | load_date | name | city |
| --- | --- | --- | --- |
| 783… | 2025-02-14 | M. Rossi | Milan |

The orders are still missing. They have a hub too, `hub_order`, with just the order number:

| order_hk | order_number | load_date | source |
| --- | --- | --- | --- |
| 654… | O-1001 | 2026-03-05 | E-commerce |
| 7a6… | O-1002 | 2026-03-20 | E-commerce |

Who placed which order is recorded in the link, `link_order_customer`, which relates the keys of the two hubs:

| order_customer_hk | order_hk | customer_hk | load_date | source |
| --- | --- | --- | --- | --- |
| 8be… | 654… | 783… | 2026-03-05 | E-commerce |
| 89f… | 7a6… | 783… | 2026-03-20 | E-commerce |

Date and amount are in the order satellite, `sat_order`:

| order_hk | load_date | order_date | amount |
| --- | --- | --- | --- |
| 654… | 2026-03-05 | 2026-03-05 | 100 |
| 7a6… | 2026-03-20 | 2026-03-20 | 200 |

To read it all, you follow the keys: `783…` is Rossi, it appears in the link next to two orders, and the satellite for those orders holds the 100 and the 200 euros. The star schema got by with two tables, here we are at six. Note also that the link points to the customer and nothing more: unlike the fact table above, nothing here says which city Rossi was living in when they placed the order.

What tends to throw people coming from Kimball is that the model holds two different cities for the same customer and does not complain. That is intentional. The raw vault records what each source sent and when it arrived; working out who is right is left to a later layer, the business vault, or to the data marts themselves.

## Where that 783… comes from

In the tables above Rossi is identified by `783…`, which is not a number somebody assigned. It is the result of a calculation on their customer code:

```sql
SELECT MD5('C042');
-- 7833727b1c913e4a56ea225540682c46
```

A hash function such as MD5 takes any text and returns a string of fixed length. The same text always gives the same result, on any machine and at any time. In Data Vault 2.0 the `_hk` keys (short for hash key) are produced this way: you take the business key, meaning the code the company uses to recognise that customer, and pass it to the function. For links you join the keys involved: `8be…` is the hash of `O-1001||C042`.

To see what this is for, it helps to go back to the star schema, where Rossi had keys 1 and 2. The [data warehouse](/glossary/#data-warehouse) hands out those numbers in order of arrival, and you cannot work them out from code C042. So the job that loads the orders has to wait until the customer dimension is ready, and then look up the right number in it. With a hash there is nothing to look up. The CRM job, the e-commerce job and the orders job all read C042, each works out `783…` on its own, and they write to their respective tables, even at the same moment. When the time comes to join, the keys match.

With many sources, being able to load everything in parallel makes a real difference to the nightly window. And since tables are insert-only, a job that fails halfway is also easier to rerun.

You do have to be careful about how the code arrives, though. To the function, `C042`, `c042` and `C042` with a trailing space are three different texts, and they produce three hashes that look nothing like each other. Rossi would become three customers. That is why, before the calculation, you trim the spaces and convert everything to upper case, with the same rule in every load. In theory two different codes could also give the same hash; at data warehouse volumes this is extremely unlikely, and anyone who wants extra reassurance uses a function with a longer result, such as SHA-256.

## Asking the first question again

To get sales by city out of the Data Vault, you have to rebuild the validity periods and put the pieces back together:

```sql
WITH customer_history AS (
  SELECT
    customer_hk,
    city,
    load_date AS valid_from,
    COALESCE(
      LEAD(load_date) OVER (PARTITION BY customer_hk ORDER BY load_date),
      DATE '9999-12-31'
    ) AS valid_to
  FROM sat_customer_crm
)
SELECT c.city, SUM(o.amount) AS sales
FROM link_order_customer l
JOIN sat_order o ON o.order_hk = l.order_hk
JOIN customer_history c
  ON c.customer_hk = l.customer_hk
 AND o.order_date >= c.valid_from
 AND o.order_date < c.valid_to
GROUP BY c.city;
-- Milan 100, Turin 200
```

Same result, with a good deal more work. And I have cheated a little: the query assumes each order has only one version, takes the CRM’s word for it, and treats the load date as if it were the date of the move. If Rossi reported the new address three weeks late the two dates will not match, and you need the effective date instead, provided the source sends one.

You should never ask an analyst to write a query like this. Hubs, links and satellites are for the data team, and plugging a BI tool straight into them is an idea people regret quickly.

## Then a new source arrives

So far Kimball seems to be winning easily. But suppose that on 1 April the company launches a loyalty programme, run by a new piece of software with its own customer records. For Rossi it sends this row:

| customer_code | tier | points | city |
| --- | --- | --- | --- |
| C042 | Gold | 320 | Moncalieri |

The city is there because, to sign up, Rossi filled in a form with their address, which is used to post the card and the rewards. The loyalty software does not read the CRM: it asks the customer for the details and keeps its own copy, as almost every system with customer records does. Rossi wrote Moncalieri, a town just outside Turin. Maybe they live there and told the CRM Turin to keep things simple, maybe they gave an address where it is easier to receive parcels. The data does not say.

Marketing wants to see sales by loyalty tier, so this data has to get into the data warehouse. And now Rossi has three cities: Turin for the CRM, Milan for the e-commerce platform, Moncalieri for the loyalty programme.

### In the star schema you change an existing table

Tier and points describe the customer, so they belong in `dim_customer`. Before writing a line of code, though, two decisions have to be made. The first is which city to keep, since there is only one column. The second is what to do when the points change: if you keep their history, the dimension gets a new row for Rossi with every purchase; if you do not, the old value is lost.

Say the company chooses to trust the CRM for the city and to keep only the latest tier and points. This is the result:

| customer_sk | customer_code | name | city | tier | points | valid_from | valid_to |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | C042 | Rossi | Milan | Gold | 320 | 2025-01-01 | 2026-03-10 |
| 2 | C042 | Rossi | Turin | Gold | 320 | 2026-03-10 | 9999-12-31 |

It is a convenient table, but Moncalieri is gone. If a year from now it turned out that the loyalty programme had the right address, the data warehouse would not know.

Then there is the organisational side. Everyone uses `dim_customer`, so its load has to be changed, and someone has to check that the reports on sales, returns and support still give the same numbers as before. With three or four sources this is routine. With thirty, and several teams involved, everyone needs to work on the same table and the same load, and changes queue up one behind the other.

### In the Data Vault you add a new table

You create a satellite, `sat_customer_loyalty`, attached to the customer hub that is already there:

| customer_hk | load_date | tier | points | city |
| --- | --- | --- | --- | --- |
| 783… | 2026-04-01 | Gold | 320 | Moncalieri |

The key is still `783…`, because the loyalty programme uses code C042 and the hash comes out the same. `hub_customer`, `sat_customer_crm` and `sat_customer_ecommerce` are not touched, and neither are their loads. There is nothing to recheck, because nothing that already worked has changed.

Someone still has to decide which city to show in the reports, and the data mart will need updating before marketing can see the loyalty tier. But the data gets loaded from day one, Moncalieri included, and the decision can be taken without rushing, or changed later.

### The condition people rarely mention

All of this works because the loyalty programme knows code C042. Often it does not. If customers sign up with their email, the row that arrives is a different one:

| email | tier | points | city |
| --- | --- | --- | --- |
| m.rossi@example.com | Gold | 320 | Moncalieri |

The hash of the email, converted to upper case as per the rule, is `442…`, which has nothing to do with `783…`. As far as the data warehouse is concerned, these are two different people. You can create a hub for programme members and attach the satellite there, but until someone says that this member is Rossi, sales by loyalty tier cannot be calculated.

So someone has to build the mapping between emails and customer codes, and there is no shortage of awkward cases: people with two addresses, people using their spouse’s, people whose address was mistyped at the till. Once found, the match is recorded in a link between the two hubs:

| customer_hk | member_hk | load_date | source |
| --- | --- | --- | --- |
| 783… | 442… | 2026-04-01 | Email matching |

Data Vault gives you a tidy place to put it, with its date and origin. Finding it takes the same work it would take with Kimball.

## What if the CRM was wrong?

In April it turns out that Rossi had moved on 1 March, not on the 10th. The order from the 5th should therefore have gone to Turin, and March sales become zero in Milan and 300 in Turin.

In the star schema you fix the dates on the two dimension rows and repoint the 5 March order to key 2. From then on the March report shows different numbers from the ones already presented, and if someone asks why, the model alone cannot tell them.

In the CRM satellite, on the other hand, one more row arrives, loaded in April, with the correct date of the move. Rebuilding the data mart puts the numbers right, but the situation as it was known on 31 March can still be worked out (the third question, the auditor’s), because the old rows have not been touched.

How much this matters depends on the industry. For many companies the right number is enough, and nobody will ever ask for the previous one. A bank or an insurer, which may already have reported that number to an authority, sees it differently.

## When a relationship changes

One last case, less common. The company introduces shared orders, paid for by two people.

The fact table has a single `customer_sk` column, so we are back to discussing grain: either you move to one row per share, or you put a bridge table between orders and customers and take care not to count the same amount twice. In the Data Vault the link already accepts several customers per order and the structure does not change; if you need each person’s share, it goes into a satellite on the link.

The risk of counting 400 euros instead of 200 is still there, though. It shows up later, when the data mart is built, and someone still has to choose how to split the amount. This is true of Data Vault in general: many decisions get pushed downstream, and people who adopt it hoping to avoid them end up disappointed.

## A quick comparison

| | Kimball | Data Vault |
| --- | --- | --- |
| Designed for | Reading and analysing | Integrating and keeping history |
| Tables | Facts and dimensions | Hubs, links and satellites |
| Starts from | A business process and its grain | Business keys and their relationships |
| Business rules | Applied early, in the load | Applied late, downstream of the raw vault |
| Sources that disagree | Resolved before loading | Both versions are kept |
| History | Chosen attribute by attribute (type 1, type 2…) | Kept for everything that is loaded |
| New source | Existing dimensions are changed | Satellites, hubs or links are added |
| Relationship that changes | May require a new grain or a bridge table | The link already allows several values |
| Number of tables | Limited | High |
| Queries | Simple, few joins | Complex, many joins |
| Who uses it | Analysts, BI tools | The data team |

The row I would look at most closely is the one on business rules. In a star schema, the rules have already been applied by the time the data reaches the dimension. If they change and you have to recalculate the past, you need the original data, which someone must have kept somewhere else. In a Data Vault the original data is part of the model.

## In practice they are often used together

Kimball and Data Vault are presented as alternatives, but in many large data warehouses they live side by side. Source data goes into the raw vault. Shared rules, such as which city prevails or what counts as an [active customer](/posts/ai-active-customer/), are applied in the business vault. That layer feeds star schema data marts, which are the only part users ever see.

The translation is fairly straightforward: a hub with its satellites becomes a dimension, and a link with its satellites often becomes a fact table. The long query above ends up in the data mart load, where a data engineer writes it once, and analysts carry on using the short one.

Of course there is an extra layer to develop, schedule and monitor, and the number of tables grows a lot. I would not attempt it without a code generator, or at least some templates: hubs, links and satellites always follow the same pattern, and writing a few dozen by hand is tedious and full of chances to slip up.

## Where it goes wrong

With Kimball, trouble almost always starts with the grain and the dimensions. If order lines and order totals share the same fact table, sooner or later someone will sum the lot and get double. If each department builds its own customer dimension, the individual data marts work perfectly well until the day you try to compare sales with support.

In a Data Vault the most treacherous mistake is the choice of keys. Using an ERP’s sequential ID as the business key works until that ERP is replaced. Creating a hub for every source table is a similar story: you end up with a copy of the source systems, far more tables than before and no integration.

You also have to resist the temptation to slip filters into the raw vault. Dropping test orders looks harmless, but from then on it is no longer true that everything the source sent is in there. And there is one problem that has nothing to do with modeling: if you spend six months loading hubs and satellites without publishing a single data mart, whoever is paying for the project will start to wonder what they are buying.

## Which one I would choose

With a few reasonably stable sources, a small team and reporting as the main goal, I would go for Kimball without agonising over it. I would only add a historical copy of the raw data exactly as it arrives, with date and source. Storage is cheap, and that copy lets you recalculate the past, or change direction later on.

Data Vault starts to make sense when sources are many and keep changing, when several teams work on the same data warehouse, or when there is a traceability requirement. Adopting it with three sources and two people because “one day we will grow” looks to me like a certain cost in exchange for a hypothetical benefit.

If you already have a dimensional data warehouse that is struggling, you do not necessarily have to start again. You can begin with a single domain, often the customer because it has the most sources in disagreement, and build the vault behind the existing dimension. Reports keep reading the same tables with the same names. For a few weeks you keep both loads running and compare the results, accepting that some of the differences will come from mistakes in the old ETL that nobody had noticed. At that point you have a concrete case for deciding whether to extend the model to other domains or stop there.

And if I had to work out quickly where a company stands, I would start from the customer table: how many systems feed it, where it is written which one prevails when they disagree, and whether last year could be recalculated with a different rule. When the answer to the second question is “ask Marco, he knows”, the data model is a problem for later.

## Further reading

- [Dimensional Modeling Techniques](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/) (Kimball Group): the official list of techniques, from grain to conformed dimensions
- [Type 2: Add New Row](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-2/) (Kimball Group): how history is kept in a dimension
- [What is a Data Vault?](https://www.databricks.com/blog/what-is-data-vault) (Databricks): hubs, links and satellites, and where they sit in a lakehouse architecture
- [Data Vault 2.0 with dbt Cloud](https://docs.getdbt.com/blog/data-vault-with-dbt-cloud) (dbt Labs): when Data Vault pays off, when it does not, and how to automate it
