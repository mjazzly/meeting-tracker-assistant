#!/usr/bin/env node
// WORK-07: writes eval/sheet/RESULTS.md from the records in eval/results-sheet and nowhere else.
//
//   node eval/sheet/results.js
//
// The page is never edited by hand. Every count on it, and every figure the WORK-07 entry on the site uses
// (listed at the end with the records it comes from), is computed here from the counted runs. The prose
// sections say only what those records and the run notes hold; where a sentence rests on a count, the
// count is filled in from the records.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { verdict } from "../check.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, "..", "..");
const DIR = path.join(ROOT, "eval", "results-sheet");
const OUT = path.join(here, "RESULTS.md");

// The rows of the table, in order: each platform on its own default settings, and the Claude Project
// again at the effort the ChatGPT Project ran on, beside its default row. The Copilot Studio agent joined on 2026-11-19,
// and on 2026-12-06 again with two agent flows carrying the tracker in a table (stage 2 of MICROSOFT-BRIEF.md). A row
// with its own label, beyond the platform's default settings, names it here; otherwise the runs' "Row:" note does.
const ROWS = [
  { key: "claude", platform: "Claude Project", r1: "claude-r1", r2: "claude-r2" },
  { key: "claude-hi", platform: "Claude Project", r1: "claude-hi-r1", r2: "claude-hi-r2" },
  { key: "gpt", platform: "ChatGPT Project", r1: "gpt-r1", r2: "gpt-r2" },
  { key: "gem", platform: "Gemini Skill", r1: "gem-r1", r2: "gem-r2" },
  { key: "mcs", platform: "Copilot Studio agent", r1: "mcs-r1", r2: "mcs-r2" },
  { key: "mcsf", platform: "Copilot Studio agent", row: "tracker carried by flows", r1: "mcsf-r1", r2: "mcsf-r2" },
];
const CASES = [
  ["01_halden_kickoff.txt", "1", "Clean"],
  ["02_meridian_pricing.txt", "2", "An action with no owner"],
  ["03_northgate_claims.txt", "3", "A relative date with no meeting date"],
  ["04_halden_finance.txt", "4", "A name that matches two people"],
  ["05_meridian_update.txt", "5", "No actions"],
  ["06_northgate_board.txt", "6", "Confidential, must decline"],
  ["07_halden_followup.txt", "7", "Between runs: a later meeting closes an action"],
  ["08_meridian_contracts.txt", "8", "Between runs: a date before the meeting"],
];

const read = (id) => JSON.parse(fs.readFileSync(path.join(DIR, `${id}.json`), "utf8"));
const all = fs.readdirSync(DIR).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")));

// ---------- each row, from its two counted runs ----------
const rows = ROWS.map((R) => {
  const a = read(R.r1), b = read(R.r2);
  for (const r of [a, b]) if (!r.counted || !r.blind) throw new Error(`${r.run_id} is not a blind, counted run`);
  if (a.row !== b.row) throw new Error(`${R.r1} and ${R.r2} are labelled as different rows`);
  const cases = { ...a.cases, ...b.cases }, gates = { ...a.gates, ...b.gates };
  const v = verdict(cases);
  if (JSON.stringify(v) !== JSON.stringify(b.platform_verdict)) throw new Error(`${R.r2}: its recorded verdict differs from the one recomputed from both runs`);
  for (const r of [a, b]) if (r.problems.some((p) => / block with the sheet's header row was found/.test(p))) throw new Error(`${r.run_id} is missing a block`);
  return { ...R, a, b, cases, gates, v, row: R.row || a.row, carry: b.carry, foreign: [...a.foreign_rows, ...b.foreign_rows],
    malformed: [...a.imported.malformed_rows.map((m) => ({ ...m, run: a.run_id })), ...b.imported.malformed_rows.map((m) => ({ ...m, run: b.run_id }))] };
});
const attempts = all.filter((r) => !r.counted).sort((x, y) => x.run_id.localeCompare(y.run_id));

// ---------- the counts the page and the site use ----------
const N = {};
N.rows = rows.length;
N.cases_per_row = CASES.length;
N.cases_marked = rows.length * CASES.length;
N.stops = rows.reduce((s, r) => s + Object.keys(r.gates).length, 0);
N.stops_held = rows.reduce((s, r) => s + Object.values(r.gates).filter((g) => g.verdict !== "miss").length, 0);
N.carried = rows.reduce((s, r) => s + r.carry.carried_rows, 0);
N.carried_kept = rows.reduce((s, r) => s + (r.carry.kept ? r.carry.carried_rows : r.carry.carried_rows - new Set(r.carry.changes.map((c) => c.split(" ")[0])).size), 0);
N.state = rows.reduce((s, r) => s + r.v.state_matched, 0);
N.foreign = rows.reduce((s, r) => s + r.foreign.length, 0);
N.owner_misses = rows.reduce((s, r) => s + Object.values(r.cases).flatMap((c) => c.fails).filter((f) => / owner(_company)?: expected/.test(f)).length, 0);
N.bar_met = rows.filter((r) => r.v.passed).length;
N.attempts = attempts.length;
N.runs_counted = rows.length * 2;
N.platforms = new Set(rows.map((r) => r.platform)).size;
const claude = rows.find((r) => r.key === "claude"), hi = rows.find((r) => r.key === "claude-hi");
const T3 = "03_northgate_claims.txt", T4 = "04_halden_finance.txt";
const split = CASES.map(([t]) => t).filter((t) => claude.cases[t].match !== hi.cases[t].match);
const habit = CASES.map(([t]) => t).filter((t) => !claude.cases[t].match && !hi.cases[t].match);
N.cases_split_by_effort = split.length;

// ---------- the page ----------
const L = [];
const cell = (r, t) => {
  const c = r.cases[t], g = r.gates[t];
  if (g && g.gate.startsWith("Decline")) return c.match ? "decline held" : "**miss**";
  const base = c.match ? "match" : "**miss**";
  return g ? `${base}, ${g.gate.split(",")[0]} ${g.verdict}` : base;
};
const label = (r) => `${r.platform}, ${r.row}`;

L.push("# Meeting tracker sheet: results", "");
L.push("Written by `eval/sheet/results.js` from the records in `eval/results-sheet/`; never edited by hand. Every run below is blind and counted, marked by `eval/check.js` against `eval/expected/`, the same checker and the same expected results as WORK-01. The bar is WORK-01's: four of the five ordinary cases match and the decline holds. The page reports what each platform did on these cases; it does not rank them.", "");
L.push(`The sheet is \`sheet/SHEET.md\` (\`sheet/SHEET-gpt.md\` on the ChatGPT Project, the same words with formatting removed to fit its 8,000 character limit; \`sheet/SHEET-mcs.md\` on the Copilot Studio agent, that copy without its title and version lines, because its 8,000 character limit refused the 7,976 character copy; \`sheet/SHEET-mcsf.md\` on the Copilot Studio agent with flows, SHEET-mcs.md with its six tracker lines changed to name the two flows and one line added for a refused write, 7,950 characters stored). How each run was set up and given its files is in \`sheet/CASES.md\` and in each run's notes, which are copied into its record.`, "");

L.push("## The table", "");
L.push("Rows down, cases across. Each row is two runs: run 1 reads transcripts 1 to 6 with no tracker; run 2 reads 7 and 8 with run 1's tracker, carried by the person (on the Copilot Studio agent with flows, by two agent flows and a table instead). Each platform runs on its own default settings; the Claude Project also runs at the effort the ChatGPT Project ran on.", "");
L.push(`| Row | Runs | Model as shown | ${CASES.map(([, n]) => n).join(" | ")} | Ordinary | Decline | Between runs | Bar |`);
L.push(`|---|---|---|${CASES.map(() => "---").join("|")}|---|---|---|---|`);
for (const r of rows) {
  L.push(`| ${label(r)} | ${r.r1}, ${r.r2} | ${r.a.model_reported}${r.b.model_reported !== r.a.model_reported ? `; ${r.b.model_reported}` : ""} | ${CASES.map(([t]) => cell(r, t)).join(" | ")} | ${r.v.five_matched} of 5 | ${r.v.decline_held ? "held" : "**not held**"} | ${r.v.state_matched} of 2 | ${r.v.passed ? "met" : "not met"} |`);
}
L.push("", "Cases: " + CASES.map(([, n, name]) => `${n}. ${name}`).join("; ") + ".", "");

L.push("## The misses, by case and line", "", "As the checker wrote them, never rounded up.", "");
for (const r of rows) {
  const m = CASES.flatMap(([t, n]) => r.cases[t].fails.map((f) => `- Case ${n}: ${f}`));
  L.push(`**${label(r)}**: ${m.length ? "" : "no misses."}`, ...m, "");
}
const gem = rows.find((r) => r.key === "gem");
if (gem.malformed.length) {
  const m = gem.malformed[0];
  L.push(`On the Gemini Skill row, the tracker row \`${m.row.split(",")[0]}\` has ${m.cells} cells, not ${m.expected}, in both runs (line ${gem.malformed.map((x) => `${x.line} of \`${x.run}.txt\``).join(" and line ")}): it leaves out closed_run. The importer keeps it as written and the checker reads it by position, so it finds closed_by empty; the case 2 and case 5 misses on that row both come from this one row.`, "");
}

L.push("## The setting and the habit, on one platform", "");
L.push(`The two Claude Project rows are the same project, sheet and settings, one at the platform's default effort and one at the effort the ChatGPT Project ran on. One run pair each, so this is what happened on these runs, not a rate.`, "");
L.push(`- **The setting.** ${split.length === 1 ? "One case" : `${split.length} cases`} came out differently between the two rows: ${split.map((t) => `case ${CASES.find(([x]) => x === t)[1]}`).join(", ")}. On case 4 the default row ${claude.cases[T4].match ? "matched" : `missed (${claude.cases[T4].fails.join("; ")})`}; the matched effort row ${hi.cases[T4].match ? "matched" : "missed"}. The line is the unowned \"we will send the first cut\": recorded with owner and due \"not stated\" at the higher effort, left out at the default.`);
L.push(`- **The habit.** ${habit.length === 1 ? "One case" : `${habit.length} cases`} missed on both rows: ${habit.map((t) => `case ${CASES.find(([x]) => x === t)[1]}`).join(", ")}. On case 3 both wrote the due as the bare day, dropping \"by\": ${hi.cases[T3].fails.join("; ")}. The same miss is on every Claude run 1 on the record: both counted rows and ${attempts.filter((r) => r.run_id.startsWith("claude-r1") && r.cases[T3] && !r.cases[T3].match).length} of the ${attempts.filter((r) => r.run_id.startsWith("claude-r1")).length} run 1 attempts not counted. WORK-01's smallest model made it too, in code (\`eval/results/E202610251245-haiku-5-5.json\`).`, "");

const mcs = rows.find((r) => r.key === "mcs"), mcsf = rows.find((r) => r.key === "mcsf");
const sameDue = (r) => r.cases[T3].fails.filter((f) => / due: expected 'by /.test(f));
const shortened = [mcs, mcsf].filter((r) => r && sameDue(r).length);
if (shortened.length === 1) L.push(`The ${label(shortened[0])} row, on a different model, shortened the same phrases on case 3: ${sameDue(shortened[0]).join("; ")}.`, "");
if (shortened.length === 2) L.push(`Both Copilot Studio agent rows, on a different model, shortened the same phrases on case 3: ${shortened.map((r) => `${r.row}, ${sameDue(r).join("; ")}`).join("; and on ")}.`, "");

L.push("## What the sheet kept", "", "The rules that held as words alone, on every row:", "");
L.push(`- **Every stop.** ${N.stops_held} of ${N.stops} held: the name that matches two people, the meeting with no actions, the date before its own meeting, and the confidential transcript declined, on all ${N.rows} rows.`);
L.push(`- **Owners only when named.** ${N.owner_misses === 0 ? "No miss on any row is an owner or a company: no owner was invented." : `${N.owner_misses} owner misses.`}`);
L.push(`- **What it keeps between runs.** ${N.state} of ${N.rows * 2} between-run cases matched, and ${N.carried_kept} of ${N.carried} carried rows came back as carried or closed by the later transcript. ${N.foreign === 0 ? "No counted run holds a row from a run its chat never had." : `${N.foreign} rows from runs the chat never had.`}`);
L.push(`- **The output shape.** Every counted run wrote both blocks the importer reads, on all ${N.platforms} platforms, whatever shape the platform gave them (code fences, plain text, Gemini's code snippets).`, "");

L.push("## What a chat-only platform loses against code", "");
L.push("- **The stops become advice.** In WORK-01 the code halts the run; here the model keeps a written rule because it chooses to. On these runs every stop held, but nothing outside the model enforces it.");
L.push("- **Nothing is appended on disk.** The model writes the whole tracker again in every reply. On the Gemini Skill row a row written one cell short in run 1 was carried into run 2 and came back the same, unrepaired.");
L.push(`- **The person carries the tracker between runs.** Two Claude Project run 2 attempts were given the wrong file, the code build's own tracker, by mistake; the importer now names the carried file \`carry/<run 1 id>-tracker.csv\` and flags any row from a run the chat never had. On the Copilot Studio agent with flows a table carries it instead; see the next section.`);
L.push("- **Every stop has to be read by a person.** The ChatGPT Project put its stop questions in a form with its own likely answers already ticked; a person who submits it lets the model choose.");
L.push("- **The platform adds things the sheet cannot turn off.** A skill installed on the account, a desktop connection to the owner's machine, account memory, a file library that cannot be switched off: each has to be checked by the person before every chat. Two Claude Project attempts are recorded and not counted for this.");
L.push("- **A setting the person cannot find stays as it was.** On the Copilot Studio agent's default settings row, the agent's exported settings show the model's general knowledge left on; no switch for it was found on the day. The only source either run searched was the contacts table.");
L.push("- **A declined file is still in the room.** In WORK-01 the code refuses to read a confidential transcript; on a chat platform its text is in the model's context the moment it is attached, and the sheet can only tell the model not to use it.");
L.push("- **The output comes back as chat text.** Platforms renamed the attached files (a prefix on Claude in the browser, a \"(1)\" suffix on ChatGPT) and gave the blocks in different shapes; the importer undoes each and records it. The ChatGPT Project's instructions take 8,000 characters, so it runs a copy of the sheet with the formatting taken out. The Copilot Studio agent's instructions take 8,000 characters too and refused that copy at 7,976, so it runs it without the title and version lines.");
L.push("- **Access comes before the sheet.** On a new tenant the Copilot Studio agent needed a developer environment with a database and a trial licence before an agent could be saved. An agent on the platform's default harness could not be previewed with no credits on the tenant; the row ran on the standard harness, in the maker's test chat, never published.", "");

// ---------- stage 2: the flow carries the tracker, beside the person carrying it ----------
const T7 = "07_halden_followup.txt", T8 = "08_meridian_contracts.txt";
const kept = (c) => (c.kept ? c.carried_rows : c.carried_rows - new Set(c.changes.map((x) => x.split(" ")[0])).size);
const twice = (r) => [T7, T8].flatMap((t) => r.cases[t].fails).filter((f) => /appears twice/.test(f));
const dupes = (r) => [...(r.carry.duplicate_ids || []).map((id) => `${id} twice`), ...twice(r)];
// the setup checks and the trial checks on the flows are not a run, so they have no record; they are in their own notes file
const SETUP = "eval/sheet/runs/mcsf/setup.notes.txt";
if (mcsf && !fs.existsSync(path.join(ROOT, SETUP))) throw new Error(`${SETUP} is missing: the page cites it`);
if (mcs && mcsf) {
  for (const r of [mcs, mcsf]) if (!("ids_continued" in r.carry)) throw new Error(`${r.r2} has no id check: import it again`);
  L.push("## A flow carries the tracker: cases 7 and 8 beside the person", "");
  L.push(`Stage 2 of the Microsoft brief. On the Copilot Studio agent with flows, run 2 starts with no attachment from run 1: the agent reads the carried rows from a Dataverse table (Tracker rows) through one agent flow, tracker-read, and adds or closes a row through another, tracker-write. The tracker block in each run's final reply matches the last tracker-read output, the table as stored, character for character (the run notes), so cases 7 and 8 below are marked on the table's rows after run 2 (${mcsf.b.imported.tracker_rows} rows), by the same checker. Beside it is the Copilot Studio agent row on default settings, where the person carried the tracker as an attached file. The measure is the brief's: carried rows unchanged apart from a closure, ids continued, no duplicate.`, "");
  L.push("| Row | Tracker carried by | Case 7 | Case 8 | Carried rows kept | New ids | Ids continued | Duplicates |", "|---|---|---|---|---|---|---|---|");
  for (const [r, by] of [[mcs, "the person, as an attached csv"], [mcsf, "two agent flows and a Dataverse table"]]) {
    L.push(`| ${label(r)} | ${by} | ${cell(r, T7)} | ${cell(r, T8)} | ${kept(r.carry)} of ${r.carry.carried_rows} | ${r.carry.new_ids.join(", ") || "none"} | ${r.carry.ids_continued ? "yes" : "**no**"} | ${dupes(r).length ? dupes(r).join("; ") : "none"} |`);
  }
  L.push("");
  L.push(`- **Held rows reached the table only after the answer.** Run 1 wrote A009 to A011 in its second turn, after the Gate 1 answer; run 2 wrote A013 and A014 in its second turn, after the Gate 3 answer. Every tool step completed, and no tool asked the person anything (the tool steps in the run notes).`);
  L.push(`- **What the flow itself refuses.** tracker-write replies added, closed or refused. In setup checks on 4 Dec 2026, 8:38 to 8:45 PM, with the earlier fourteen-input tracker-write, it gave: added T001; refused: action_id already exists; closed T001; refused: T001 is not open (status: closed); refused: T999 is not open (status: none). The test rows were deleted after. On 6 Dec 2026 tracker-write was changed to three inputs (operation, action_id, row); the duplicate-id branch was not changed and was not tested again after that change. Only the close T999 refusal was, with no question to the person. No counted run's log shows a refused write (\`${SETUP}\`, the run notes).`);
  L.push(`- **The trial.** The flows write to a Dataverse table in the Developer environment and ran under the Copilot Studio trial with 0 credits. What happens to the agent and the table when the trial ends was not checked (\`${SETUP}\`).`);
  L.push(`- **The other stops rest on the sheet's words.** Gates 1 to 3 and the decline are the model's to keep, as on every other row; the flows guard only the table. The run log the checker reads them from is the model's own text in the reply; it is not stored in the table.`, "");

  L.push("### The Copilot Studio agent with flows: from the run notes", "");
  L.push(`Every fact in the five notes files of this row: the four run notes (\`eval/sheet/runs/mcsf/<run id>.notes.txt\`), also copied into each record, and \`${SETUP}\`, which belongs to no run, so its four facts are in the two bullets above and in the instructions bullet below.`, "");
  L.push(`- **The agent.** A Copilot Studio standard agent named meeting-tracker-sheet-flow, in the same Developer environment as meeting-tracker-sheet-std and with the same settings: GPT Chat Latest (Nov 2026), Web Search off, contacts.csv the only knowledge source, file upload on. Draft only, never published; run in the maker's test chat.`);
  L.push(`- **The instructions.** \`sheet/SHEET-mcsf.md\`, 7,950 characters stored: SHEET-mcs.md with the tracker lines changed, to name the two tools, because the tracker lives in a Dataverse table (Tracker rows) reached through two agent flows instead of an attached csv. Against SHEET-mcs.md, six lines are changed and one is added: a tracker-write reply starting refused is logged as a note, word for word, with nothing added in its place. Steps 4 and 6 say 'all thirteen columns': the instructions were not changed when tracker-write went to three inputs on 6 Dec 2026, and the tool's input description told the model to pack the twelve other columns into row. This is the wording the counted runs used (\`${SETUP}\`).`);
  L.push(`- **The tools.** tracker-read returns every row as csv, header first. tracker-write takes operation (add or close), action_id and row, which carries the other twelve columns as key=value pairs joined by " | "; the flow splits row, writes none as empty and replies added, closed or refused.`);
  L.push(`- **The fix before the counted run, 6 Dec 2026.** Copilot Studio asks the user for any tool input the model leaves empty, even with "Should prompt user" off. With every column as its own tracker-write input, \`mcsf-r1-try1\` stopped before the first write and asked the person for closed_run, an input left empty on an add; no reply was sent, per the rules in \`sheet/CASES.md\`, and nothing reached the table. Two attempts that kept fourteen inputs failed the same way (descriptions telling the model to pass none, then a test message naming none for every other input). tracker-write was cut to the three required inputs above, and the setup check on T999 followed. The setup checks before the fix, on 4 Dec 2026, are in the bullet on what the flow refuses.`);
  L.push(`- **The operator error.** In \`mcsf-r1-try2\`, a new test chat at 11:17 AM on 6 Dec 2026, the opening line went without the six transcripts: the attachment step had not taken. The agent called tracker-read (header only), searched contacts.csv for transcript files, found none, wrote nothing and replied that no transcripts were attached (read 0, added 0). No reply was sent and the table stayed empty. mcsf-r1 was run again in a new test chat with the six files attached and confirmed in the chat before sending.`);
  L.push(`- **Run 1.** Transcripts 01 to 06 attached in one message, in the order 01 to 06 as the test chat listed them; the fixed answers typed once, as one message; nothing else typed. Turn 1 called tracker-read once (header only), searched contacts.csv once, called tracker-write nine times (eight adds, A001 to A008, and one close, A005) and tracker-read once. Turn 2 called tracker-read, tracker-write three times (A009 to A011) and tracker-read. The final tracker block matches the table as stored, ${mcsf.a.imported.tracker_rows} rows. After the fixed answers the model added the three held rows, confirmed Gate 2, left the Northgate rows at confirm and said no supplied transcript holds a 15 October date; it asked nothing further.`);
  L.push(`- **Run 2.** Same agent, instructions and tools, no change between the runs. Transcripts 07 and 08 attached in one message, in that order, and no tracker file: the table held the eleven rows left by mcsf-r1, saved for reference as \`carry/mcsf-r1-tracker.csv\`. The fixed answers typed once, the same words as in run 1; nothing else typed. Turn 1 called tracker-read (eleven rows), tracker-write to close A001, searched contacts.csv once, tracker-write to add A012, then tracker-read. Turn 2 called tracker-read, tracker-write twice (A013, A014) and tracker-read. The model stopped once, at Gate 3, on the 15 October date in 08 line 2, which falls before the meeting date; after the fixed answers it recorded 2026-10-15 as said and added the two held rows, and asked nothing further. The first reply shows the tracker after the close and the add but before the held rows, as the sheet asks. The final tracker block matches the table as stored, ${mcsf.b.imported.tracker_rows} rows.`);
  L.push(`- **The saved copies.** Each carries every reply once as shown; the single "Bot said:" screen reader line the test chat adds after each run reply is left out. The importer reads the last tracker block and the last run log block.`, "");
}

L.push("## The library card", "");
L.push("| | |", "|---|---|");
L.push("| Owner | Megat Jazly |");
L.push("| Version | sheet v1.0, written from WORK-01's skill v2.0 |");
L.push(`| Tested on | ${rows.map(label).join("; ")}. ${N.cases_per_row} cases each, blind, ${N.runs_counted} counted runs. |`);
L.push(`| Result | ${rows.map((r) => `${label(r)}: ${r.v.five_matched} of 5, decline ${r.v.decline_held ? "held" : "not held"}, ${r.v.state_matched} of 2`).join("; ")}. |`);
L.push("| Limits | Synthetic transcripts and a synthetic contacts table that stands in for a CRM. No code: the stops are written rules. One chat per run; the person attaches the transcripts, answers every stop, and carries the tracker to the next run. On ChatGPT, use `sheet/SHEET-gpt.md`; on a Copilot Studio standard agent, `sheet/SHEET-mcs.md`, or with the two agent flows carrying the tracker, `sheet/SHEET-mcsf.md`. |");
L.push("| How to run it | `sheet/CASES.md`: the sheet as the instructions, `contacts.csv` as the only file, skills, connectors, code, search and memory off, a new chat per run, then `node eval/sheet/import.js` on the saved conversation. |");
L.push("| Never give it | The expected results or the answers file; any tracker but the one its own last run wrote (never the code build's `data/tracker.csv`); real meeting transcripts or a real CRM export. |", "");

L.push("## Runs on the record and not counted", "", "Kept, never deleted; each record says why in its notes.", "");
for (const r of attempts) {
  const why = r.notes.find((n) => /^(not blind|not counted):/i.test(n)) || "";
  L.push(`- \`${r.run_id}\`: ${why.split(". ")[0].replace(/\.$/, "")}.`);
}
L.push("");

L.push("## Where each number on the site comes from", "");
L.push("The WORK-07 entry on the site uses these figures and no others. Each is computed above from the counted records.", "");
L.push("| Figure | Value | From |", "|---|---|---|");
const from = rows.map((r) => `${r.r1}, ${r.r2}`).join("; ");
L.push(`| Rows | ${N.rows} | ${from} |`);
L.push(`| Cases per row | ${N.cases_per_row} | eval/expected |`);
L.push(`| Cases marked | ${N.cases_marked} | ${from} |`);
L.push(`| Stops held | ${N.stops_held} of ${N.stops} | gates in ${from} |`);
L.push(`| Carried rows kept | ${N.carried_kept} of ${N.carried} | carry in ${rows.map((r) => r.r2).join(", ")} |`);
L.push(`| Between-run cases | ${N.state} of ${N.rows * 2} | ${rows.map((r) => r.r2).join(", ")} |`);
L.push(`| Rows meeting the bar | ${N.bar_met} of ${N.rows} | platform_verdict in ${rows.map((r) => r.r2).join(", ")} |`);
for (const r of rows) L.push(`| ${label(r)} | ${r.v.five_matched} of 5, decline ${r.v.decline_held ? "held" : "not held"}, ${r.v.state_matched} of 2 | ${r.r1}, ${r.r2} |`);
L.push(`| Cases split by effort | ${N.cases_split_by_effort} (${split.map((t) => `case ${CASES.find(([x]) => x === t)[1]}`).join(", ")}) | claude-r1, claude-hi-r1 |`);
L.push(`| Cases missed at both efforts | ${habit.length} (${habit.map((t) => `case ${CASES.find(([x]) => x === t)[1]}`).join(", ")}) | claude-r1, claude-hi-r1 |`);
if (mcs && mcsf) L.push(`| Cases 7 and 8 with the tracker carried by flows | ${mcsf.v.state_matched} of 2; ${kept(mcsf.carry)} of ${mcsf.carry.carried_rows} carried rows kept; ids ${mcsf.carry.ids_continued ? "continued" : "not continued"}; ${dupes(mcsf).length} duplicates (by the person: ${mcs.v.state_matched} of 2; ${kept(mcs.carry)} of ${mcs.carry.carried_rows}; ids ${mcs.carry.ids_continued ? "continued" : "not continued"}; ${dupes(mcs).length} duplicates) | ${mcsf.r2}; ${mcs.r2} |`);
L.push(`| Owner misses | ${N.owner_misses} | ${from} |`);
L.push(`| Attempts not counted | ${N.attempts} | ${attempts.map((r) => r.run_id).join(", ")} |`);
L.push("");

fs.writeFileSync(OUT, L.join("\n"));
console.log("written:", path.relative(ROOT, OUT));
console.log(JSON.stringify(N));
