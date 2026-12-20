# Rules, mistakes and messages (EN) — pair: 15-rules-and-mistakes.ar.md

**Verdict:** a rule is complete when the document says what happens to the person who breaks it. Write each rule with one believable mistake and the exact correction the system gives, and the test case is already written.

## Write three things for every rule
| Part | Question it answers | Example |
|---|---|---|
| The rule | What must be true? | The end date is after the start date |
| The believable mistake | What will a real person enter? | The two dates swapped |
| The correction | Where does the message appear, and what does it say? | Under "End date": "The end date must be after the start date" |

Use it in `srs`, `frs` and `brd` (business rules, field tables), and copy the row into `test-cases`: the mistake is the test data, the correction is the expected result.

## Mistakes worth a row
One digit short or long · a space before or after · Arabic digits for Latin ones · an end before the start · a date in the future where only the past is valid · zero or a negative quantity · the same record twice · the right value in the neighbouring field · a real licence that belongs to someone else · a file with the right name and the wrong type · pressing the button twice.

## What a good correction has
1. It is at the field, not only at the top of the page.
2. It says what is wrong and how to fix it, with no code.
3. It appears before sending whenever the screen can know.
4. Nothing else the person typed is lost.

## Evidence still comes first
The message is read from the system or given by the owner, never invented (house rule 5). When nobody knows it, the cell holds an open question. Word it as your best guess, so it is quick to correct: "We read it as: a licence in another company's name is refused at the licence field. Is that right?" A guess is marked as a question until someone confirms it.
