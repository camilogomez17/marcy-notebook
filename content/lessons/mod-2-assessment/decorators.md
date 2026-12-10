## What to know

A decorator receives an original method and returns the callable that will replace it. The returned wrapper can check a shared rule before deciding whether to call the original method. When the action is allowed, the wrapper forwards the instance, other arguments, and the original result.

Apply the decorator to every method that needs that exact behavior. Once the shared guard is in place, remove checks that duplicate it and keep rules that are unique to a method. Be able to point to where refusal happens and why the original action is skipped.

## Check yourself

Explain what the decorated method refers to after the class is defined. Predict what happens if the decorator forgets to return its wrapper, and what changes if one method is left undecorated.

**Review** · Lessons 1.3, 2.6, and 2.7.
