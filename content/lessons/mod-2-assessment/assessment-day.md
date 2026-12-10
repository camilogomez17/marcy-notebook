Turn each rubric row into something you can show in code, tests, or DESIGN.md.

## Walkthrough

1. Read the ticket and rubric. Underline required methods, return values, refusals, messages, and deliverables. Check README.md, DESIGN.md, and the starter suite.
2. Find the existing entry point and trace it into the owning class. Write an allowed example, a boundary example, and a refused example before you implement.
3. Make a focused change using the existing patterns. Run a targeted test, then exercise the path from the menu when the ticket changes the user flow.
4. Check refused inputs and actions for both ValueError and preserved state. Run the full suite and update the diagram, supported rules, and design critique.
5. Review git status, git diff, and git diff --cached. Stage the needed source, tests, and documentation. Commit working code and verify the committed files.

## Rubric checklist

Classes and methods | Subclass, reuse parent logic, override the variation, instantiate the right subtype, expose a property, dispatch polymorphically, and return results.

Refusals | Guard bad values and actions at the right boundary. Validate initial values, explain the error, and prove no state changed.

Existing code | Reuse helpers and follow current patterns. Verify old behavior with the existing tests.

Decorators | Write one shared guard, apply it wherever required, and remove duplicate checks.

Testing | Test your own rules and refusals. Check preservation and name tests for the behavior they prove.

Design | Update the UML, describe ownership and actions, document allowed and refused behavior, and critique one weakness with a concrete improvement.

Craft | Use clear names and messages. Commit all required files so the branch can be run from a fresh checkout.

Sources: assessmentGuide.txt, investigations 1-8. Mod 2 Project_Assessment Skills Assessed.pdf, pages 1-5. Exact starter behavior can be confirmed in the repository alongside the walkthrough.
