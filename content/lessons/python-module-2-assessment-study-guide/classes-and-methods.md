## Objects keep data and behavior together

A class defines what its instances store and what they can do. An instance is one particular object, with its own values. Two events can share the same pricing method while having different base prices. When you call a method on an event, Python supplies that event as the method's first argument, conventionally named `self`. The initializer, `__init__`, establishes the fields that other methods expect to find.

## Inherit, extend, or override

Suppose every event has a name and a base price, while a workshop adds a materials fee. Give the common behavior to `Event` and the workshop-specific behavior to `Workshop`. When you create a workshop, call the workshop constructor and supply the shared values plus its fee. If the workshop defines its own initializer, call the inherited initializer using `super()` so the shared values are actually set.

When a caller asks a workshop for its price, Python looks up the method on its class and then along the inheritance chain. A workshop may override the price method to add the fee. It can call the inherited price method through `super()` and add the fee to that result. If the base calculation later changes, the new calculation flows through the override. A screening with the ordinary pricing rule can inherit the method as written.

| Situation | What to do | Why |
| --- | --- | --- |
| Every event stores a name and price | Initialize those values in the parent | Shared fields have one definition |
| A workshop adds a fee | Override the method and build on the inherited result | The parent still owns the shared calculation |
| A screening uses ordinary pricing | Inherit the method | The existing behavior already fits |
| The menu lists mixed event types | Call each object's price method in one loop | Each object supplies its own implementation |

## Return values and polymorphism

Polymorphism means callers can ask different objects to perform the same operation through a shared interface. A pricing loop depends on every item providing a price method. The loop does not need a separate branch for each event class. Duck typing is the broader idea that an object can participate if it supports the operations the caller needs, even without inheriting from the same base class.

Return the price from the model. A return value can be added to a total, compared in a test, or formatted by the menu. Printing inside the model sends text to the terminal and leaves a caller with `None` if there is no return statement.

## Check your understanding

An ordinary event costs 20, and a workshop adds a fee of 5. What does a single pricing loop receive? If the base calculation later adds 2, what happens to both results when the workshop calls the parent method? Explain why a missing parent initializer could surface as an attribute error much later.

**Check:** The results start at 20 and 25. They become 22 and 27 after the parent change. A method may only try to read a missing shared attribute when the object is used, even though the field was skipped during initialization.
