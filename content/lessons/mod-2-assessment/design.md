Make DESIGN.md match the code that actually runs.

## Update the class diagram

For each affected class, list stored data and public actions. Draw inheritance from each event subtype to Event. In UML the hollow triangle points toward the parent. Draw associations for references or collections verified in code, and add multiplicities only when you can justify them.

```text
Event <|-- Concert
Event <|-- Workshop
Event <|-- Screening
Venue --> Reservation
```

This excerpt shows inheritance and one coordinator association. Complete it from the actual code and update any methods or properties you add.

## Explain ownership and behavior

For each strategy in DESIGN.md section 5, write its name, the class using it, and a specific code line. Document allowed actions and refusals with their governing class. Include the reservation status rules and the separate refund-window check.

Find the test that demonstrates why Reservation stores the purchase-time price. If the reservation re-read the event price every time, later price changes could change what attendees see for earlier bookings.

Trace how the app retrieves Maya's reservations. Point to the source collection and the filtering logic. Explain what would need synchronization if the attendee also stored a list.

## Write a design critique

Name a concrete weakness, show a scenario where it matters, and propose a change. Read section 7 first so your critique adds a distinct observation. Example to evaluate if applicable: a public mutable reservations list could let callers bypass booking guards. Expose a read-only view if that would close a real gap in your copy.
