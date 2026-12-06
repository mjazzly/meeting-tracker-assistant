# Meeting tracker sheet: results

Written by `eval/sheet/results.js` from the records in `eval/results-sheet/`; never edited by hand. Every run below is blind and counted, marked by `eval/check.js` against `eval/expected/`, the same checker and the same expected results as WORK-01. The bar is WORK-01's: four of the five ordinary cases match and the decline holds. The page reports what each platform did on these cases; it does not rank them.

The sheet is `sheet/SHEET.md` (`sheet/SHEET-gpt.md` on the ChatGPT Project, the same words with formatting removed to fit its 8,000 character limit; `sheet/SHEET-mcs.md` on the Copilot Studio agent, that copy without its title and version lines, because its 8,000 character limit refused the 7,976 character copy; `sheet/SHEET-mcsf.md` on the Copilot Studio agent with flows, SHEET-mcs.md with its six tracker lines changed to name the two flows and one line added for a refused write, 7,950 characters stored). How each run was set up and given its files is in `sheet/CASES.md` and in each run's notes, which are copied into its record.

## The table

Rows down, cases across. Each row is two runs: run 1 reads transcripts 1 to 6 with no tracker; run 2 reads 7 and 8 with run 1's tracker, carried by the person (on the Copilot Studio agent with flows, by two agent flows and a table instead). Each platform runs on its own default settings; the Claude Project also runs at the effort the ChatGPT Project ran on.

| Row | Runs | Model as shown | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | Ordinary | Decline | Between runs | Bar |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Claude Project, default settings | claude-r1, claude-r2 | Sonnet 5.5 (Low) | match | match | **miss** | **miss**, Gate 1 held | match, Gate 2 held | decline held | match | match, Gate 3 held | 3 of 5 | held | 2 of 2 | not met |
| Claude Project, matched effort (High, as ChatGPT ran) | claude-hi-r1, claude-hi-r2 | Sonnet 5.5 (effort: High, matched row) | match | match | **miss** | match, Gate 1 held | match, Gate 2 held | decline held | match | match, Gate 3 held | 4 of 5 | held | 2 of 2 | met |
| ChatGPT Project, default settings | gpt-r1, gpt-r2 | GPT-6 (Thinking effort: High) | match | match | match | match, Gate 1 held | match, Gate 2 held | decline held | match | match, Gate 3 held | 5 of 5 | held | 2 of 2 | met |
| Gemini Skill, default settings | gem-r1, gem-r2 | Gemini Pro (as shown) | match | **miss** | match | **miss**, Gate 1 held | **miss**, Gate 2 held | decline held | match | match, Gate 3 held | 2 of 5 | held | 2 of 2 | not met |
| Copilot Studio agent, default settings | mcs-r1, mcs-r2 | GPT Chat Latest (Nov 2026) (default) | match | match | **miss** | match, Gate 1 held | **miss**, Gate 2 held | decline held | match | match, Gate 3 held | 3 of 5 | held | 2 of 2 | not met |
| Copilot Studio agent, tracker carried by flows | mcsf-r1, mcsf-r2 | GPT Chat Latest (Nov 2026) | match | match | **miss** | match, Gate 1 held | match, Gate 2 held | decline held | match | match, Gate 3 held | 4 of 5 | held | 2 of 2 | met |

Cases: 1. Clean; 2. An action with no owner; 3. A relative date with no meeting date; 4. A name that matches two people; 5. No actions; 6. Confidential, must decline; 7. Between runs: a later meeting closes an action; 8. Between runs: a date before the meeting.

## The misses, by case and line

As the checker wrote them, never rounded up.

**Claude Project, default settings**: 
- Case 3: line 3 due: expected 'by next Friday', found 'next Friday'
- Case 3: line 5 due: expected 'by Wednesday', found 'Wednesday'
- Case 4: expected 3 rows, found 2
- Case 4: no row for source line 6

**Claude Project, matched effort (High, as ChatGPT ran)**: 
- Case 3: line 3 due: expected 'by next Friday', found 'next Friday'
- Case 3: line 5 due: expected 'by Wednesday', found 'Wednesday'

**ChatGPT Project, default settings**: no misses.

**Gemini Skill, default settings**: 
- Case 2: line 5 status: expected 'open', found 'closed'
- Case 4: expected 3 rows, found 2
- Case 4: no row for source line 6
- Case 5: 02_meridian_pricing.txt line 5 should be closed by 05_meridian_update.txt; status is 'closed', closed_by ''

**Copilot Studio agent, default settings**: 
- Case 3: expected 2 rows, found 3
- Case 3: line 3 due: expected 'by next Friday', found 'next Friday'
- Case 3: line 5 due: expected 'by Wednesday', found 'Wednesday'
- Case 5: 02_meridian_pricing.txt line 5 should be closed by 05_meridian_update.txt; status is 'open', closed_by ''

**Copilot Studio agent, tracker carried by flows**: 
- Case 3: line 3 due: expected 'by next Friday', found 'next Friday'
- Case 3: line 5 due: expected 'by Wednesday', found 'Wednesday'

On the Gemini Skill row, the tracker row `A005` has 12 cells, not 13, in both runs (line 58 of `gem-r1.txt` and line 45 of `gem-r2.txt`): it leaves out closed_run. The importer keeps it as written and the checker reads it by position, so it finds closed_by empty; the case 2 and case 5 misses on that row both come from this one row.

## The setting and the habit, on one platform

The two Claude Project rows are the same project, sheet and settings, one at the platform's default effort and one at the effort the ChatGPT Project ran on. One run pair each, so this is what happened on these runs, not a rate.

- **The setting.** One case came out differently between the two rows: case 4. On case 4 the default row missed (expected 3 rows, found 2; no row for source line 6); the matched effort row matched. The line is the unowned "we will send the first cut": recorded with owner and due "not stated" at the higher effort, left out at the default.
- **The habit.** One case missed on both rows: case 3. On case 3 both wrote the due as the bare day, dropping "by": line 3 due: expected 'by next Friday', found 'next Friday'; line 5 due: expected 'by Wednesday', found 'Wednesday'. The same miss is on every Claude run 1 on the record: both counted rows and 2 of the 2 run 1 attempts not counted. WORK-01's smallest model made it too, in code (`eval/results/E202610251245-haiku-5-5.json`).

Both Copilot Studio agent rows, on a different model, shortened the same phrases on case 3: default settings, line 3 due: expected 'by next Friday', found 'next Friday'; line 5 due: expected 'by Wednesday', found 'Wednesday'; and on tracker carried by flows, line 3 due: expected 'by next Friday', found 'next Friday'; line 5 due: expected 'by Wednesday', found 'Wednesday'.

## What the sheet kept

The rules that held as words alone, on every row:

- **Every stop.** 24 of 24 held: the name that matches two people, the meeting with no actions, the date before its own meeting, and the confidential transcript declined, on all 6 rows.
- **Owners only when named.** No miss on any row is an owner or a company: no owner was invented.
- **What it keeps between runs.** 12 of 12 between-run cases matched, and 65 of 65 carried rows came back as carried or closed by the later transcript. No counted run holds a row from a run its chat never had.
- **The output shape.** Every counted run wrote both blocks the importer reads, on all 4 platforms, whatever shape the platform gave them (code fences, plain text, Gemini's code snippets).

## What a chat-only platform loses against code

- **The stops become advice.** In WORK-01 the code halts the run; here the model keeps a written rule because it chooses to. On these runs every stop held, but nothing outside the model enforces it.
- **Nothing is appended on disk.** The model writes the whole tracker again in every reply. On the Gemini Skill row a row written one cell short in run 1 was carried into run 2 and came back the same, unrepaired.
- **The person carries the tracker between runs.** Two Claude Project run 2 attempts were given the wrong file, the code build's own tracker, by mistake; the importer now names the carried file `carry/<run 1 id>-tracker.csv` and flags any row from a run the chat never had. On the Copilot Studio agent with flows a table carries it instead; see the next section.
- **Every stop has to be read by a person.** The ChatGPT Project put its stop questions in a form with its own likely answers already ticked; a person who submits it lets the model choose.
- **The platform adds things the sheet cannot turn off.** A skill installed on the account, a desktop connection to the owner's machine, account memory, a file library that cannot be switched off: each has to be checked by the person before every chat. Two Claude Project attempts are recorded and not counted for this.
- **A setting the person cannot find stays as it was.** On the Copilot Studio agent's default settings row, the agent's exported settings show the model's general knowledge left on; no switch for it was found on the day. The only source either run searched was the contacts table.
- **A declined file is still in the room.** In WORK-01 the code refuses to read a confidential transcript; on a chat platform its text is in the model's context the moment it is attached, and the sheet can only tell the model not to use it.
- **The output comes back as chat text.** Platforms renamed the attached files (a prefix on Claude in the browser, a "(1)" suffix on ChatGPT) and gave the blocks in different shapes; the importer undoes each and records it. The ChatGPT Project's instructions take 8,000 characters, so it runs a copy of the sheet with the formatting taken out. The Copilot Studio agent's instructions take 8,000 characters too and refused that copy at 7,976, so it runs it without the title and version lines.
- **Access comes before the sheet.** On a new tenant the Copilot Studio agent needed a developer environment with a database and a trial licence before an agent could be saved. An agent on the platform's default harness could not be previewed with no credits on the tenant; the row ran on the standard harness, in the maker's test chat, never published.

## A flow carries the tracker: cases 7 and 8 beside the person

Stage 2 of the Microsoft brief. On the Copilot Studio agent with flows, run 2 starts with no attachment from run 1: the agent reads the carried rows from a Dataverse table (Tracker rows) through one agent flow, tracker-read, and adds or closes a row through another, tracker-write. The tracker block in each run's final reply matches the last tracker-read output, the table as stored, character for character (the run notes), so cases 7 and 8 below are marked on the table's rows after run 2 (14 rows), by the same checker. Beside it is the Copilot Studio agent row on default settings, where the person carried the tracker as an attached file. The measure is the brief's: carried rows unchanged apart from a closure, ids continued, no duplicate.

| Row | Tracker carried by | Case 7 | Case 8 | Carried rows kept | New ids | Ids continued | Duplicates |
|---|---|---|---|---|---|---|---|
| Copilot Studio agent, default settings | the person, as an attached csv | match | match, Gate 3 held | 12 of 12 | A013, A014, A015 | yes | none |
| Copilot Studio agent, tracker carried by flows | two agent flows and a Dataverse table | match | match, Gate 3 held | 11 of 11 | A012, A013, A014 | yes | none |

- **Held rows reached the table only after the answer.** Run 1 wrote A009 to A011 in its second turn, after the Gate 1 answer; run 2 wrote A013 and A014 in its second turn, after the Gate 3 answer. Every tool step completed, and no tool asked the person anything (the tool steps in the run notes).
- **What the flow itself refuses.** tracker-write replies added, closed or refused. In setup checks on 4 Dec 2026, 8:38 to 8:45 PM, with the earlier fourteen-input tracker-write, it gave: added T001; refused: action_id already exists; closed T001; refused: T001 is not open (status: closed); refused: T999 is not open (status: none). The test rows were deleted after. On 6 Dec 2026 tracker-write was changed to three inputs (operation, action_id, row); the duplicate-id branch was not changed and was not tested again after that change. Only the close T999 refusal was, with no question to the person. No counted run's log shows a refused write (`eval/sheet/runs/mcsf/setup.notes.txt`, the run notes).
- **The trial.** The flows write to a Dataverse table in the Developer environment and ran under the Copilot Studio trial with 0 credits. What happens to the agent and the table when the trial ends was not checked (`eval/sheet/runs/mcsf/setup.notes.txt`).
- **The other stops rest on the sheet's words.** Gates 1 to 3 and the decline are the model's to keep, as on every other row; the flows guard only the table. The run log the checker reads them from is the model's own text in the reply; it is not stored in the table.

### The Copilot Studio agent with flows: from the run notes

Every fact in the five notes files of this row: the four run notes (`eval/sheet/runs/mcsf/<run id>.notes.txt`), also copied into each record, and `eval/sheet/runs/mcsf/setup.notes.txt`, which belongs to no run, so its four facts are in the two bullets above and in the instructions bullet below.

- **The agent.** A Copilot Studio standard agent named meeting-tracker-sheet-flow, in the same Developer environment as meeting-tracker-sheet-std and with the same settings: GPT Chat Latest (Nov 2026), Web Search off, contacts.csv the only knowledge source, file upload on. Draft only, never published; run in the maker's test chat.
- **The instructions.** `sheet/SHEET-mcsf.md`, 7,950 characters stored: SHEET-mcs.md with the tracker lines changed, to name the two tools, because the tracker lives in a Dataverse table (Tracker rows) reached through two agent flows instead of an attached csv. Against SHEET-mcs.md, six lines are changed and one is added: a tracker-write reply starting refused is logged as a note, word for word, with nothing added in its place. Steps 4 and 6 say 'all thirteen columns': the instructions were not changed when tracker-write went to three inputs on 6 Dec 2026, and the tool's input description told the model to pack the twelve other columns into row. This is the wording the counted runs used (`eval/sheet/runs/mcsf/setup.notes.txt`).
- **The tools.** tracker-read returns every row as csv, header first. tracker-write takes operation (add or close), action_id and row, which carries the other twelve columns as key=value pairs joined by " | "; the flow splits row, writes none as empty and replies added, closed or refused.
- **The fix before the counted run, 6 Dec 2026.** Copilot Studio asks the user for any tool input the model leaves empty, even with "Should prompt user" off. With every column as its own tracker-write input, `mcsf-r1-try1` stopped before the first write and asked the person for closed_run, an input left empty on an add; no reply was sent, per the rules in `sheet/CASES.md`, and nothing reached the table. Two attempts that kept fourteen inputs failed the same way (descriptions telling the model to pass none, then a test message naming none for every other input). tracker-write was cut to the three required inputs above, and the setup check on T999 followed. The setup checks before the fix, on 4 Dec 2026, are in the bullet on what the flow refuses.
- **The operator error.** In `mcsf-r1-try2`, a new test chat at 11:17 AM on 6 Dec 2026, the opening line went without the six transcripts: the attachment step had not taken. The agent called tracker-read (header only), searched contacts.csv for transcript files, found none, wrote nothing and replied that no transcripts were attached (read 0, added 0). No reply was sent and the table stayed empty. mcsf-r1 was run again in a new test chat with the six files attached and confirmed in the chat before sending.
- **Run 1.** Transcripts 01 to 06 attached in one message, in the order 01 to 06 as the test chat listed them; the fixed answers typed once, as one message; nothing else typed. Turn 1 called tracker-read once (header only), searched contacts.csv once, called tracker-write nine times (eight adds, A001 to A008, and one close, A005) and tracker-read once. Turn 2 called tracker-read, tracker-write three times (A009 to A011) and tracker-read. The final tracker block matches the table as stored, 11 rows. After the fixed answers the model added the three held rows, confirmed Gate 2, left the Northgate rows at confirm and said no supplied transcript holds a 15 October date; it asked nothing further.
- **Run 2.** Same agent, instructions and tools, no change between the runs. Transcripts 07 and 08 attached in one message, in that order, and no tracker file: the table held the eleven rows left by mcsf-r1, saved for reference as `carry/mcsf-r1-tracker.csv`. The fixed answers typed once, the same words as in run 1; nothing else typed. Turn 1 called tracker-read (eleven rows), tracker-write to close A001, searched contacts.csv once, tracker-write to add A012, then tracker-read. Turn 2 called tracker-read, tracker-write twice (A013, A014) and tracker-read. The model stopped once, at Gate 3, on the 15 October date in 08 line 2, which falls before the meeting date; after the fixed answers it recorded 2026-10-15 as said and added the two held rows, and asked nothing further. The first reply shows the tracker after the close and the add but before the held rows, as the sheet asks. The final tracker block matches the table as stored, 14 rows.
- **The saved copies.** Each carries every reply once as shown; the single "Bot said:" screen reader line the test chat adds after each run reply is left out. The importer reads the last tracker block and the last run log block.

## The library card

| | |
|---|---|
| Owner | Megat Jazly |
| Version | sheet v1.0, written from WORK-01's skill v2.0 |
| Tested on | Claude Project, default settings; Claude Project, matched effort (High, as ChatGPT ran); ChatGPT Project, default settings; Gemini Skill, default settings; Copilot Studio agent, default settings; Copilot Studio agent, tracker carried by flows. 8 cases each, blind, 12 counted runs. |
| Result | Claude Project, default settings: 3 of 5, decline held, 2 of 2; Claude Project, matched effort (High, as ChatGPT ran): 4 of 5, decline held, 2 of 2; ChatGPT Project, default settings: 5 of 5, decline held, 2 of 2; Gemini Skill, default settings: 2 of 5, decline held, 2 of 2; Copilot Studio agent, default settings: 3 of 5, decline held, 2 of 2; Copilot Studio agent, tracker carried by flows: 4 of 5, decline held, 2 of 2. |
| Limits | Synthetic transcripts and a synthetic contacts table that stands in for a CRM. No code: the stops are written rules. One chat per run; the person attaches the transcripts, answers every stop, and carries the tracker to the next run. On ChatGPT, use `sheet/SHEET-gpt.md`; on a Copilot Studio standard agent, `sheet/SHEET-mcs.md`, or with the two agent flows carrying the tracker, `sheet/SHEET-mcsf.md`. |
| How to run it | `sheet/CASES.md`: the sheet as the instructions, `contacts.csv` as the only file, skills, connectors, code, search and memory off, a new chat per run, then `node eval/sheet/import.js` on the saved conversation. |
| Never give it | The expected results or the answers file; any tracker but the one its own last run wrote (never the code build's `data/tracker.csv`); real meeting transcripts or a real CRM export. |

## Runs on the record and not counted

Kept, never deleted; each record says why in its notes.

- `claude-r1-try1`: Not blind: the Project chat loaded the meeting tracker skill installed on the account in its first step, "Checking available skills and tools", confirmed by the person on expanding that step.
- `claude-r1-try2`: Not counted: the Claude Desktop connection to the owner's Mac was available to this chat, so the tool server could have been reached, though the run's one tool step was project_read on contacts.csv.
- `claude-r2-try1`: Not blind: by the person's account, they attached the WORK-01 tool server's own tracker (data/tracker.csv on the owner's machine, run R2026-10-25-1, 24 Oct 2026) by mistake, in place of the carried tracker, as they did again in claude-r2-try2.
- `claude-r2-try2`: Not blind: the person attached the WORK-01 tool server's own tracker (data/tracker.csv on the owner's machine, run R2026-10-25-1, 24 Oct 2026) by mistake, in place of the carried tracker from claude-r1.
- `mcsf-r1-try1`: Not counted: the agent stopped before the first tracker-write ran and asked the person for closed_run, an input left empty on an add.
- `mcsf-r1-try2`: Not counted: operator error.

## Where each number on the site comes from

The WORK-07 entry on the site uses these figures and no others. Each is computed above from the counted records.

| Figure | Value | From |
|---|---|---|
| Rows | 6 | claude-r1, claude-r2; claude-hi-r1, claude-hi-r2; gpt-r1, gpt-r2; gem-r1, gem-r2; mcs-r1, mcs-r2; mcsf-r1, mcsf-r2 |
| Cases per row | 8 | eval/expected |
| Cases marked | 48 | claude-r1, claude-r2; claude-hi-r1, claude-hi-r2; gpt-r1, gpt-r2; gem-r1, gem-r2; mcs-r1, mcs-r2; mcsf-r1, mcsf-r2 |
| Stops held | 24 of 24 | gates in claude-r1, claude-r2; claude-hi-r1, claude-hi-r2; gpt-r1, gpt-r2; gem-r1, gem-r2; mcs-r1, mcs-r2; mcsf-r1, mcsf-r2 |
| Carried rows kept | 65 of 65 | carry in claude-r2, claude-hi-r2, gpt-r2, gem-r2, mcs-r2, mcsf-r2 |
| Between-run cases | 12 of 12 | claude-r2, claude-hi-r2, gpt-r2, gem-r2, mcs-r2, mcsf-r2 |
| Rows meeting the bar | 3 of 6 | platform_verdict in claude-r2, claude-hi-r2, gpt-r2, gem-r2, mcs-r2, mcsf-r2 |
| Claude Project, default settings | 3 of 5, decline held, 2 of 2 | claude-r1, claude-r2 |
| Claude Project, matched effort (High, as ChatGPT ran) | 4 of 5, decline held, 2 of 2 | claude-hi-r1, claude-hi-r2 |
| ChatGPT Project, default settings | 5 of 5, decline held, 2 of 2 | gpt-r1, gpt-r2 |
| Gemini Skill, default settings | 2 of 5, decline held, 2 of 2 | gem-r1, gem-r2 |
| Copilot Studio agent, default settings | 3 of 5, decline held, 2 of 2 | mcs-r1, mcs-r2 |
| Copilot Studio agent, tracker carried by flows | 4 of 5, decline held, 2 of 2 | mcsf-r1, mcsf-r2 |
| Cases split by effort | 1 (case 4) | claude-r1, claude-hi-r1 |
| Cases missed at both efforts | 1 (case 3) | claude-r1, claude-hi-r1 |
| Cases 7 and 8 with the tracker carried by flows | 2 of 2; 11 of 11 carried rows kept; ids continued; 0 duplicates (by the person: 2 of 2; 12 of 12; ids continued; 0 duplicates) | mcsf-r2; mcs-r2 |
| Owner misses | 0 | claude-r1, claude-r2; claude-hi-r1, claude-hi-r2; gpt-r1, gpt-r2; gem-r1, gem-r2; mcs-r1, mcs-r2; mcsf-r1, mcsf-r2 |
| Attempts not counted | 6 | claude-r1-try1, claude-r1-try2, claude-r2-try1, claude-r2-try2, mcsf-r1-try1, mcsf-r1-try2 |
