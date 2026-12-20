---
title: "Kimball vs Data Vault: the difference explained with a single example"
description: "One organizes data for the people who read it, the other for the people who have to integrate and keep it. The difference between dimensional modeling and Data Vault on the same case: a customer who moves city, two source systems, one query. And when to use them together."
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

A customer, Rossi, lives in Milan. On 5 March they place an order for 100 euros. On 10 March they move to Turin. On 20 March they place a second order, for 200 euros.

How much did we sell in Milan in March? And if the CRM says Rossi lives in Turin, but the e-commerce platform still says Milan, which one do we believe? And two years from now, will we be able to reconstruct what each system was saying?

The first question belongs to the people who read data. The other two belong to the people who have to integrate and keep it. This is where Kimball and Data Vault start from: **Kimball’s dimensional model is designed to answer the first question well, Data Vault to answer the other two**. Almost every technical difference follows from this one.

## Kimball: the model for readers

Dimensional modeling, made popular by Ralph Kimball, splits data into two types of tables.

- **Facts.** Measurable events: a sale, a payment, a shipment. They hold the numbers and the keys to the dimensions.
- **Dimensions.** The context used to read the numbers: who, what, where, when. Customer, product, store, date.

One fact table in the middle, dimensions around it: that is the **star schema**. The first decision to make is the **grain**, meaning what one fact row represents: the same field you need to [define a metric](/posts/how-to-define-a-metric/). “One row per order” and “one row per product within the order” are two different models.

Here is Rossi’s case. The customer dimension:

| customer_sk | customer_code | name | city | valid_from | valid_to |
| --- | --- | --- | --- | --- | --- |
| 1 | C042 | Rossi | Milan | 2025-01-01 | 2026-03-10 |
| 2 | C042 | Rossi | Turin | 2026-03-10 | 9999-12-31 |

And the fact table, with one row per order:

| order_date | customer_sk | amount |
| --- | --- | --- |
| 2026-03-05 | 1 | 100 |
| 2026-03-20 | 2 | 200 |

When Rossi moves, the old row is closed and a new one is added, with a new key. This is a type 2 *slowly changing dimension*. Each order points to the version of the customer that was valid at that moment, and the opening question gets a simple answer:

```sql
SELECT d.city, SUM(f.amount) AS sales
FROM fact_orders f
JOIN dim_customer d ON d.customer_sk = f.customer_sk
GROUP BY d.city;
-- Milan 100, Turin 200
```

One join, readable names, no time logic to remember. The load has already done the hard work.

When several fact tables share the same dimensions, those are called **conformed dimensions**. This is how Kimball integrates the company: sales and returns can be compared because they use the same customer and the same product.

## Data Vault: the model for integrators

Data Vault, created by Dan Linstedt, starts from a different observation: in a company some things are stable and others change all the time. A customer’s code lasts for years, their address does not. So it separates them into three types of tables.

- **Hubs.** The business keys: the customer code, the order number. Only the key, no attributes.
- **Links.** The relationships between hubs: this order belongs to this customer.
- **Satellites.** The descriptive attributes and their history, attached to a hub or a link. There is usually at least one per source system.

The same Rossi case becomes this. The hub holds a single row, which will never change:

| customer_hk | customer_code | load_date | source |
| --- | --- | --- | --- |
| a1f… | C042 | 2025-01-01 | CRM |

The CRM satellite records the move:

| customer_hk | load_date | name | city |
| --- | --- | --- | --- |
| a1f… | 2025-01-01 | Rossi | Milan |
| a1f… | 2026-03-10 | Rossi | Turin |

The e-commerce satellite knows nothing about it yet:

| customer_hk | load_date | name | city |
| --- | --- | --- | --- |
| a1f… | 2025-02-14 | M. Rossi | Milan |

On top of these come the order hub, the link between order and customer, and the satellite with the order’s date and amount.

Three things to notice.

- **The systems disagree, and the model says so.** Nobody has decided who is right yet. The *raw vault* records what each source said and when it arrived. The decision is made later, in a separate layer, the *business vault*, or in the data marts.
- **You add, you do not update.** A new version is a new row. The history of what was loaded can always be reconstructed.
- **Keys are hashes.** In Data Vault 2.0, `customer_hk` is computed from the customer code. A satellite load does not have to wait for the hub to hand out a key, so hubs, links and satellites can be loaded in parallel.

## The same question, on Data Vault

How much did we sell by city? All the data is there, but it has to be put back together:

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

The result is the same, the effort is not. And this query is already simplified: it assumes a single version of each order, it trusts the CRM, and it uses the load date as if it were the date of the move. In real life the two dates may differ, and then you need the effective date provided by the source.

This is not a flaw in Data Vault: it is not meant to be queried by people who build reports. Giving an analyst, or a BI tool, direct access to hubs, links and satellites is the fastest way to make them hate it.

## What happens when a new source arrives

Here the roles are reversed. The company buys a loyalty programme, which brings new customer data: tier, points, city.

**With Kimball** you change the customer dimension. You add columns, change the load, and decide right away which city wins and how to treat history. Then you check that everything using that dimension still works. With three sources this is ordinary work. With thirty, the customer dimension becomes the place where everyone waits for everyone else.

**With Data Vault** you add a satellite, `sat_customer_loyalty`. Existing tables and their loads are not touched.

There is a condition that is often forgotten, though: the loyalty programme must use the same customer code. If it identifies customers by email, someone has to establish which email matches which code. Data Vault gives you a tidy place to record that match, but it does not find it for you.

## What happens when someone corrects the past

This is the case people mention least, and the one that causes the most trouble. In April the CRM corrects a mistake: Rossi moved on 1 March, not on 10 March. So the 5 March order should have been attributed to Turin. March sales are no longer 100 in Milan and 200 in Turin: they are zero in Milan and 300 in Turin.

**With Kimball** the correction touches two places. In the dimension, the validity dates of Rossi’s two rows have to move, and in the fact table the 5 March order has to point to the Turin row. It can be done, but after the update the March report shows different numbers from the ones presented in the meeting, and the model keeps no trace of why.

**With Data Vault** the correction is one more row in the satellite, with an April load date and the new move date provided by the CRM. The data mart is rebuilt and shows the right numbers. But the previous version is still there, and you can answer two different questions: “what are the correct sales for March?” and “what did we know on 31 March, when we closed the report?”.

For many companies the second question is a curiosity. For a bank, an insurer or anyone who has to justify a number already reported, it is a requirement.

## What happens when a relationship changes

So far each order belongs to a single customer. Then the company introduces shared orders: two people split the bill.

**With Kimball** the question goes back to the grain. One row per order is no longer enough, because the `customer_sk` column can only hold one customer. You can move to one row per share of the order, or put a bridge table between orders and customers. Either way, you have to prevent a 200 euro order with two customers from adding up to 400 in sales.

**With Data Vault** the structure holds as it is. A link already allows several customers for the same order: new rows arrive, not new tables. If you need each person’s share, you add a satellite to the link.

The double counting problem has not gone away, though. It has moved to the data mart, where someone still has to decide how to split the 200 euros. It is a general rule: Data Vault postpones decisions, it does not remove them.

## The differences in one table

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

The most important row is the one on business rules. In Kimball the customer dimension already contains the decisions: which source wins, what gets historized. If a rule changes, you may need to reload the past, which is only possible if the original data was kept somewhere else. In Data Vault the raw data is in the model: you change the rule and rebuild what sits downstream.

## Three common misunderstandings

**“Data Vault is more modern, so it replaces Kimball.”** No. They solve different problems, and a Data Vault still needs a readable layer in front of it. That layer is usually a star schema.

**“Kimball does not handle history.”** It does, with type 2 dimensions. The difference is that you have to choose it in advance: if an attribute is type 1, the old value is overwritten and is no longer in the dimension.

**“With Data Vault you do not need to think about the model.”** You need to think about it in a different place: what the business keys are, and which ones are truly shared between systems. If you build one hub per source table, you get a copy of the source systems with three times the tables and no integration.

## The most expensive mistakes

Knowing the theory is not enough to avoid them, because none of these makes any noise at the beginning.

**In a Kimball model:**

- **Mixing different grains in the same fact table.** Order lines and order totals together produce wrong sums, and whoever writes the query has no way of noticing.
- **Building one customer dimension per department.** Each data mart works on its own, but sales and support can no longer be compared. Without conformed dimensions, you have many reports and no data warehouse.

**In a Data Vault:**

- **Choosing a technical identifier as the business key.** A sequential number generated by an application only means something inside that application. The first time the ERP is replaced, the hub loses its meaning.
- **Applying business rules in the raw vault.** One “temporary” filter that drops test orders is enough to make it impossible to reconstruct what the source had sent.
- **Stopping before the data marts.** Months go by loading hubs and satellites, and the business has not seen a number yet. It is a sure way to lose the project’s sponsor.

## Usually, together

In large data warehouses the question is not which of the two, but where to put each one. A common architecture looks like this:

1. **Raw vault.** Source data, integrated on business keys, with no interpretation.
2. **Business vault.** The shared rules: which city wins, what an [active customer](/posts/ai-active-customer/) is.
3. **Dimensional data marts.** Kimball star schemas, for reports, dashboards and analysis.

Moving from one to the other is fairly natural. Hubs with their satellites become dimensions, links with their satellites often become facts. The complicated query above is written once, in the data mart load, and no analyst ever sees it.

The price is one more layer to build, load and monitor. Pay it only if you need it.

## Which one to choose

**Kimball is enough** if sources are few and stable, the team is small, the main goal is reporting and you need to deliver value quickly. That is the situation of many companies. It is still worth keeping a historical copy of the raw data: it costs little and leaves you free to change your mind.

**Data Vault makes sense** if sources are many and change often, if several teams work in parallel on the same data warehouse, or if you have to show an auditor what was known and when. It also requires automation: hubs, links and satellites follow repetitive patterns, and writing dozens of them by hand is a mistake.

**Be careful** if the reason is “one day we will grow”. A Data Vault built for three sources and two people is complexity paid in advance for a problem that may never come.

## Moving from one to the other without starting over

If you already have a dimensional data warehouse that is starting to struggle, you do not have to throw it away. You can add Data Vault behind it, one piece at a time.

1. **Keep the raw data from day one.** Before deciding anything, store every load exactly as it arrives, with its date and source. What you do not keep today cannot be recovered later.
2. **Pick a single domain.** The one with the most sources and the most arguments, usually the customer. Not the whole data warehouse.
3. **Leave the star schemas unchanged.** Nothing should change for the people using the reports: same names, same columns. Only the place the dimension is fed from changes.
4. **Run the two loads in parallel.** Compare the results for a few weeks, and explain every difference. Often the mistake was in the old load.
5. **Decide whether to continue.** If the first domain has not made it easier to add a source or reconstruct history, extending the model to the others will not change the outcome.

It is also the best way to learn: one real domain teaches more than a complete architecture diagram.

## An exercise to get started

Take your customer table, or the most important one you have, and answer three questions.

1. How many systems feed it, and how many more will be added over the next two years?
2. When two systems disagree, where is it written which one wins?
3. If that rule changed tomorrow, could you recalculate last year?

If the systems are few and you can answer the other two questions, a good dimensional model is enough. If the systems are many and the third answer is no, the problem is not in the reports: it is in the layer behind them. And that is where Data Vault starts to earn its cost.

## Further reading

- [Dimensional Modeling Techniques](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/) (Kimball Group): the official list of techniques, from grain to conformed dimensions
- [Type 2: Add New Row](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-2/) (Kimball Group): how history is kept in a dimension
- [What is a Data Vault?](https://www.databricks.com/blog/what-is-data-vault) (Databricks): hubs, links and satellites, and where they sit in a lakehouse architecture
- [Data Vault 2.0 with dbt Cloud](https://docs.getdbt.com/blog/data-vault-with-dbt-cloud) (dbt Labs): when Data Vault pays off, when it does not, and how to automate it
