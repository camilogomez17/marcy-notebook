Apply the same design skills to a small lending system.

Assume an existing Item(name, daily_rate) with a rate() method, a Loan with getter-only status, a Desk that stores loans, and a menu that catches ValueError. Sketch the missing pieces if you practice without a starter. Start by writing expected behavior for each ticket.

## Ticket A | Add a subtype

Create a PowerTool subclass with an inspection_fee. A fee of zero is valid. A negative fee raises ValueError and includes the rejected value. Use a property during construction and later edits. Override rate() to call the parent and add the fee.

Instantiate both classes. Return a list of rates using one loop and no class checks. A base item at 8 and a power tool at 10 with fee 3 should produce [8, 13].

## Ticket B | Guard actions and coordinate

Loan starts as "open". Both return_item() and mark_lost() may run only while open. Use one decorator on both methods. They move the loan to "returned" or "lost", respectively. A refused action preserves status.

Desk lends only if stock is positive. Validate before decrementing stock or appending the new loan. A refusal should name the item and preserve stock and loans. The menu calls Desk, catches ValueError, and prints the message.

## Ticket C | Prove and document it

Write named tests for negative fees at construction and on update. Prove that a bad update leaves the old fee, and that a second terminal action raises and leaves status intact. For zero stock, prove both the error and the unchanged stock and loan list. Run the existing suite alongside your tests.

Update a small class diagram and document ownership and transitions. Give one failure scenario and a design change. Review the staged diff and commit the files required to run the project.
