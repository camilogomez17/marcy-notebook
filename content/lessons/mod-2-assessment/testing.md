Give the exception and the preserved state their own assertions.

## Read the suite

Search tests/ for pytest.raises. For each hit, mark whether it also checks state after refusal. Run pytest -k refund after predicting which tests are selected. The -k expression matches pytest item keywords, including names, so use the run to get the exact count.

Open tests/conftest.py and follow the jazz fixture into any helpers it calls. A default function-scoped fixture is created for each test that requests it. Check its scope and how it constructs the object.

## Test your Workshop fix

Use a valid Workshop from a fixture you create with the starter constructor. Here workshop is a fresh instance supplied to each test.

```python
import pytest

def test_negative_materials_fee_raises_value_error(workshop):
    with pytest.raises(ValueError, match="-100"):
        workshop.materials_fee = -100

def test_refused_materials_fee_preserves_old_fee(workshop):
    old_fee = workshop.materials_fee
    try:
        workshop.materials_fee = -100
    except ValueError:
        pass
    assert workshop.materials_fee == old_fee
```

The first test checks refusal and its message. The second isolates the state invariant. A broken setter that mutates and then raises passes the first and fails the second. Add a constructor test as additional practice to prove invalid initial values are refused.

Run pytest -k materials. Temporarily remove the fix as described in the walkthrough after preserving it and any unrelated edits. Run the same tests and confirm they detect the missing rule. Reapply the fix and run the full suite.
