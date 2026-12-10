Validate before mutating state, especially when several objects are involved.

## Trace Venue.book()

Read src/venue.py. Mark every line that reads or checks a rule, creates a reservation, or updates venue data. On a sold-out example, stop at the line that raises and list everything that should still equal its pre-call value.

Find test_booking_a_sold_out_event_is_refused_and_changes_nothing. Identify its exception assertion and its post-refusal assertion. For mutable lists, capture a snapshot such as list(reservations) before the action. A second reference to the same list will reflect later mutations.

## Split refund rules by ownership

Venue.refund(reservation, today) checks timing eligibility and delegates the state transition to Reservation.refund(). Reservation guards its own status. From the menu, call the coordinator so both guards run. Explain which rule is skipped by calling the reservation directly and locate DESIGN.md section 6's reasoning.

## Test a before-and-after scenario

Arrange a paid reservation outside the permitted refund window. Record its status and any venue-level data affected by a refund. Attempt the refund through Venue, expect ValueError, and compare the saved state. Then use a fresh reservation and an eligible date to exercise the allowed route.

## Debugging question

Suppose book() creates or appends a reservation, then discovers that the event is sold out. What data can be left behind? Which checks can be performed before the first mutation?
