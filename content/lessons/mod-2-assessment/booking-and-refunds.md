## Find the owner of the decision

Identify the object that already owns the data or performs the operation. Distinguish a local rule about an object's state from a coordinator rule that needs other objects or context. Follow the call path that runs both. Mark every write and check that any rule capable of refusing the operation runs before mutation.

**Riverside field exercise.** Compare the refund timing check in the venue with the reservation's status guard. Explain what calling the reservation directly from the menu would skip. In booking, mark where eligibility checks finish and where changes to venue data begin.

## Add the feature through the existing entry point

Find a nearby feature, match its interface conventions, and reuse the existing helpers. Start with the smallest change that meets the acceptance criteria. Write down what should happen on the normal route, at a boundary, and on refusal before editing.

**Riverside field exercise.** Plan a sold-out menu option by locating the event search and seats-left helpers and checking how the menu handles dispatch and exit. For the workshop fee investigation, follow the existing property pattern and keep the focused validation fix until you have tested it.
