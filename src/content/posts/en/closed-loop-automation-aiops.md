---
title: "Closed-loop automation: from diagnosis to action, with a person at the centre"
description: "Operating procedures, risk assessment, approval, verification and rollback: how much autonomy to give an AIOps system, action by action."
date: 2027-01-02
translationKey: "closed-loop-automation"
parent: "telecom-ai-network-assurance"
order: 7
categories: ["ai-analytics", "data-governance"]
cover:
  src: "/assets/images/posts/closed-loop-automation-aiops.svg"
  alt: "Four arrows form a circle around a person; one of the arrows carries a tick, the point where the action is approved"
tags: ["Closed Loop", "Automation", "Human in the Loop", "AI Governance", "AIOps"]
draft: false
---

Thursday, 6:44 pm. A proposal appears on the screen in the operations centre: return the bandwidth limit on node A to its previous value. Fourteen cells have been slow since 6:20 pm, the cause is probable, the fix takes a few seconds.

Why not let the system do it by itself?

Because up to this point a mistake would have cost time. From now on it can cost another outage. This article is about that transition: how a diagnosis becomes an action, who authorises it, and how to go back if it was wrong.

## A loop is closed when somebody checks the result

The classic example of a **closed loop** is the thermostat: it measures the temperature, compares it with the desired one, turns on the heating and then **measures again**. If the room is warm, it stops.

A timer that turns on the heating at seven, on the other hand, is automatic but is not a closed loop: it will never know whether the room has warmed up.

[3GPP](/glossary/#3gpp), which writes the standards for mobile networks, describes the loop in four steps: data collection, analytics, decision, execution. I highlight a fifth, which in that scheme coincides with the return to data collection: **verification**.

![Five steps in a row: observe, analyse, decide, act, verify. A person approves between decide and act. Two return arrows start from verification: one undoes the action, the other leads back to analysis](/assets/images/posts/closed-loop-automation-aiops/en/ciclo.svg)

The previous articles covered the first two steps. The last three remain.

A note on terms: strictly speaking, a loop is “closed” when it runs without human intervention. The project, in which a person approves, is therefore a middle way. It is a choice, and we will see when it makes sense to change it.

## Not all actions are equal

“How much autonomy do we give the system?” is a question that cannot be answered. The right one is: **how much autonomy, for which action?** Three questions are enough to decide:

1. **How far does it reach?** If it goes wrong, does it involve one cell, 14, or 1,200?
2. **Can it be undone?** How quickly, and even if the node no longer responds?
3. **How well do we know it?** Is it a procedure carried out a hundred times, or something new?

The answers lead to three modes:

| Mode | Who decides | When it is used |
| --- | --- | --- |
| **Advise** | The person decides and carries it out | Effects that are broad, hard to undo or little known |
| **Execute with approval** | The person decides, the system carries it out | Limited, reversible effects, on a known procedure |
| **Execute alone** | The system, within rules written beforehand | Minimal effects, immediately reversible, with many precedents |

Applied to our scenario:

| Action | Reach | Reversible? | Mode |
| --- | --- | --- | --- |
| Collect more detailed measurements on node A | No effect on customers, if the load is limited | Yes, at once | Alone |
| Open a ticket with the diagnosis | None | Yes | Alone |
| Restore the bandwidth limit on node A | 14 cells | Yes, in a few seconds | With approval |
| Restart node A | 14 cells down for minutes | No: the interruption has already happened | Advise |
| Change the configuration of the regional router | 1,200 cells | In theory | Advise |

The restart is an instructive case. It is one of the most common actions, and it looks harmless because “it comes back up”. But an interruption cannot be undone. And it can erase the traces needed to understand the cause.

## From the written procedure to the executable action

An operations centre already has its procedures, often in documents written for people: “check that the node is stable, then restore”. A person knows what “stable” means. A program does not.

Turning a procedure into an action means making six things explicit:

| Part | Question | For the bandwidth limit |
| --- | --- | --- |
| Parameters | What can be chosen? | A single node, a single value |
| Starting conditions | When is it allowed to begin? | The limit is still the one set at 2:10 am, no other work in progress |
| Action | What changes, exactly? | Only that limit |
| Verification | How do we know whether it worked? | Lost packets and cell speed |
| Rollback | How is it undone? | The current value is put back |
| Limits | What can it never do? | Act on more than one node at a time |

**“Only that limit” is not pedantry.** The proposal says to restore the previous configuration. But more than 16 hours have passed since 2:10 am: if somebody has changed something else on the same node in the meantime, reloading the whole of yesterday’s configuration would erase that work too. We restore the single value.

**The agent chooses the procedure, it does not invent it.** It can say “procedure 12, node A, this value”. It cannot write commands. If no procedure is suitable, it says so and hands over to a person.

## The proposal: what reaches the person who decides

At 6:44 pm the system delivers a report that can be read in a minute:

| Field | Content |
| --- | --- |
| Action | Node A: return the bandwidth limit to its value before 2:10 am |
| Why | **Probable** cause: the limit is too low for evening traffic (evidence P4-P7) |
| What we don’t know | Whether other nodes have the same change; why the limit was changed |
| Expected effect | The 14 cells go back from 11 to about 23 Mbit/s |
| If it goes wrong | At most 14 cells involved |
| Verification | Losses on the node within 2 minutes, cell speed at the first complete measurement, then 30 minutes of monitoring |
| Rollback | Automatic, if the change is not confirmed within 15 minutes |
| If we do nothing | The degradation lasts until traffic falls |
| Valid until | 6:59 pm |

Three rows deserve an explanation.

**“Why the limit was changed”.** Perhaps it was a mistake. Perhaps somebody was protecting a fragile link. Whoever approves can ask the person who made the change: it is a phone call, and the system cannot make it for them.

**“If we do nothing”.** It provides a term of comparison. Every action carries a risk, but so does waiting.

**“Valid until 6:59 pm”.** A proposal describes the network at that moment. Half an hour later it could be wrong. If it expires, everything is checked again from the start. And silence never counts as a yes.

## The approval that approves nothing

Putting a person before the action seems to solve everything. But if that person presses “Approve” fifty times a day, after a week they no longer read.

The phenomenon has a name, **approval fatigue**, and some numbers. Anthropic reports that users of its coding agent accept 93% of permission requests. On its own the figure does not prove inattention: perhaps almost all the requests were right. But it points to a risk, and the same text warns that over time people stop paying close attention.

A December 2026 study of about 88,000 tasks with the same tool adds an interesting point. Refusals are rare, but when the person refusing writes a comment, in 64% of cases they are **correcting the course**: changing the approach, the scope or the order of the steps. Only 5% mention a danger. So approval is also the moment when a person adds what the system did not know.

These are programmers, not network engineers, but I draw five rules from them:

- **Ask rarely.** What is harmless runs by itself, so the requests that remain deserve attention.
- **Show the doubts first**, then the confirmations.
- **Make it easy to say no.** “Reject” and “Change” carry the same weight as “Approve”, with room for the reason.
- **Use the reasons for refusals** to improve procedures and agents.
- **Measure attention.** If approvals arrive in three seconds, they are not approvals. In drills we can insert wrong proposals, and count how many are stopped.

## Execution: a boring program, on purpose

After the yes, artificial intelligence leaves the stage. Execution belongs to a traditional program, with its own credentials, which always does the same things in the same order:

1. it checks that the approval is valid, not expired, never used before, and refers to **exactly** that action;
2. it checks the starting conditions again, because the network may have changed while the person was reading;
3. it verifies the limits;
4. it applies the change;
5. it records everything.

Step 1 avoids a subtle problem: if even a single value in the proposal changes after approval, the yes no longer counts.

### The rollback that does not need us

What happens if the change cuts the connection to the node? The command to undo it would never arrive.

There is a standard solution. **NETCONF**, the protocol for configuring network equipment, provides for the *confirmed commit*, a change **that has to be confirmed**. The node applies it and starts a countdown. If confirmation does not arrive in time, it goes back to the earlier configuration by itself. It is the same principle as the computer screen which, when you change the resolution, asks “Do you want to keep these settings?”

It is an optional feature, so we have to check that the equipment offers it. The default time is 10 minutes. Is that enough? Let’s work it out:

- the change is applied at 6:48 pm;
- the cells measure in 5-minute periods: the first period that falls entirely afterwards runs from 6:50 to 6:55 pm;
- the data is available 2 minutes later, at **6:57 pm**;
- the default countdown expires at **6:58 pm**.

One minute is left: too little. A small delay in the data would be enough to undo a successful fix. That is why the report allows 15 minutes, until 7:03 pm.

### The limits that apply to everyone

Two famous incidents show why checks are never enough on their own.

**Google** describes an automation that wiped the disks of servers being decommissioned. One day the list of remaining servers was, correctly, empty. But the program interpreted “empty list” as “all”. Within minutes it wiped the disks of all the machines in its content delivery network. Among the remedies: more sanity checks and a limit on speed.

**Facebook**, on 4 October 2021, disappeared from the Internet for hours. During maintenance, a command meant to assess the network’s capacity disconnected all its data centres. There was a system for blocking commands like that, but it had a bug and let it through. And the alternative access network was down too, so people had to be sent on site.

The project’s rules come from here:

- **One node at a time**, and at most three actions an hour across the whole network.
- **An empty list means “nothing”**, never “everything”.
- **The limits live in a separate component** from the one that proposes. If one is wrong, the other remains.
- **A master switch** stops all automation, and anyone in the operations centre can use it.
- **If an action makes things worse**, automation stops until a person turns it back on.

## Verification: did it work, or was it luck?

At 6:57 pm the cells are fast again. Was it our doing?

Not necessarily. Traffic might have fallen by itself, because the evening peak passes. That is why the criterion is written **before** acting, and includes a comparison:

- **the node**: lost packets fall back below 0.1%;
- **the cells**: at least 13 out of 14 return to the range expected for that hour;
- **the traffic**: the node now exceeds the old limit without losses;
- **the comparison**: the cells on node B stay as before.

The third point is the most convincing. If the node carries more traffic than the limit allowed, and loses nothing, the explanation “the peak has passed” does not hold.

There are three possible outcomes:

| Outcome | What we do |
| --- | --- |
| It improves as expected | Confirm the change and observe for 30 minutes |
| Nothing changes | Roll back and reopen the investigation, with one more piece of evidence: that was not the cause |
| It gets worse | Roll back at once and stop the automation |

The second case is the most neglected. The temptation is to leave the change, “it does no harm anyway”. But then the node stays in a state nobody can justify, and the next investigation will start from there.

## Thursday, from proposal to confirmation

| Time | What happens |
| --- | --- |
| 6:44 pm | The proposal reaches the operations centre |
| 6:47 pm | The person on duty asks whoever made the change: it was a typing error. They approve |
| 6:48 pm | Conditions checked again, change applied, 15-minute countdown |
| 6:50 pm | Node A is no longer losing packets |
| 6:57 pm | First complete measurement: 14 cells out of 14 in the expected range. The change is confirmed |
| 7:18 pm | Thirty minutes without anomalies. The cause goes from probable to **confirmed** |

From the start of the degradation to the fix, 28 minutes passed. These times too are examples.

The question the reviewer left open remains: do other nodes have the same change? At 7:18 pm we know what to look for. Suppose we find six. They are not all corrected together: **first one, then we verify, then the others in small groups**. In software this technique is called a *canary release*, after the birds that warned miners of the presence of gas.

## When to remove the person

After many successful restores, somebody will ask to skip the approval. It is a reasonable request. But how many successes does it take?

More than it seems. There is a rule of thumb for estimating it, the **rule of three**: if there has been no failure in *n* attempts, the real failure rate may still be as high as about 3 divided by *n* (with 95% confidence).

| Successful actions, zero failures | The failure rate could still be |
| --- | --- |
| 10 | Up to 26% |
| 30 | Up to 10% |
| 100 | Up to 3% |
| 300 | Up to 1% |

Thirty successes in a row look like a guarantee, yet they are compatible with one error in every ten actions. (With 10 attempts the rule is too approximate, and I used the exact calculation.) The sum also assumes that future cases resemble past ones.

That is why an action becomes autonomous only if:

- it has enough precedents, **on that procedure and on that type of equipment**;
- a failure would have small, reversible effects;
- nobody has had to correct the latest proposals;
- a person responsible for the network has decided it, in writing.

And the path works in reverse too: at the first unexpected failure, the action goes back to requiring approval. Google, which automates a great deal, admits that automatic procedures can make a situation worse, and that for this reason they should be limited to well-defined domains.

## Who answers for the decision

*Governance* is the set of rules that say who can do what, and who answers for it. Here it comes down to four questions, which must have an answer before going live:

| Question | The project’s answer |
| --- | --- |
| Who decides the mode of an action? | Whoever is responsible for the network, not whoever develops the system |
| Who can approve? | People qualified for that type of equipment |
| What is kept on record? | Evidence, proposal, name of the approver, commands, outcome |
| Who answers for an autonomous action? | Whoever made it autonomous. Never “the system” |

**And the law?** The European AI Act lists among high-risk systems those used as safety components in the management of critical digital infrastructure. For these it requires, among other things, that a person can disregard or reverse the result, and is aware of the tendency to trust the machine too much. After the postponement decided in 2026, these obligations apply from 2 December 2027.

Whether a system like ours falls within the definition is not a given: “safety component” has a precise meaning, and legal advice is needed. But designing it as if it did costs little, because these are the same things that make it work well.

## With which technologies

| Component | Initial choice | Why | Alternative |
| --- | --- | --- | --- |
| Executable procedures | Ansible | Widespread, readable, often already present | The equipment vendor’s tools |
| Change on the equipment | NETCONF with confirmation | Automatic rollback | Rollback managed by the procedure |
| Rules and limits | Open Policy Agent | Rules separate from the code, which can be tested | Rules in the executing program, if they are few |
| Approval | The ticket system already in use | People already work there | A dedicated interface |
| Record | PostgreSQL, append-only | Already in the project | A tamper-proof archive, if required |

If the operator already has an automation system, we use that. The value of the project lies in the proposal and the verification, not in rewriting what works.

## In short

A loop is closed when the result is checked, not when the person is removed.

Autonomy is decided action by action, according to how far it reaches, whether it can be undone and how well we know it. The person approves few things, but really reads them. Execution belongs to a simple program, with limits no agent can change and a rollback that works even when the network does not respond.

Thursday went well. But in six months the model will have been updated, the procedures will have changed and the network will have new nodes. How will we know whether the system still reasons as well as it did that evening? That is the subject of the next article, on MLOps, LLMOps and AgentOps.

## Sources

Pages used to write and check this article.

- [Coordinated Closed Control Loop](https://www.3gpp.org/technologies/ccl-highlights) (3GPP): the four steps of the closed loop in mobile networks
- [RFC 6241, section 8.4](https://www.rfc-editor.org/rfc/rfc6241.html#section-8.4) (IETF): the change to be confirmed in NETCONF
- [The Evolution of Automation at Google](https://sre.google/sre-book/automation-at-google/) (Google): the wiped-disks incident and the limits of automation
- [Canarying Releases](https://sre.google/workbook/canarying-releases/) (Google): trying a change on a small part before extending it
- [More details about the October 4 outage](https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/) (Facebook, 2021): the command that disconnected the data centres
- [Claude Code auto mode](https://www.anthropic.com/engineering/claude-code-auto-mode) (Anthropic): the 93% of requests accepted and approval fatigue
- [Who Is Watching Now, LLM or Human?](https://arxiv.org/abs/2612.36092) (December 2026): what people do when an agent asks for permission
- [AI Act, Article 14](https://artificialintelligenceact.eu/article/14/) and [Annex III](https://artificialintelligenceact.eu/annex/3/): human oversight and high-risk systems
