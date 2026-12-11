# Evaluation

This page explains how well the agent extracts requirements, how that was measured, and
what the numbers do not show.

## Summary

- On six test documents (text, Word and PDF), the agent found 95% to 100% of the expected
  requirements in the right category, above the pass mark in every case.
- It reported nothing it should have left out (rejected ideas, replaced decisions, chat).
- Every quote it gave was found in the source document, except two in one run (see below).
- Known weakness: it sometimes lists the same action twice, once under a user role and once
  as a functional requirement.
- Scored with Gemini (gemini-3.5-flash-lite). OpenAI was run once only (see
  [Other checks](#other-checks)).

## How it was measured

Each test document comes with a hand-written list of the requirements it contains, and the
category each one belongs to. The agent's output is compared with that list automatically,
by looking for key words in each extracted item. Each document is run three times, because
the model can give slightly different answers each time, and the three runs are combined.

| Measure | What it means | Pass mark |
| --- | --- | --- |
| Recall | Of the requirements that should be found, the share found in the right category | 90% or more |
| Precision | Of the items the agent reported, the share that are correct and not repeated | 90% or more |
| Forbidden | Items that must not appear, such as out-of-scope or replaced decisions | 0 |
| Unverified quotes | Items whose quote could not be found in the document | Reported only |

The test documents are in `examples/`. The scoring code is not part of this repository.

## Results

Model gemini-3.5-flash-lite, 3 runs per document, 9 December 2026.

| Document | Recall | Precision | Forbidden | Unverified quotes | Result |
| --- | --- | --- | --- | --- | --- |
| `food_delivery_notes.txt`: short, clean notes | 100% | 100% | 0 | 0 | Pass |
| `clinic_meeting_notes.txt`: messy meeting notes | 95% | 97% | 0 | 2 | Pass |
| `library_spec.txt`: requirements summary | 95% | 99% | 0 | 0 | Pass |
| `gym_chat_notes.txt`: messy chat | 100% | 98% | 0 | 0 | Pass |
| `college_events.docx`: Word document with tables | 100% | 94% | 0 | 0 | Pass |
| `parking_system.pdf`: PDF specification | 100% | 100% | 0 | 0 | Pass |

The sample results in `output/` were produced with the same model and settings.

## What the results mean

**Most misses are about category, not content.** When recall is below 100%, the requirement
was usually extracted but filed under a different category than expected, for example a
user action listed only under user roles.

**Repeated actions.** The prompt tells the agent to also list what each user role can do as
functional requirements. Without this rule, the library document scored 86% recall, because
it mentions some features (such as borrowing books) only in its description of the users.
With the rule, it scored 95%. The cost is that in other documents the same action can
appear twice in different words, for example "Students register for events." next to
"Students can register for an event and cancel their registration." The automatic check
does not catch most of these repeats, so the precision figures above are slightly too
generous. A stricter version of the rule removed the repeats but brought the library
document's recall back down to 86%, so the simpler rule was kept.

**Two unverified quotes in the clinic notes.** In one of the three clinic runs, two quotes
did not match the document exactly. This did not happen again in later runs. Items like this
are kept in the output but marked `quote_verified: false`, so a reviewer can check them.

**Runs vary.** A difference of a few percentage points between runs or documents is normal
and does not mean one is better than another.

## Other checks

**OpenAI (gpt-6-luna).** The first attempt failed: OpenAI rejected the description of the
output format that the agent sends with each request, which Gemini had accepted. This was
fixed, and an automated test now checks that description against OpenAI's rules. After the
fix, one run on the food delivery notes scored 100% recall and 100% precision. More runs were
not possible because of the OpenAI account's usage limit.

**Slack.** A test channel of 15 messages (including one thread reply) about a hostel app was
read through the Slack MCP tool, and the result was checked by hand, as there is no answer
list for it. All 14 extracted items were correct and quoted exactly. A late fee corrected in
a thread reply (Rs 50 changed to Rs 100) was reported with the new value only, and casual
chat ("anyone up for chai at 4?") and an undecided idea were left out.

## Limits

- All test documents are short and were written for testing, not taken from real projects.
- The answer lists were written by hand and have not been reviewed by a second person.
- The automatic check looks for key words. It does not judge whether each description is
  complete or well written.
- The library document was used to improve the prompt, so its score is no longer an
  independent test.
- Only one model was tested on all six documents.
- Documents long enough to be split into parts have not been tried with a real model.
- Slack was tested once, on a small channel of test messages.

The output should be reviewed by a person before another agent or team relies on it.
