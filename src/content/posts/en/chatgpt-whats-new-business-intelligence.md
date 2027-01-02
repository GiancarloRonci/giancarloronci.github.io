---
title: "ChatGPT and Business Intelligence: what’s new at the end of 2026"
description: "An agent that queries the data warehouse and builds dashboards, two ways to connect to Power BI, ChatGPT inside Excel, the end of custom GPTs. What’s new in ChatGPT for people who work with data, from OpenAI’s own features to other companies’ plugins, and what to check."
date: 2026-12-28
categories: ["ai-analytics", "bi-analytics"]
cover:
  src: "/assets/images/posts/chatgpt-novita-business-intelligence.svg"
  alt: "A question passes through three layers of context, definitions, tables and documents, and becomes a dashboard; from there three copies go out to as many people, and one has a padlock"
tags: ["ChatGPT", "OpenAI", "AI", "Business Intelligence", "Power BI", "Tableau", "Excel"]
translationKey: "chatgpt-whats-new-business-intelligence"
updated: 2026-12-29
draft: false
---

For a long time, analysing data with ChatGPT meant exporting a file, uploading it and asking questions. You still can, and for a quick analysis it works very well. Over the course of 2026, though, OpenAI has added a lot: an agent that goes and gets the data from the [data warehouse](/glossary/#data-warehouse), dashboards you can publish, connections to Power BI and Tableau, a version that works inside Excel.

In this article I line up the new features that concern Business Intelligence and analytics, with what you need to know to decide whether to try them. It follows the one on [what’s new in Claude](/posts/claude-whats-new-business-intelligence/), and the method is the same: I used the documentation of OpenAI and Microsoft as read at the end of December, so I’m reporting what the products say they do. Whether they do it well on your data has to be tested.

| What’s new | Who makes it | What it’s for | Since | Who can use it |
| --- | --- | --- | --- | --- |
| Data agent (Data plugin) | OpenAI | Answering questions about company data and building dashboards | 10 September | Anyone with ChatGPT Work, which the Free and Go plans don’t include |
| ChatGPT Sites | OpenAI | Publishing dashboards and reports as web pages | 9 July, in beta | Plus, Pro, Business, Enterprise |
| Microsoft Fabric IQ plugin | Microsoft | Asking questions about Power BI models and reports | In preview | All plans, with a Microsoft work account |
| Microsoft Power BI plugin | OpenAI | Building reports and editing charts by using Power BI in the browser | Date not stated | Depends on the plan and workspace settings; desktop application only |
| Tableau plugin | Salesforce | Querying Tableau data sources and creating or editing workbooks | Date not stated | Depends on the plan and workspace settings, with a Tableau account |
| ChatGPT for Excel and Google Sheets | OpenAI | Creating and correcting spreadsheets | 5 May | All plans, with limits on Free and Go |
| GPT-6.3 Astra | OpenAI | The most recent model for analysis and long jobs | 11 December | Paid plans, in stages |

A warning about names, which change often. ChatGPT Work is the mode for long jobs, launched in July in a separate tab. Since 14 December it has been merging into the normal chat, so depending on your account you may still see it on its own, or not.

## The Data agent

This is the main one. OpenAI calls it the Data agent, but in the [plugin](/glossary/#plugin) directory it’s listed as Data. It connects to Redshift, BigQuery, ClickHouse, Databricks, MongoDB or Snowflake, can also read documents from Google Drive and SharePoint, and answers requests such as “Compare revenue this quarter with last quarter and explain the largest changes”.

Compared with simply generating a query, here the agent does more steps on its own. It looks for the data, queries it, tries to work out what a change depends on and then, if you ask, turns the result into an interactive dashboard. You can keep asking: another comparison, a different chart, the company colours.

Queries run with the permissions of the connected account, including restrictions on tables, rows and columns. Someone who can’t see margins in the data warehouse shouldn’t see them from here either. An administrator decides which sources to make available, and Snowflake and Databricks may need some initial configuration. If the plugin is installed but can’t find the data, that’s usually what’s missing.

The guide advises checking the source, time period, filters and metric definition before relying on a result. That looks like the right list to me. I’d add that you should ask for them explicitly in the question, with something like “show me the data and definitions you used”, which is also one of the examples OpenAI suggests. Otherwise you get a well-written explanation and have to remember to ask where it comes from.

## Context matters more than the model

The most useful page I read isn’t about a product for sale. In January OpenAI described the agent its data team built for internal use, on a platform with 70,000 datasets and more than 3,500 users. Among the typical mistakes it lists many-to-many joins, filters applied in the wrong place and unhandled nulls, and says they can invalidate a result without anyone noticing. It’s the same problem as the [shipping fees counted three times](/posts/ai-business-intelligence-examples/) I wrote about a few days ago.

Their conclusion is that knowing the names and types of the columns isn’t enough. They also gave their internal agent the queries used in the past, descriptions written by people who know the tables, the code that generates them, company documents and a memory of the corrections it has received. On top of that they keep testing it with questions they already know the answer to. If they need that, and they build the model, so do we.

In the Data agent this work is done in two ways. If you already have a [semantic layer](/glossary/#semantic-layer), meaning a place where metrics are defined once and for all, it can read it: OpenAI mentions [dbt](/glossary/#dbt), Databricks Genie, Snowflake Horizon and existing dashboards. If you don’t, you can create a *context [skill](/glossary/#skill)*, a set of instructions the agent calls on when they’re needed, with the main definitions and the team’s rules. You prepare it through a guided flow and then share it with colleagues.

Take any rule, made up for the occasion: an active customer is one who has bought in the last twelve months, employees excluded. If it’s in the skill, whoever asks for active customers gets that number. If it isn’t, the agent has to pick a definition, and two colleagues who word the question slightly differently may get two answers. I’ve already written about how many things [“active customer”](/posts/ai-active-customer/) can mean, and AI hasn’t made the matter any simpler.

## Publishing a dashboard

To show a dashboard to colleagues you go through ChatGPT Sites, the feature that turns a piece of work into a web page with its own address. Pages start out private and you choose who to share them with.

There’s a detail in the guide that deserves attention: when you publish an analysis made with the Data plugin, the data it used is copied into the page. From then on the data warehouse permissions no longer come into it, and all that counts is who can open the page. A manager who publishes the sales of every shop, and shares the link with an area manager who only sees their own shops in the data warehouse, has just given them the others too.

There’s another way, available on company accounts. A private page can use the connected apps of whoever visits it, and each person sees what their own access allows. For confidential data I’d prefer this one. It does have a constraint: scheduled updates can’t use the access that visitors have granted.

Updating has to be set up, because a published dashboard doesn’t follow the data by itself. You can create an automation that runs in the cloud on a schedule. I’d still write the date of the data at the top, given that a page stuck three weeks ago looks the same as an up-to-date one.

For those reading from the European Union: in July, publishing to everyone wasn’t available there. The current guide no longer mentions this limit, but before relying on it I’d check from your own account.

## Power BI: two very different plugins

People who use Power BI will find two plugins, and picking the wrong one wastes time.

**Microsoft Fabric IQ** is published by Microsoft and is the one I’d try first. You ask questions in words, ChatGPT finds the report or the [semantic model](/glossary/#semantic-model), writes and runs the [DAX](/glossary/#dax) queries and explains the result. It’s read-only and respects Power BI permissions, including the rules that limit which rows and objects each person can see. So it works on the measures you’ve already defined, and that’s a real advantage. It’s still in preview, requires a Microsoft work account licensed for the content you query, and doesn’t work if the company blocks access to Fabric from the public network.

The plugin called **Microsoft Power BI**, on the other hand, is made by OpenAI and works differently: it uses Power BI from the browser, clicking through the interface as a person would. It can build reports and edit charts, which the other one doesn’t do. It only works with the desktop application, not from the web or a phone. It can also change a report that other people are using, so I’d try it on a copy.

## Tableau and the others

For **Tableau** the plugin comes from Salesforce. It searches the content, queries data sources, reads Pulse metrics and can create or edit a workbook, always with the permissions of the person connecting. The authoring part needs some features to be turned on in the Tableau site, and ChatGPT administrators can decide whether to allow changes.

OpenAI says the Data agent also works with Omni, Oracle BI, Sigma and ThoughtSpot, noting that the possible actions depend on the tool. Before promising it to anyone in the company, check your own combination.

## ChatGPT inside Excel

Since May ChatGPT can be installed as an add-in in Excel and in Google Sheets. It opens at the side and works on the file: it explains a formula, finds where an error starts, cleans up labels written in five different ways, prepares a scenario. It’s on the free plan too, with limited usage.

The guide suggests a good habit, asking for the plan first and the changes afterwards: “Before editing, list the sheets and ranges you’ll touch”. And at the end, have it summarise what changed. For an important file it’s best to work on a copy. Macros and VBA may not be fully supported.

On confidentiality there’s a line that many will skip: under the marketplace terms, Microsoft may be able to read the content of the file, the attachments and the requests. In the updated version of the Excel add-in, moreover, chats end up in your ChatGPT history. If the sheet contains salaries or customer data, that’s a question for whoever handles privacy, before installing it.

## Custom GPTs are gone

This one isn’t a new feature, but it may cause more trouble than the others. On 11 December OpenAI retired custom GPTs on all plans, with an extension to 28 February 2027 for some companies with an Enterprise contract.

Data teams made plenty of them, usually with a name like “SQL Assistant” and the group’s conventions inside. If you used one, the replacement is plugins, which combine instructions, files and connections. Past conversations stay in your history. Custom-built integrations, however, don’t transfer automatically. Migration from the interface is now reserved for those with the extension; in Enterprise environments an administrator can still do it until 28 February.

The advice I draw from this applies to any vendor: keep the team’s definitions and rules in a document of your own, and copy them into whatever tool you’re using at the time. The tool changes, and when it does it isn’t your decision.

## Where the data ends up

OpenAI says that by default it doesn’t use content from the Business, Enterprise and Edu plans to train its models. On personal plans, from Free to Pro, it’s the other way round: sharing is on until you turn it off in the settings, under “Improve the model for everyone”. Even after you’ve turned it off, if you rate an answer the conversation may be used.

So an analyst who uploads the sales export to their own Plus account should at least have looked at that setting. Better still, they should use the company account.

## Where I’d start

If your company uses Power BI, I’d start with Fabric IQ: it’s read-only and relies on measures that have already been checked. I’d pick ten questions I know the answer to, including a slightly ambiguous one, and see how many it gets right.

If the data is in a data warehouse, I’d try the Data agent on a single area. First, though, I’d write the context skill with five or six definitions, because without them you end up judging the tool on something you never told it. For publishing I’d wait until I’d decided who can see what.

If everything goes through Excel, the add-in on a copy of an old file is a good test, and it costs little.

## Conclusions

OpenAI’s new features all go in the same direction: getting people who don’t write SQL to the answer as well. For many simple questions it will work, and it will take some repetitive requests off the hands of people who do BI.

The work that remains is the work OpenAI had to do in its own house: describing tables, settling definitions, preparing test questions, correcting. It’s done by people who know the company, and none of the plugins listed here replaces it.

And compared with a few months ago, anyone who publishes a dashboard with these tools is distributing data. It’s worth having someone ask, before pressing the button, who is going to open it.

## Sources

Official pages used to write and check this article, consulted in December 2026.

- [Now everyone can put data to work](https://openai.com/index/put-data-to-work/) (OpenAI): the Data agent announcement, 10 September
- [Using the Data plugin in ChatGPT Work and Codex](https://help.openai.com/en/articles/20001518-using-the-data-plugin-in-chatgpt-work-and-codex) (OpenAI): sources, definitions, publishing and context skills
- [Inside OpenAI’s in-house data agent](https://openai.com/index/inside-our-in-house-data-agent/) (OpenAI): how the internal agent works and what they learned
- [Creating and using ChatGPT Sites](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites) and [Managing ChatGPT Sites for your workspace](https://help.openai.com/en/articles/20001338-managing-chatgpt-sites-for-your-workspace) (OpenAI): sharing, connected apps, automations
- [Connect ChatGPT to Fabric IQ](https://learn.microsoft.com/en-us/fabric/iq/connectors/openai-chatgpt) (Microsoft): requirements, permissions and limits
- [Microsoft Power BI plugin](https://openai.com/business/plugins/microsoft-power-bi/) and [Tableau plugin](https://openai.com/business/plugins/tableau/) (OpenAI)
- [ChatGPT for Excel and Google Sheets](https://help.openai.com/en/articles/20001063-chatgpt-for-excel-and-google-sheets) (OpenAI): features, limits and data handling
- [Custom GPT retirement and migration FAQ](https://help.openai.com/en/articles/20001519-custom-gpt-retirement-and-migration-faq) (OpenAI): dates and steps
- [Data controls in ChatGPT](https://help.openai.com/en/articles/7730893-data-controls-in-chatgpt) and [Enterprise privacy](https://openai.com/enterprise-privacy/) (OpenAI): use of data for training
- [ChatGPT release notes](https://help.openai.com/en/articles/6825453-chatgpt-release-notes) (OpenAI): the dates of the new features
