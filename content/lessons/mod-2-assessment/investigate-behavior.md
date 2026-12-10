## Test one hypothesis at a time

Write down what you expect to observe before you run anything. Name the method or data you expect to change and which test should expose it. Compare the result to your prediction and read the traceback from the exception upward until you reach the relevant project line. Explain the result using the call chain, the rule, or Python's lookup behavior.

Before an experiment, inspect your diff. Undo only your temporary change afterward, preserving any fix, tests, and unrelated edits you intend to keep. If possible, explain your prediction and the result to a partner.

## Apply the method to Riverside

- **Inheritance.** Trace which class supplies an inherited method. Predict what a test will report if parent initialization or a subtype override is temporarily removed.
- **Properties.** Predict which tests detect a setter that writes a backing field before validation. Compare the exception assertion with the preserved-state assertion.
- **Polymorphism.** Trace the pricing loop and account for each expected price from the test fixtures. Describe the shared behavior a new event must provide.
- **Decorators.** Predict what happens if a guard is removed from one method or the decorator stops returning the wrapper. Build a status transition table by reading the methods and their guards.
