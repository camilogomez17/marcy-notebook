Start with a passing baseline, then follow one booking end to end.

## Set up the case study

Follow README.md to install dependencies. Run commands from the repository root. The walkthrough expects 40 passing tests on the untouched starter snapshot. Record your actual baseline before editing.

```bash
git status --short
pytest
python3 src/main.py
```

## Book one ticket through the menu

Start in src/menu.py and follow the booking branch through venue.book() to Reservation.__init__(). Write down every call in order, including any helpers you observe. For each call, record the input, return value, and any state it changes.

Open src/venue.py and identify the checks that run before the Reservation is created. Open src/menu.py and trace the booking refusal from the raise to the except ValueError handler. Repeat for every try block in the menu.

## Compare code with DESIGN.md

Pick a class from section 2. Locate each listed attribute and method in src/. Note omissions or stale names and point to the lines that prove them.

## Keep experiments isolated

Check git diff before an experiment. If a tracked file contains only your temporary edit, restore that file after the run. git restore discards its unstaged changes. Preserve your Workshop fix for Investigation 7 and keep any unrelated work.

```bash
git diff -- src/reservation.py
git restore -- src/reservation.py
```

## Evidence to collect

Menu handler > booking call > guards > Reservation constructor > data update > menu output. Write the exact helper names and line numbers from your copy.
