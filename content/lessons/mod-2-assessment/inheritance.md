## What to know

A subclass inherits attributes and methods from a parent class. Use the parent initializer for shared fields and give the subclass only the fields and behavior specific to it. An override supplies the subclass's version of an inherited method. When an override adds to the parent's behavior, call the parent method through `super()` so changes to the shared calculation carry forward.

Create an instance using the concrete subclass and the arguments its constructor requires. When several objects support the same method, call that method on each object in one loop and let Python select its implementation. This is polymorphism. Return the calculated result so a test can assert it and the menu can decide how to display it.

A property presents a normal attribute interface while a getter and, where appropriate, a setter control access to a non-public backing field. The setter checks incoming values before storing them.

## Check yourself

Trace the constructor and one overridden method for two subclasses. For each call, explain where Python finds the implementation, what comes from the parent, and what the caller receives. Explain how a property setter differs from direct assignment to the backing field.

**Review** · Lessons 2.1, 2.3, 2.4, 2.5, and 1.3.
