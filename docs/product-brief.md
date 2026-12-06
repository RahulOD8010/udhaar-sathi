# Udhaar Sathi — Product brief
**Scope:** A mobile-first credit ledger for a single kirana shopkeeper to record udhaar, repayments and reminders.
**Journey:** Dashboard → add/select customer → record credit with due date → view ledger → record repayment → share reminder.
**Must-have:** Dashboard totals, customer search and filters, add customer, add credit, transaction history, repayment and remaining balance, overdue detection, editable WhatsApp reminder, persistent records, mobile layout.
**Design:** Six supplied Figma screens, green/white palette and English/Hindi labels. See [wireframe](wireframe.webp).
**Tech:** HTML, CSS, JavaScript; browser localStorage for this single-device prototype. Cloud sync/authentication are not implemented; use fictitious data in the demo. Static hosting supports a public URL without sharing private records.
**Out of scope:** Payment gateway, inventory, analytics, subscription, bulk automatic messaging.
**Success:** A new user can add a customer, record ₹500 credit, repay ₹200, see ₹300 outstanding and prepare a reminder without assistance.
