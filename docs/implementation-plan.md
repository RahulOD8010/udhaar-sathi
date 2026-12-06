# Implementation plan
1. Establish product scope and six-screen layout; keep mobile-first design.
2. Build persistent customer/transaction model. Amounts stored as integer paise; balance derived from credit minus payments. Payments allocated oldest due credit first. Validate inputs and disallow overpayment.
3. Implement dashboard and customer search/filter, add customer, ledger and credit/payment forms.
4. Implement reminder preview and individual WhatsApp links; no automatic messages.
5. Test core journey, reload persistence, overdue status, validation, mobile layout. Use only fictional test records.
6. Publish static app on a free host; push local Git history; run human hallway test and record demo.
## Files
- index.html: self-contained markup, styles, navigation and JavaScript logic.
- docs/: brief, plan, build log, checklist, wireframe and demo guide.
## Data
customers: id, name, phone; transactions: id, customerId, type, amount (paise), date, due, items, note, mode. Local storage is per browser/origin, not a cloud database.
