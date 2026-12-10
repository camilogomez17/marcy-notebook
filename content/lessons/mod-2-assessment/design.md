## What to know

Update the class diagram to match the implementation. Show the relevant classes, attributes, methods, and relationships. For each class, describe what data it owns and which actions it performs. Document allowed and refused actions and identify the class that enforces each rule. For stateful objects, a transition table makes it easy to check each action from each possible starting state.

A design critique states a specific weakness, a scenario where it would cause a problem, and a change that addresses it. For instance, two stored copies of the same information can drift when an update reaches only one copy. Verify that the duplication exists before proposing a single owner.

## Check yourself

Pick one changed behavior. Can a teammate use the diagram and rules to find its owner, predict when it is refused, and see what the caller gets when it succeeds?

**Review** · Lessons 2.8 and 2.9.
