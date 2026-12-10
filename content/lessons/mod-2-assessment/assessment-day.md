## Prove the change works through the entry point

Run focused tests on the rule you changed, then run the full suite and exercise the actual workflow. Read fixtures to learn how each test's objects are constructed and which state is fresh. Pair each meaningful refusal with a check of the state it must preserve.

**Riverside field exercise.** Find tests that already use `pytest.raises` and identify which also prove the prior data survives. After writing tests for the workshop fee, temporarily isolate or remove only your validation fix and confirm the new tests detect the missing behavior. Reapply the fix and rerun the tests.

## Update the design and review the commit

Update diagrams and documentation from the implementation. Record who owns each rule and what success and refusal do. Check lines in the design against the actual code, including whether a value is copied at creation or read live and whether collections have one owner or several.

Review the staged diff against the ticket and rubric. A complete handoff should let another person set up the repo, run the tests, follow the changed entry point, and understand why the design enforces the requested rules.
