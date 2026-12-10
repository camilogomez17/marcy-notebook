Inherit shared behavior and override the behavior that varies.

## Read src/events.py

Start with Event. On paper, make three columns for Concert, Workshop, and Screening. For each method a subclass instance can call, write the class that provides it. Include inherited properties and the constructor.

```python
class EveningClass(Event):
    def __init__(self, name, capacity, base_price, supply_fee):
        super().__init__(name, capacity, base_price)
        self.supply_fee = supply_fee

    def ticket_price(self):
        return super().ticket_price() + self.supply_fee
```

This example assumes Event takes these three arguments. In the starter code, read the actual signature before instantiating a subclass. super().__init__() initializes shared fields. super().ticket_price() lets any future change to the parent calculation flow into the surcharge formula.

## Predict, run, explain

1. Replace the super().__init__(...) call in Concert with pass. Predict the first missing attribute, run pytest, and read the traceback from the exception upward to the first relevant source line. Restore the temporary edit.
2. Temporarily remove Screening.can_refund(). Which class now supplies the method? Predict the behavior and which tests detect the change. Run pytest and restore.
3. Compare Concert's parent-method call with direct arithmetic on base_price. Imagine the parent later rounds or discounts the base price. Identify which implementations would need edits.

## Check your understanding

Why can Screening inherit ticket_price() while Workshop overrides it? When constructing each event, which arguments are shared and which belong only to one subtype? Write one example call using the exact starter signature.
