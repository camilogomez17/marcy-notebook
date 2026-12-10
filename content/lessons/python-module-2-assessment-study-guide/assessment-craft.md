## Turn the ticket into evidence

The skills PDF describes what you can be asked to demonstrate. The actual ticket and its rubric tell you which requirements apply to your change. Before editing, write one valid example, one boundary example, and one refusal when applicable. Note what each caller should get back or see and how you will verify each case.

| Skill group | Evidence to look for in your work |
| --- | --- |
| Classes and methods | Correct concrete instances, shared parent behavior, deliberate overrides, a property where required, shared method calls, and returned results |
| Refusals | Constructor validation, correct exceptions and messages, and no mutation after refusal |
| Existing code | A reused helper or pattern and verification of an old workflow |
| Decorators | One shared wrapper applied wherever the same guard is needed |
| Testing | Named tests for your own rules, including exception and state checks |
| Design | A current diagram, ownership and rule descriptions, and a concrete critique |
| Craft | Clear names and messages, passing checks, and a commit with all required files |

## Make your changes understandable

Use names that communicate intent. `seats_left` tells a reader what a query returns. A message explaining that an event is sold out gives a caller more to work with than a generic invalid-input message. Avoid unrelated edits so each change is easy to trace back to the ticket.

Run the documented checks. Review the staged diff and verify that it includes the required source, tests, and design documentation. If a test relies on an untracked fixture or an unstaged edit, somebody checking out the commit will not have the same working project. Commit the files needed to reproduce the result.

**Source:** *Mod 2 Project — Assessment Skills Assessed*, pages 1–5.
