# Udhaar Sathi
A mobile-first student MVP for tracking shop credit, payments and reminders. No build step or dependencies.

## Run
Open index.html in a normal browser, or run `python3 -m http.server 8000` from this folder and visit http://localhost:8000. Use a consistent URL because storage is per origin. Start by adding a customer.

## Deploy
Create an empty GitHub repository named udhaar-sathi. This archive includes local Git history. Extract it, open a terminal in the extracted folder and run:
```
git log --oneline
git remote add origin https://github.com/YOUR_USERNAME/udhaar-sathi.git
git push -u origin main
```
Replace YOUR_USERNAME with your actual GitHub username. Sign in when prompted. On GitHub enable Pages from the main branch root in Settings > Pages, or import the repository into a static hosting service. Use the actual URL shown by your host, then test it on a phone. No public URL has been created by this build.

## Assignment documents
See docs/ for brief, implementation plan, build log, feature checklist, reference wireframe and demo guide.

## Tests
Run `node tests/logic-test.cjs`. These are logic tests using a mocked DOM and storage, not a browser acceptance test. A browser walkthrough remains required.

## Limits
Browser-local data only; no login, cloud sync, shared database or automatic messages. Do not use real customer data for the public student demo. WhatsApp links prepare an individual message; the user must review/send it. Use fictional records or a number you control. The design is adapted from the six supplied wireframes, not pixel-exact.
