---
title: "Claude and Business Intelligence: what’s new at the end of 2026"
description: "Dashboards built from a question, certified queries, spreadsheets inside the chat, plugins for Tableau and data warehouses. What Anthropic has released for people who work with data, and what to look at before using it."
date: 2026-12-26
categories: ["ai-analytics", "bi-analytics"]
cover:
  src: "/assets/images/posts/claude-novita-business-intelligence.svg"
  alt: "A data warehouse, a dashboard and a spreadsheet connected to a conversation; out of it comes a chart with its query in view and a certification badge"
tags: ["Claude", "Anthropic", "AI", "Business Intelligence", "Tableau", "Power BI", "Excel"]
translationKey: "claude-whats-new-business-intelligence"
updated: 2026-12-26
draft: false
---

Between October and December Anthropic, the company that develops Claude, released quite a few things that matter to people who work with data. Until the summer Claude was mostly a chat you pasted a table into, or asked for a query. Now it connects to the [data warehouse](/glossary/#data-warehouse), builds dashboards that update and has a spreadsheet of its own.

In this article I try to put in order the new features that are relevant to people who work in Business Intelligence and analytics: what they do, who can use them and where I’d be careful. I’ve left out the ones for software developers. The information comes from the documentation of Anthropic and the other vendors, read at the end of December 2026. So I’m describing what the products say they do; how well they do it on your data is something only a trial can tell you.

| What’s new | What it’s for | Since | Who can use it |
| --- | --- | --- | --- |
| Claude Data | Dashboards and data stories starting from a question | 10 November | Paid plans |
| Certified queries and live sharing | Official numbers, visible even to people without access to the source | 17 December | Team and Enterprise |
| Claude Sheets | A spreadsheet inside Claude | 17 December | All plans, including the free one |
| Tableau plugin | Browsing and editing Tableau content | October | Anyone with a Tableau account and the right permissions |
| Opus 5.6 and Sonnet 5.6 | The models that answer | 21 December | Sonnet for everyone, Opus on paid plans |

The dates refer to the final release or to when the item appeared in the catalogue. On Enterprise plans some features are off until an administrator turns them on, so if you can’t see them, that may be why.

## Claude Data: from question to dashboard

This is the biggest one. It came out in beta on 8 October under the name Claude Dashboards, and a month later it became generally available as Claude Data. You connect a source, for example Redshift, BigQuery, ClickHouse, Databricks, Snowflake or a CRM like Salesforce, and write a request: “Build a dashboard of this quarter’s revenue by region”. Claude writes the queries, runs them on the source and draws the charts. From there you carry on in words, asking for a filter or a weekly view, or you edit titles and charts by hand.

Besides dashboards it can prepare written analyses, scrolling pages that take you through the numbers one step at a time, and short videos.

The part that interests me most is another one: each chart shows the query it comes from and when the data was last refreshed. If November’s revenue looks high to you, open the query and see whether it left out cancelled orders. With an answer written in a chat, that check often can’t be done. Someone does have to be able to read SQL, though, and whoever asked for the dashboard precisely because they can’t write it will need a colleague.

Two things to know before you show it around. The data doesn’t update at fixed times: it’s refreshed when someone opens the dashboard, if the interval you set has passed. For the report that has to land every Monday at eight, it doesn’t look like the right tool to me. And Anthropic itself describes it as suited to quick, exploratory questions, to be used alongside BI tools: for deeper analysis the idea is that you send the dashboard to another product, such as Hex, Omni or Sigma.

## Certified queries

Anyone who has worked in a company with more than one dashboard knows the scene: two people turn up at a meeting with two different revenue figures. A tool that creates dashboards in a few minutes can make this worse, because many more of them get made.

Here’s an example with made-up numbers. In November orders are worth 412,000 euros and returns 25,000. Someone who asks Claude for “November revenue” may get 412,000 or 387,000, depending on how the query is written. Both numbers make sense. The right one is the one the company has decided to use.

That’s what [certified queries](/glossary/#certified-content) are for. The data team opens a chart’s query, corrects it if needed, adds instructions for Claude, tests it and publishes it as certified. From then on Claude can reuse it in new dashboards, and the charts that use it carry a badge. If the metric is already defined in another tool, such as [dbt](/glossary/#dbt), Looker or Cube, you can certify a query that goes through that.

It’s a good idea, with a limit that no product can remove: someone has to have decided whether returns are subtracted. If the company has no [metric definition](/posts/how-to-define-a-metric/) that everyone agrees on, the badge certifies the opinion of whoever pressed the button. And a chart without a badge isn’t necessarily wrong, just as one with a badge can be used to answer the wrong question.

Certifying is up to the organization’s owners, who on Enterprise plans can delegate the job to others. I’d give it to whoever is responsible for the definitions, which is often not the person who manages the licences.

## Live sharing, to be used with care

Normally, people who open a shared dashboard see the data with their own permissions. If they have no access to the data warehouse, they see nothing. With live sharing, the approved queries run with the access of the person who shared, and colleagues see up-to-date numbers even without an account on the source.

It’s convenient, and it solves a problem that anyone who builds reports knows well. But Anthropic’s guide has a box of warnings that is worth reading in full. Viewers can see everything the query returns, including columns that don’t appear on the page. They can also change its parameters. And the shared queries may include tools that modify data.

Say the chart shows the average salary by department, but the query returns one row per employee and the chart works out the average. On the page you see six bars. Whoever opens it, though, has been sent everyone’s salary.

So before sharing I’d do three things: open the query and leave only the columns that are needed, do the grouping in the query rather than in the chart, and connect with a read-only user, as the guide also suggests. On Enterprise plans the feature starts switched off. On Team plans it’s on, and whoever administers them should know that.

## Tableau, Power BI and the tools you already have

Hardly anyone throws away the dashboards they have to rebuild them in a chat. What matters more is whether Claude can work with those.

With **Tableau** the way is clear. Claude’s catalogue has a [plugin](/glossary/#plugin) published by Salesforce, which owns Tableau. It lets you open views and workbooks, query published data sources, check the quality of the [metadata](/glossary/#metadata), have a dashboard critiqued, and create or edit a workbook if you have permission to publish. There’s also a separate connector, and here I’d read the list of tools before connecting it: along with the ones for browsing there are some for deleting workbooks and data sources. In Claude you can decide which tools to allow, and I’d block those straight away.

With **Power BI** there’s more work to do. Microsoft offers a server, meaning a program that acts as a bridge between an AI assistant and Power BI, which can be used to create measures, document a [semantic model](/glossary/#semantic-model) or tidy up [DAX](/glossary/#dax). The version you install on your own computer is generally available, the one hosted by Microsoft is still in preview. To connect Claude Desktop to the latter you have to register an application by hand in Microsoft Entra and have it enabled by the Power BI administrator. Microsoft also warns that this server is for people who build models, and that it shouldn’t be used to let users ask questions.

For **data warehouses**, the catalogue includes connectors for BigQuery, Snowflake, ClickHouse and Databricks Genie, among others, and there’s one for dbt. In general Claude inherits the permissions of the person who connects: what you can’t see in the source, you can’t see from there either. The exception is custom connectors with a single shared user, which reach whatever that user can reach. I wrote about how to have Claude Code work near production data in [another article](/posts/claude-code-data-engineering/).

Anthropic also publishes a plugin called simply Data. It adds commands to explore a table, write a query and build a dashboard, and it has one, `/validate`, that checks an analysis before you send it to anyone, looking for incorrect aggregations, for example. It also works without connecting anything, by pasting in results or uploading a CSV file. That’s exactly why I’d try it first.

## Spreadsheets: Claude Sheets and Excel

A lot of BI, there’s no point denying it, ends up in a spreadsheet. On this front there are two products with names that are easy to confuse.

**Claude Sheets** is a spreadsheet inside Claude, where you, your colleagues and the assistant all work. The formulas stay in the cells, so you can see how a total was calculated, and every change Claude makes is highlighted. It’s fine for a budget, a list to keep up to date, a simple forecast. It imports and exports Excel files, but it doesn’t support macros, VBA, Power Query or DAX. If your file lives on Power Query, it stays in Excel.

For that case there’s **Claude for Excel**, an add-in that works in the file you already have. It explains where a number comes from by citing the cells, looks for the source of an error, edits pivot tables. It’s on paid plans, and it doesn’t handle macros either. The documentation is frank about the limits: it advises against using it for audit-critical calculations without verification, and against opening files of doubtful origin with it, because they may contain hidden instructions that the assistant could follow. It’s a risk that people who receive a supplier’s file every month don’t usually think about.

On 16 December the PowerPoint add-in was updated too. According to Anthropic it follows company templates better and picks charts that suit the data better. If you turn a report into ten slides every month, it may be worth a try.

## The new models

On 21 December Claude Opus 5.6 and Claude Sonnet 5.6 came out. For people who do analysis, the most interesting of the stated differences is that Opus 5.6 is better at reading charts and diagrams. Sonnet 5.6 is meant for everyday work, such as preparing a report, and is also available on the free plan.

I wouldn’t give version numbers too much weight. A more capable model writes better SQL, but it still doesn’t know that in your company test orders have customer 9999, if nobody tells it. In the [examples I’ve written about](/posts/ai-business-intelligence-examples/), the mistakes that were hardest to find were nearly all of this kind.

## Where the data ends up

This is the question to ask before connecting anything, and the answer depends on the plan. For its business products, such as the Team and Enterprise plans, Anthropic says that by default it doesn’t use the content to train its models; the main exception is when someone sends feedback, for example with the thumbs up or down. On personal plans, from the free one to Pro and Max, it depends mostly on a setting the user chooses, and it’s worth going to check how it’s set.

So a colleague who connects the company CRM to their own Pro account is in a different position from someone using the company account, even though they see the same things on screen.

## Where I’d start

I wouldn’t start from the data warehouse. I’d take the Data plugin and a CSV file with no confidential information, with an analysis I’ve already done by hand and whose result I know. If the numbers match, the next step is a single area of the data warehouse, read-only, with Claude Data and three or four metrics that are already defined.

I’d have those metrics certified before inviting anyone else. Then for a month I’d check the queries behind the charts people actually use, noting how many were wrong and why. I’d also keep an eye on consumption: Claude Data counts towards the plan’s usage limits, and the queries it launches are run by your data warehouse, which you usually pay for.

## Conclusions

If I had to pick just one of these, it would be the query in view next to the chart, with the option of certifying it. Creating a dashboard has become quick with many tools. Working out whether the number is the right one is still the slow part, and here at least there’s a place to look.

What these products ask for in return is work done by people: deciding on definitions, reading queries, settling who sees what. Those who have already done that work will get a lot out of them. Everyone else would do well to start there, and it doesn’t take a subscription.

Things change quickly. Claude Data changed its name after a month, and some Enterprise settings will change on 6 January. Before deciding, check the pages below.

## Sources

Official pages used to write and check this article, consulted in December 2026.

- [Build live dashboards and animate explainers with Claude](https://claude.com/resources/articles/dashboards-and-motion) (Anthropic): the beta launch of dashboards, 8 October
- [Introducing Claude Whiteboards, Claude Sheets, and Claude Data](https://claude.com/resources/articles/sheets-whiteboards-data) (Anthropic): the 10 November announcement
- [Get started with Claude Data](https://support.claude.com/en/articles/17454700-get-started-with-claude-data) (Anthropic): sources, data refresh, certification and warnings about sharing
- [Certified queries and live sharing](https://claude.com/changelog/claude-data-certified-queries-live-sharing-ga) (Anthropic): out of beta, 17 December
- [Get started with Claude Sheets](https://support.claude.com/en/articles/18324300-get-started-with-claude-sheets) (Anthropic): features and limits
- [Use Claude for Excel](https://claude.com/docs/office-agents/excel) (Anthropic): what it does, what it doesn’t support, the risks of external files
- [Advancing Claude for Microsoft 365](https://claude.com/resources/articles/claude-for-microsoft-365-enterprise) (Anthropic): the 16 December updates
- [Data plugin](https://claude.com/marketplace/plugins/data) and [Tableau plugin](https://claude.com/marketplace/plugins/tableau) (Claude catalogue)
- [Tableau connector](https://claude.com/marketplace/plugins/tableau-connector) (Claude catalogue): the list of tools, including the ones that delete
- [Use connectors to extend Claude’s capabilities](https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities) (Anthropic): how permissions work
- [Power BI MCP servers overview](https://learn.microsoft.com/en-us/power-bi/developer/mcp/mcp-servers-overview) and [connecting external clients](https://learn.microsoft.com/en-us/power-bi/developer/mcp/remote-mcp-server-external-clients) (Microsoft)
- [Claude Opus 5.6 and Claude Sonnet 5.6](https://claude.com/changelog/claude-opus-5-6-and-sonnet-5-6) (Anthropic): the 21 December models
- Use of data for training: [business products](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training) and [personal plans](https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training) (Anthropic)
