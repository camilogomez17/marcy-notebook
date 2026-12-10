## What to know

Raise `ValueError` when a value violates the object's rules or when the requested action is invalid in its current state. Use the same validation path during construction and later updates so an object cannot start in an invalid state. A useful message names the rejected value or the affected object and explains the rule.

Check every applicable rule before changing data. Python raises an exception without rolling back earlier assignments. For a failed operation that affects multiple fields or collections, identify all the data that must stay equal to its pre-call state.

## Check yourself

Describe the expected results for one allowed value, one boundary value, and one refused value. Then consider an action attempted twice. Which call should fail, which rule explains the failure, and which values should remain equal to their values before that call?

**Review** · Lessons 2.3, 2.7, and 2.9.
