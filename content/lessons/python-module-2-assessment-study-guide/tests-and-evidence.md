## Arrange, act, assert

Arrange a known starting state, perform the single action you are checking, and assert the observable result. Use a name that states the rule, such as `test_negative_fee_is_rejected` or `test_rejected_fee_keeps_previous_value`. Tests for your own changes should include the allowed path, a meaningful boundary, and at least one refusal.

Fixtures supply test data. In pytest a fixture is function-scoped by default, so it runs separately for each requesting test. Inspect shared fixtures to confirm the actual scope and see how their data is built. Fresh state matters when one test pays or refunds an object and another expects it to start untouched.

## Prove two things about a refusal

Use `pytest.raises` around the action you expect to raise. Keep setup outside that block so an error creating the test data cannot accidentally satisfy the assertion. Check the message when the ticket requires it. Make a separate assertion after the refusal to prove state was preserved. Where helpful, dedicate one named test to each promise so failures tell you precisely what broke.

To capture a list before an operation, take a snapshot of its relevant contents. Assigning the list to another variable keeps a reference to the same object. Copying the list captures its membership, but if the operation could mutate its individual elements, snapshot the relevant field values too.

| Regression | Expected exception check | Preserved state check |
| --- | --- | --- |
| Setter accepts a forbidden value | Fails | Fails if the value changed |
| Setter writes the forbidden value and then raises | Passes | Fails |
| Setter refuses before changing the value | Passes | Passes |

## Verify that the test catches the bug

In a controlled exercise, temporarily remove the particular fix while keeping the new tests. The behavior they protect should now fail. If it still passes, check whether you reached the right path, used data that violates the rule, and asserted the real outcome. Put the fix back, rerun the focused tests, then run the full suite.

## Check your understanding

A sold-out booking is refused. Decide what you would snapshot, what call belongs inside the exception assertion, and what post-call assertions would detect a partially applied booking.
