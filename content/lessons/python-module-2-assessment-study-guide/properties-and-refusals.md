## Protect an invariant

An invariant is a rule that should hold whenever the object is in a valid state. If a materials fee may be zero but must never be negative, the rule applies when the workshop is created and every time its fee is changed. Centralize that rule in one setter so the constructor and later assignment use the same check.

A property lets the caller use ordinary attribute syntax. A getter reads the backing field, such as `_materials_fee`. A setter checks the proposed value and then stores it in the backing field. The constructor assigns through the public property to trigger the setter. Directly writing the backing field bypasses validation. The leading underscore communicates that callers should treat the field as internal. It does not enforce privacy.

A getter-only property works for a value like reservation status. Other code can read the status, while actions such as payment or check-in control how it changes. This gives the domain object a place to enforce its transition rules.

## Refusing a value versus refusing an action

A value refusal says the proposed data would violate an invariant. An action refusal says an operation is invalid in the current situation. For instance, a negative fee is invalid regardless of status. Returning a loan a second time is invalid because the loan has already been returned. The assessment expects `ValueError` for these domain refusals. A good message identifies the rejected value or the object and explains why the request cannot proceed.

## Check before you change anything

Imagine the old fee is 12 and an update proposes −5. With the check first, the setter raises and the fee stays 12. With the write first, the setter stores −5 and then raises. Both versions report an error, but only one preserves the object. An exception does not roll back an earlier assignment.

When an action changes multiple things, list every possible write before implementing it. A booking might affect both availability and a reservations collection. All eligibility checks must run before those updates. If a coordinator and a domain object enforce different rules, use the entry point that runs both.

## Check your understanding

Assume zero is valid. For an existing fee of 12, predict the result of assigning 0 and then attempting −5. Which test would catch an implementation that raises after writing the rejected value?

**Check:** Zero becomes the fee. The negative update raises and the value remains zero. An assertion after the refusal catches an implementation that left −5 behind.
