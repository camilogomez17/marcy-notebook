This guide adapts the eight Riverside Community Hall investigations in `assessmentGuide.txt` into a workflow for any unfamiliar repository.

## Establish a baseline

Read the ticket, rubric, setup instructions in `README.md`, and design notes. Find the entry point, core modules, and tests. Run the existing suite before editing and record the results. The Riverside walkthrough expects 40 passing tests in its starter snapshot. For another repository, use that project's setup and test instructions.

## Follow one action across layers

Run the app and perform one ordinary action. Follow the call chain from the entry point through the interface, coordinator, and domain object. At each step write what comes in, what gets returned or raised, and what data changes. Then trace a refusal and identify who detects the invalid request and who displays the error.

**Riverside field exercise.** Book one ticket and trace the menu handler in `src/menu.py` through the venue to the reservation constructor. Compare one class with its entry in `DESIGN.md`. Find which menu exception handler responds when the venue refuses a booking.
