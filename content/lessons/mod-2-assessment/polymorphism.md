Polymorphism lets each event answer the same method call in its own way.

```python
prices = [event.ticket_price() for event in events]
```

Each object resolves ticket_price() through its class and then its inheritance chain. The price method returns a number so tests can compare it and the menu can format it.

## Read and verify

Find print_events() in src/menu.py. Search for isinstance and confirm how pricing is dispatched. In tests/test_events.py, trace the four objects in test_one_loop_prices_every_kind_of_event. Beside each of [30, 25, 8, 8], record the fixture, method selected, base price, and any surcharge.

Read the shared contract in DESIGN.md section 5. Predict the error if an unrelated object without ticket_price() reaches the pricing call. If the loop reads a missing attribute earlier, record that earlier failure too.

## Extend the menu

Add View sold-out events using venue.find_events() to obtain events and venue.seats_left() to determine availability. Check both method signatures before writing the handler. Keep Exit as the final option.

1. Follow the existing menu style. Update displayed choices, input validation or dispatch as needed, and the Exit number or condition if it changes.
2. Test a venue with one sold-out event and one with seats. Then test the empty result and verify Exit and a preexisting option.
3. Review git diff and list each changed part of show_menu(). Reuse the menu's existing display helper when it fits.

## Explain it aloud

How does the loop know which price to use? What must a new event provide for the loop to work? Which layer should format a price for the terminal?
