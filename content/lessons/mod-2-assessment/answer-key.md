Pull exact line numbers, fixture values, and test counts from your starter.

## Riverside case study

Parent initialization. Skipping super().__init__() can leave shared fields unset. Use the first traceback to identify which field is accessed first. Removing a subclass override makes Python look up the inherited implementation.

Validation. Mutate-then-raise can still satisfy pytest.raises. Comparing the value after the refusal reveals the bad write. Initialize through the property to reject invalid values at creation.

Dispatch. Screening uses Event's pricing unless it overrides it. The Workshop method handles its materials fee. Follow the test fixtures to explain each numeric result.

Decorators. Omitting return wrapper makes the decorator return None. Calling a method replaced with None raises TypeError. Assigning the getter-only status normally raises AttributeError.

Coordination. Venue owns refund timing. Reservation owns the state transition. Calling the latter alone skips the timing guard.

## Equipment desk solution outline

PowerTool calls super().__init__, sets self.inspection_fee through the setter, and returns super().rate() + self.inspection_fee. The shared wrapper rejects any status other than open before it calls the decorated method.

```text
Current status    return_item()     mark_lost()
open              returned          lost
returned          refused           refused
lost              refused           refused
```

Desk checks stock, creates the loan, then updates stock and the loan collection. For a zero-stock test, snapshot those last two values, use pytest.raises around the call, then compare both snapshots. Test the valid route with one unit in stock to verify a loan is created and stock reaches zero.

A possible critique is duplicate active loans when two callers both read the last unit before either writes. If concurrent use becomes a requirement, coordinate the check and update in one transaction or critical section.
