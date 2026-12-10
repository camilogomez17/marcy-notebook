## What to know

Use `pytest.raises` to prove the expected call raises the expected exception. Put the action under test inside the exception check. Capture the old state before the call and make an explicit assertion after it. For a mutable collection, record a snapshot of the values the operation could change. A second reference to the same collection can change along with the original.

Write tests for behavior you added and include an allowed route as well as meaningful refusals. Give each test a name that states the promise it checks, such as whether a failed update preserves the previous value.

## Check yourself

Imagine a setter that stores an invalid value and then raises. Explain why the exception assertion can pass, what a state assertion would catch, and how you would name each test.

**Review** · Lessons 1.10, 2.3, 2.4, 2.7, and 2.9.
