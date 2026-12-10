## Give each rule an owner

A domain object knows the rules that depend on its own data. A coordinator can evaluate a rule that requires several objects or outside context. A reservation can check whether its status allows a transition. A venue can check a refund window because it has the event policy and the date for the request. The menu calls the venue, which checks timing and delegates the state change. Calling the reservation directly skips the venue's check.

Choose one authoritative owner for shared data when possible. If the venue already stores reservations, an attendee's reservations can be found by querying that collection. Duplicating the collection on the attendee makes every book and cancellation responsible for keeping two collections in sync.

Take a snapshot deliberately when the value represents a past agreement. If a reservation records the price charged at booking time, a later change to the event price should leave that record alone. Reading the event's current price on every display would change the amount shown for an earlier booking.

## Document what actually runs

Update the class diagram after changes. Include relevant classes, stored attributes, and public methods. An inheritance relationship points from the subclass to its parent with the hollow triangle at the parent end. An association shows an object holding or referring to another object. Verify from code what each class owns and how many related objects it can hold before adding multiplicities.

Give the design document a short ownership description for each class. Then state the allowed actions, the conditions that cause refusal, the owner of each rule, and what changes on success. A transition table is useful when multiple actions are valid in different states.

## Critique a design with a scenario

A useful critique names a weakness, shows how it can cause a failure, and proposes a focused improvement. For example, if the venue and attendee both store reservation lists, a cancellation that updates the venue alone can leave the attendee's list stale. One improvement is to keep one authoritative collection and query it by attendee. Verify that the weakness exists before applying the critique to a real repository.

## Check your understanding

Pick one business rule. Can you point to its owner, the call that reaches it, the state it protects, and the document sentence that describes it?
