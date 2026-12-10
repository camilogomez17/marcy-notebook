## Riverside investigations 6 and 7

Mark the reads, checks, and writes in the venue's booking method. Predict which observable data stays the same when the event is sold out and find the test that proves it. Follow the refund path from menu to venue to reservation. Explain which rule the venue checks and which the reservation checks.

Find existing uses of `pytest.raises` and identify which tests also make a post-refusal state assertion. Trace one fixture from the test signature to its definition and confirm how the event is created. Predict which names a focused pytest selection for refunds will match before running it.

For the workshop fee fix, write a test that proves a negative value raises and one that proves the previous value survives. Also consider a constructor case to prove the rule applies before an instance is successfully created. Run the focused tests. Temporarily undo only the fee fix and verify your tests expose the old behavior. Restore the fix and run the entire suite.

## Diagnose a surprising result

If the failure is an unrelated setup error, check the constructor and fixture before changing the implementation. If a refusal test passes after you remove the guard, verify that it reaches an invalid state and calls the method you changed. If the method raises but the state test fails, find the write that ran too early.
