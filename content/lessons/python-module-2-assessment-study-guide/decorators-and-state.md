## A function can receive another function

A decorator receives a function and returns the callable that will take its place. With a method decorator, Python applies the decorator when it defines the class. The new method binding normally points to a wrapper. Later, calling the method on an instance invokes the wrapper and passes the instance as `self`.

A wrapper can remember the original method because it closes over the method passed to the decorator. It can also accept the remaining positional and keyword arguments, so different methods can use the same guard. On success it should forward those arguments and return the original method's result. A well-behaved wrapper uses `functools.wraps` to retain useful metadata such as the original method's name.

## Follow the two timelines

| When | What happens |
| --- | --- |
| The class is defined | The decorator receives the original method and returns a wrapper |
| A method is called | The wrapper receives the instance and arguments |
| The check succeeds | The wrapper calls the original method and returns its result |
| The check fails | The wrapper raises before running the original action |

If the decorator forgets to return the wrapper, it returns `None`, and a later call fails because the method binding is no longer callable. If the wrapper calls the method but forgets to return the result, the action may still run while its caller receives `None`.

## Share a guard when the rule is shared

In a simple lending example, returning an item and reporting it lost both require an open loan. One decorator can enforce the open-state requirement for both methods. Each method still owns its own transition. Apply the shared guard to every action that needs it. Keep distinct rules, such as an eligibility check that depends on a date, where their required context is available.

| Current state | Return item | Report lost |
| --- | --- | --- |
| Open | Changes to returned | Changes to lost |
| Returned | Refused | Refused |
| Lost | Refused | Refused |

## Check your understanding

A returned loan is reported lost. Which function should run first? Which function must never run on this attempt? What state and message should the caller observe?

**Check:** The wrapper runs first, refuses the action, and leaves the loan returned. Its message should explain that reporting a returned loan lost is disallowed.
