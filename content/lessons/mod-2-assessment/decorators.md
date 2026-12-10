Read src/reservation.py and trace the decorator before tracing status changes.

```python
from functools import wraps

def requires_paid(method):
    @wraps(method)
    def wrapper(self, *args, **kwargs):
        if self.status != "paid":
            raise ValueError(f"Cannot {method.__name__}: {self.status}")
        return method(self, *args, **kwargs)
    return wrapper
```

Here method is the original function. self is the instance receiving the eventual call. Applying @requires_paid above a method replaces the class binding with wrapper. The wrapper checks the state first and forwards arguments and the return value when allowed. This teaching example names the action and status. Follow your ticket's message requirements when implementing a guard.

## Predict, run, explain

Remove @requires_paid from check_in(). Predict which refusal tests will catch it, then run pytest. Put it back and temporarily remove return wrapper. Predict what value the decorator returns and what happens when check_in() is called. Restore both edits after observing the results.

In the shell, try reservation.status = "paid". Trace why the getter-only property refuses assignment. Find the method that legitimately changes the backing state.

## Build the transition table from source

Write the resulting status or "refused" in each blank. Use the method body and its decorators. Venue refund-window checks belong in Investigation 6.

```text
Current status    pay()     check_in()     refund()
reserved          _____     __________     ________
paid              _____     __________     ________
checked_in        _____     __________     ________
refunded          _____     __________     ________
```
