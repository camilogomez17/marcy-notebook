Put the rule where both initialization and later assignment will use it.

## Trace assignment

self.capacity = value calls the setter. That setter checks the rule, then stores the accepted value in self._capacity. Assigning self._capacity directly bypasses the setter. The underscore marks a non-public attribute by convention.

## Predict, run, explain

Move the backing-field assignment before the capacity check. Predict which test of the exception and which test of preserved state will pass. Run pytest and restore this temporary edit. An exception does not roll back earlier assignments.

## Make the walkthrough's Workshop fix

Create a Workshop with materials_fee=-100 in a throwaway script or the shell. Call ticket_price() and describe how the invalid fee affects the quoted price. Then adapt this property inside Workshop. In __init__, assign self.materials_fee = materials_fee.

```python
@property
def materials_fee(self):
    return self._materials_fee

@materials_fee.setter
def materials_fee(self, value):
    if value < 0:
        raise ValueError(f"Materials fee cannot be negative: {value}")
    self._materials_fee = value
```

Keep the fix for Investigation 7. Try zero, a positive value, and a negative value. The reported error should name the bad value. After a failed update, check that the old fee still reads correctly.

## Recall prompt

Why would assigning self.materials_fee = value inside its own setter keep calling the setter? Which assignment belongs in the constructor, and which belongs inside the setter?
