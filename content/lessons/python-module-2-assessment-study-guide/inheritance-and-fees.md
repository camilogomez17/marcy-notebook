## Run controlled experiments

Write your prediction before each experiment. Include the error or result you expect and the test that would expose it. Change one thing, run the smallest relevant check, observe the result, and explain it. Read a traceback from the error message upward to the first relevant project line. Review your diff before restoring a temporary edit so you keep earlier fixes and unrelated work.

## Riverside investigations 2 and 3

Read `src/events.py`. For one screening object, map the methods it defines and the ones it inherits. Predict what disappears when a concert skips parent initialization. Then predict how a screening resolves its refund policy if its override is temporarily removed. After each experiment, restore only the temporary change. Compare a concert's call to the inherited price with direct access to the base price, and explain what happens if the shared price calculation changes.

Next, trace one capacity update from public assignment to the backing field. Predict which checks pass if the setter writes before validating. Try the walkthrough's negative workshop fee and explain its effect on the quoted price. Use the existing capacity property as a model for refusing a negative materials fee. Keep your targeted fee fix for the testing investigation.

## What to carry forward

Record one example where reading method lookup explained a result and one where checking the exception alone could miss a bug. Distinguish the behavior you observed in the starter from the behavior required by your assessment ticket.
