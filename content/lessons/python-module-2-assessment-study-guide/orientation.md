## First pass through any unfamiliar repository

Read the ticket and the setup section of the README. Identify the app's entry point, its main modules, the test command, and where the design is documented. Run the full test suite once before edits. Record any failures so you can distinguish existing behavior from a regression you introduce.

## Riverside investigation 1

The walkthrough expects 40 passing tests on its untouched starter snapshot. Start the application as directed by its README and book one ticket. Beginning in `src/menu.py`, trace calls in order until you reach the reservation initializer.

For every step, write the file and method, the values that went in, what was returned or raised, and which fields changed. Repeat the trace for a refused booking. Find the line where the venue raises and the line where the menu catches the exception. Compare one actual class with section 2 of `DESIGN.md`, noting any field or method the diagram omits.

## What to carry forward

Keep a short map of the entry point, the coordinator, the object that owns the rule, and the relevant tests. Explain the path to a partner if possible. If you cannot account for one call or mutation, follow it before choosing where to edit.
