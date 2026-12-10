## Riverside investigations 4 and 5

Find the price-listing loop in `src/menu.py`. For each object in the mixed pricing test, write the event type, price implementation selected by Python, base price, and any additional fee. Trace the four expected results in order. Read the shared contract in `DESIGN.md` and predict what will happen if an object lacks a required operation.

For the sold-out menu exercise, locate the existing event query and availability methods. Plan how the new option fits the current display and dispatch logic, including the Exit option. Try an event with no seats, an event with seats, and a venue with no sold-out events.

Read `requires_paid` in `src/reservation.py`. Point to the original method, where the wrapper receives the instance, and the line that decides whether the original action can run. Predict what removing the decorator from one method changes. Then predict what forgetting to return the wrapper changes. Confirm each prediction and restore the experiments.

## Build a transition table

Create one row each for reserved, paid, checked in, and refunded. Add columns for pay, check in, and refund. Fill in the resulting status or refusal using the method bodies and their guards. Record the venue's time-window policy separately, because it is a second condition on the refund path.
