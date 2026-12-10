## Start from a user action

When you inherit a repository, read the setup instructions and run the tests before editing. Then pick an action you can perform from the normal entry point. Follow the call chain from the interface into the model. Record what enters each call, what it returns, which rule it enforces, and what it changes. This makes it easier to place your feature where it belongs.

Use tests as examples of public behavior. They show how callers construct objects, what output they rely on, and where errors are expected. Use the design document to form a hypothesis about responsibility. Compare it with the code, since documentation can lag behind changes.

## Reuse by responsibility

Suppose a menu needs to list unavailable events. An existing venue method already calculates seats left, so use that calculation in the new menu option. A separate calculation in the menu could disagree with booking when the rules change. The menu handles the user's choice and text output. The venue owns the logic that knows whether it can accept a booking.

Look for a similar menu option before adding yours. Trace where the choice is displayed and validated, which function is called, how an empty result is handled, and how the user exits. Match the established patterns where they preserve the required behavior.

## Preserve existing behavior

Compare the test baseline with the result after your change. A focused test gives quick feedback about your feature. The full suite can reveal a regression elsewhere. If you add a menu option, try the new path, a nearby existing option, and Exit. A test that calls a model directly may never exercise a broken menu branch.

## Check your understanding

A feature request says to display sold-out events. Write down the existing query to locate, the owner of the availability calculation, one normal case, one empty case, and one existing menu interaction you should verify afterward.
