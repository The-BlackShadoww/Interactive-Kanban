/** What the sample cards say. The product is a made-up invoicing app for small businesses. */

export type WorkKind = "build" | "fix" | "design" | "research" | "ops" | "content";

export interface SeedCard {
  kind: WorkKind;
  title: string;
  description: string;
}

export const CHECKLISTS: Record<WorkKind, readonly string[]> = {
  build: [
    "Agree the scope with support",
    "Build the form and checks",
    "Save and load the new data",
    "Cover it with tests",
    "Try it on a phone",
    "Update the help article",
  ],
  fix: [
    "Reproduce the problem",
    "Find the cause",
    "Write a failing test",
    "Fix it and check nearby screens",
    "Tell the customers who reported it",
  ],
  design: [
    "Collect examples of what we have",
    "Sketch two options",
    "Review with the team",
    "Check contrast in both themes",
    "Hand over the final files",
  ],
  research: [
    "Write the questions",
    "Find people to talk to",
    "Run the sessions",
    "Group the findings",
    "Share a one-page summary",
  ],
  ops: [
    "Write down the current setup",
    "Try it on the test server",
    "Add monitoring",
    "Roll it out gradually",
    "Document how to undo it",
  ],
  content: [
    "Draft the text",
    "Check facts with the team",
    "Edit for plain language",
    "Add screenshots",
    "Publish and link to it",
  ],
};

/** Oldest first. */
export const DONE_CARDS: readonly SeedCard[] = [
  {
    kind: "fix",
    title: "Stop duplicate invoices when Send is pressed twice",
    description:
      "On slow connections a second press created a second invoice with its own number. Lock the button after the first press and ignore repeats on the server.",
  },
  {
    kind: "build",
    title: "Add a due date picker to the invoice form",
    description:
      "People typed dates in different formats and some were saved wrong. Offer a calendar and common terms such as 14 or 30 days.",
  },
  {
    kind: "design",
    title: "Redesign the empty state for new accounts",
    description:
      "New accounts opened to a blank table. Show one clear first step and a sample invoice instead.",
  },
  {
    kind: "ops",
    title: "Move image uploads to signed links",
    description:
      "Uploads passed through the app server and slowed everything else down. Send them straight to storage with links that expire.",
  },
  {
    kind: "content",
    title: "Rewrite the payment reminder emails",
    description:
      "Customers said the old reminders sounded like threats. Make them short, polite and clear about how to pay.",
  },
  {
    kind: "build",
    title: "Let clients pay an invoice by bank transfer",
    description:
      "Card fees are too high for large invoices. Show bank details with a unique reference so we can match the payment.",
  },
  {
    kind: "fix",
    title: "Fix currency rounding on tax totals",
    description:
      "Tax was rounded on each line and again on the total, so some invoices were off by a cent. Round once, at the end.",
  },
  {
    kind: "research",
    title: "Interview five bookkeepers about month-end",
    description:
      "We want to know which reports they build by hand today and where they lose the most time.",
  },
  {
    kind: "build",
    title: "Show overdue invoices first on the dashboard",
    description:
      "The dashboard sorted by date created, so late invoices were easy to miss. Put them at the top with the number of days late.",
  },
  {
    kind: "fix",
    title: "Correct the time zone on payment receipts",
    description:
      "Receipts showed the server's time zone. Use the time zone in the account settings.",
  },
  {
    kind: "ops",
    title: "Set up nightly database backups",
    description:
      "Take a full backup every night, keep thirty days, and test a restore once a month.",
  },
  {
    kind: "build",
    title: "Add search to the client list",
    description:
      "Accounts with hundreds of clients had to scroll. Search by name, email and company.",
  },
  {
    kind: "design",
    title: "Create icons for the four invoice states",
    description:
      "Draft, sent, paid and overdue were told apart by colour alone. Give each one its own shape.",
  },
  {
    kind: "content",
    title: "Write help articles for recurring invoices",
    description:
      "Cover setting a schedule, changing the amount partway through, and stopping a series.",
  },
  {
    kind: "fix",
    title: "Keep filters when returning from an invoice",
    description:
      "Opening an invoice and going back cleared the list filters. Keep them until they are changed.",
  },
  {
    kind: "build",
    title: "Export a month of invoices as CSV",
    description:
      "Accountants ask for this every month. One row per invoice, with tax and payment date in their own columns.",
  },
  {
    kind: "ops",
    title: "Cut the test run from 14 minutes to 5",
    description:
      "Slow tests hold up every release. Run them in parallel and remove the ones that check the same thing twice.",
  },
  {
    kind: "build",
    title: "Support two email addresses per client",
    description:
      "Many clients want a copy sent to their accountant. Allow a second address on each client.",
  },
  {
    kind: "fix",
    title: "Stop the sidebar covering content on small tablets",
    description:
      "Between 700 and 800 pixels wide the sidebar sat on top of the table. Collapse it to icons there.",
  },
  {
    kind: "research",
    title: "Compare three PDF rendering options",
    description:
      "Our current library can't embed custom fonts. Compare speed, output quality and price.",
  },
  {
    kind: "build",
    title: "Add a preview before sending an invoice",
    description:
      "Show exactly what the client will receive, including the email text, before anything is sent.",
  },
  {
    kind: "design",
    title: "Tidy spacing on the settings pages",
    description: "Each settings page used its own spacing. Bring them onto the shared scale.",
  },
  {
    kind: "fix",
    title: "Fix sign-in loop after a password reset",
    description:
      "An old session cookie sent people back to the sign-in page. Clear it when the password changes.",
  },
  {
    kind: "content",
    title: "Publish the autumn release notes",
    description:
      "Summarise the quarter in plain language, with one screenshot for each big change.",
  },
];

export const REVIEW_CARDS: readonly SeedCard[] = [
  {
    kind: "build",
    title: "Send automatic reminders before the due date",
    description:
      "Send one reminder three days before an invoice is due. Owners can turn this off for each client.",
  },
  {
    kind: "fix",
    title: "Handle declined cards without losing the form",
    description:
      "When a card is declined the payment page reloads empty. Keep what was typed and explain what to try next.",
  },
  {
    kind: "design",
    title: "Simplify the invoice table on phones",
    description:
      "Seven columns don't fit on a phone. Show client, amount and status, and move the rest into the detail view.",
  },
  {
    kind: "build",
    title: "Add partial payments to invoices",
    description: "Let a client pay part of an invoice and show what is left to pay.",
  },
  {
    kind: "ops",
    title: "Alert the team when payment webhooks fail",
    description:
      "Failed webhooks leave paid invoices marked as unpaid. Alert us after three failures in a row.",
  },
  {
    kind: "build",
    title: "Remember the last used invoice template",
    description:
      "People pick the same template every time. Start new invoices with the one they used last.",
  },
  {
    kind: "content",
    title: "Explain late fees on the invoice page",
    description:
      "Support gets asked about this every week. Add a short note next to the fee with a link to the terms.",
  },
  {
    kind: "fix",
    title: "Make PDF totals match the on-screen totals",
    description:
      "The PDF rounds before adding up and the screen adds up before rounding. Use the same calculation for both.",
  },
];

export const IN_PROGRESS_CARDS: readonly SeedCard[] = [
  {
    kind: "build",
    title: "Recurring invoices with weekly and monthly schedules",
    description:
      "Create the next invoice automatically on a chosen day, and email the owner a copy before it goes out.",
  },
  {
    kind: "build",
    title: "Two-step sign-in with an authenticator app",
    description: "Offer a second step at sign-in, with printable recovery codes for lost phones.",
  },
  {
    kind: "design",
    title: "New layout for the client detail page",
    description: "Put the balance and last payment at the top. Contact details can move below.",
  },
  {
    kind: "fix",
    title: "Speed up the invoice list for accounts with more than 10,000 invoices",
    description:
      "The list takes six seconds to open for our largest accounts. Aim for under one second.",
  },
  {
    kind: "research",
    title: "Test the new onboarding with eight first-time users",
    description: "Watch where people stop between signing up and sending their first invoice.",
  },
  {
    kind: "build",
    title: "Accept payments from phone wallets",
    description:
      "Half of our clients open invoices on a phone. Let them pay without typing a card number.",
  },
  {
    kind: "ops",
    title: "Upgrade the payment library to its latest version",
    description:
      "The version we use loses support in March. Read the change list first, since refunds work differently.",
  },
  {
    kind: "build",
    title: "Import clients from a spreadsheet",
    description:
      "Accept CSV files, show a preview, and point out rows with missing emails before importing.",
  },
  {
    kind: "fix",
    title: "Stop email reminders going to archived clients",
    description:
      "Archived clients still get reminders for old invoices. Skip them, and stop any that are already scheduled.",
  },
  {
    kind: "design",
    title: "Dark theme for customer-facing invoices",
    description:
      "Payment pages stay white even when the phone is in dark mode. Keep logos readable on both backgrounds.",
  },
  {
    kind: "content",
    title: "Write the setup guide for accountants",
    description: "A step-by-step guide for firms that manage many client accounts from one login.",
  },
  {
    kind: "build",
    title: "Add notes that only the team can see",
    description:
      "Teams leave messages for each other in the invoice description, where clients can read them. Give them a private place.",
  },
];

export const BACKLOG_CARDS: readonly SeedCard[] = [
  {
    kind: "build",
    title: "Credit notes for refunded invoices",
    description:
      "A refund should create a credit note linked to the original invoice, so the books still balance.",
  },
  {
    kind: "build",
    title: "Let clients approve quotes online",
    description:
      "Send a quote as a link with an Approve button, then turn it into an invoice in one step.",
  },
  {
    kind: "design",
    title: "Quote template with a cover page",
    description: "Larger projects need a cover page with a short summary before the prices.",
  },
  {
    kind: "fix",
    title: "Long client names break the invoice header",
    description: "Names over 60 characters push the logo off the page. Wrap them onto two lines.",
  },
  {
    kind: "build",
    title: "Split one invoice between two payers",
    description:
      "Housemates and business partners ask for this. Each payer sees and pays only their share.",
  },
  {
    kind: "research",
    title: "Find out why trials stop before the first invoice",
    description:
      "Four in ten trials never send an invoice. Talk to ten of them and look for a pattern.",
  },
  {
    kind: "ops",
    title: "Rotate API keys without downtime",
    description:
      "Changing a key today means a short outage. Support two active keys during the switch.",
  },
  {
    kind: "build",
    title: "Calendar view of upcoming due dates",
    description: "Show what is due each day of the month, with the total expected that week.",
  },
  {
    kind: "content",
    title: "Translate invoice emails into Spanish and French",
    description:
      "These are the two languages customers ask for most. Have a native speaker check each one.",
  },
  {
    kind: "build",
    title: "Bulk edit tax rates",
    description:
      "When a tax rate changes, people edit every product by hand. Let them change many at once.",
  },
  {
    kind: "fix",
    title: "Notifications arrive twice on Android",
    description:
      "Phones that were signed in twice are registered twice. Keep only the newest registration.",
  },
  {
    kind: "design",
    title: "Colour-blind safe status badges",
    description:
      "Paid and overdue look the same to some people. Add an icon and check the contrast.",
  },
  {
    kind: "build",
    title: "Attach receipts to expenses",
    description: "Accept a photo or PDF for each expense and include it in the monthly export.",
  },
  {
    kind: "build",
    title: "Track time and add it to an invoice",
    description: "A simple timer per client. Billable hours become invoice lines with one click.",
  },
  {
    kind: "ops",
    title: "Add request tracing to the billing service",
    description:
      "Slow payments are hard to explain without it. Follow one request through every service it touches.",
  },
  {
    kind: "fix",
    title: "Search ignores accents in client names",
    description: "Searching for Jose should find José, and the other way round.",
  },
  {
    kind: "build",
    title: "Custom domains for payment pages",
    description: "Larger customers want clients to pay on their own web address.",
  },
  {
    kind: "research",
    title: "Survey customers about reporting needs",
    description:
      "Ask which reports they open every month and which they still build in a spreadsheet.",
  },
  {
    kind: "build",
    title: "Profit and loss report by quarter",
    description: "Compare income and expenses for each quarter, with last year alongside.",
  },
  {
    kind: "design",
    title: "Printable version of the monthly report",
    description: "The report runs across three landscape pages. Fit it onto one portrait page.",
  },
  {
    kind: "build",
    title: "Share a report with a read-only link",
    description:
      "Owners want to show figures to an accountant without giving them a login. Links should expire.",
  },
  {
    kind: "fix",
    title: "Report charts are cut off when printed",
    description: "The right edge of every chart is missing on paper. It works on screen.",
  },
  {
    kind: "content",
    title: "Glossary of accounting terms in the help centre",
    description: "Many owners do their own books. Explain the terms we use, with one example each.",
  },
  {
    kind: "build",
    title: "Role for read-only accountants",
    description: "Accountants need to see everything but should not be able to send or delete.",
  },
  {
    kind: "build",
    title: "Log every change to an invoice",
    description: "Show who changed what and when. Auditors ask for this and we can't answer today.",
  },
  {
    kind: "ops",
    title: "Keep audit logs for seven years",
    description: "Several countries require it. Move old logs to cheaper storage after one year.",
  },
  {
    kind: "fix",
    title: "Session ends without warning during long edits",
    description:
      "After 30 minutes people are signed out and lose their work. Warn them and let them stay signed in.",
  },
  {
    kind: "build",
    title: "Save invoice drafts automatically",
    description: "Save every few seconds and show when the last save happened.",
  },
  {
    kind: "design",
    title: "Drag to reorder invoice lines",
    description:
      "Show how a line looks while it is being moved, and offer a way to do it from the keyboard.",
  },
  {
    kind: "build",
    title: "Discount codes for one-off invoices",
    description: "Let owners create a code with a percentage or fixed amount and an end date.",
  },
  {
    kind: "research",
    title: "Price test for the yearly plan",
    description: "Show three yearly prices to new visitors and compare sign-ups after four weeks.",
  },
  {
    kind: "build",
    title: "Yearly billing with two months free",
    description:
      "Let customers switch from monthly to yearly and credit what they have already paid.",
  },
  {
    kind: "content",
    title: "Update the pricing page comparison table",
    description:
      "The table still lists features we renamed last year. Check every row against the product.",
  },
  {
    kind: "fix",
    title: "VAT number check rejects valid Irish numbers",
    description: "Newer Irish numbers end in two letters, which our check doesn't allow.",
  },
  {
    kind: "build",
    title: "Multi-currency invoices with a fixed rate",
    description:
      "Let owners bill in the client's currency and lock the rate on the day it is sent.",
  },
  {
    kind: "ops",
    title: "Fetch exchange rates once a day",
    description: "Store the rates ourselves so invoices still work when the provider is down.",
  },
  {
    kind: "build",
    title: "Deposit requests before work starts",
    description: "Ask for a percentage up front and take it off the final invoice.",
  },
  {
    kind: "design",
    title: "Progress tracker on the client payment page",
    description: "Show sent, viewed, paid and received, so clients stop emailing to ask.",
  },
  {
    kind: "fix",
    title: "Back button loses unsaved settings",
    description: "Going back from a settings page drops changes without asking. Warn people first.",
  },
  {
    kind: "build",
    title: "Keyboard shortcuts for creating invoices",
    description: "People who send fifty invoices a day want to keep their hands on the keyboard.",
  },
  {
    kind: "research",
    title: "Review accessibility with screen reader users",
    description:
      "Ask four people who use a screen reader every day to send an invoice while we watch.",
  },
  {
    kind: "fix",
    title: "Focus disappears after closing a dialog",
    description:
      "Keyboard users land at the top of the page. Return focus to the button that opened the dialog.",
  },
  {
    kind: "design",
    title: "Larger touch targets on the mobile toolbar",
    description: "Buttons are 32 pixels wide and easy to miss. Bring them up to 44.",
  },
  {
    kind: "build",
    title: "Offline drafts in the mobile app",
    description:
      "Let people write an invoice without a connection and send it when they are back online.",
  },
  {
    kind: "ops",
    title: "Automate app store screenshots",
    description:
      "We retake 40 screenshots by hand for each release. Generate them from the test run.",
  },
  {
    kind: "build",
    title: "Scan a paper receipt with the camera",
    description: "Read the total, date and shop name, and let people correct them before saving.",
  },
  {
    kind: "fix",
    title: "Camera permission prompt appears twice",
    description:
      "Both the scanner and the photo picker ask for permission. Ask once and remember the answer.",
  },
  {
    kind: "content",
    title: "Record a two-minute product tour",
    description: "Show how to create, send and get paid for one invoice. Add captions.",
  },
  {
    kind: "build",
    title: "Connect a bank feed for matching payments",
    description: "Import transactions every day so owners can see which invoices have been paid.",
  },
  {
    kind: "build",
    title: "Suggest matches between payments and invoices",
    description:
      "Compare amount, date and reference. Only suggest a match, and never apply it without asking.",
  },
  {
    kind: "research",
    title: "Measure how long reconciliation takes today",
    description: "Time six customers doing it by hand, so we can tell whether bank matching helps.",
  },
  {
    kind: "ops",
    title: "Load test the payment page for year end",
    description: "Traffic triples in the last week of December. Test at five times a normal day.",
  },
  {
    kind: "fix",
    title: "Totals flicker while typing a quantity",
    description:
      "The total jumps to zero between key presses. Keep the old value until the new one is ready.",
  },
  {
    kind: "design",
    title: "Consistent date formats across the app",
    description: "We show dates in four different ways. Choose one short and one long format.",
  },
  {
    kind: "build",
    title: "Statement of account for each client",
    description: "List every invoice and payment for one client over a chosen period.",
  },
  {
    kind: "build",
    title: "Pause reminders for a single client",
    description:
      "Some clients have agreed to pay later. Pause their reminders until a chosen date.",
  },
  {
    kind: "content",
    title: "Sample invoices for five industries",
    description:
      "Photographers, builders, tutors, designers and cleaners. Each sample should use realistic prices.",
  },
  {
    kind: "fix",
    title: "Deleted clients still appear in exports",
    description:
      "Exports include clients that were removed months ago. Leave them out unless they have invoices in the period.",
  },
  {
    kind: "ops",
    title: "Remove unused feature flags",
    description:
      "Thirty flags are switched on for everyone. Delete them along with the old code they protect.",
  },
  {
    kind: "build",
    title: "Public API for creating invoices",
    description:
      "Let other tools create and send invoices. Start with one endpoint and clear error messages.",
  },
];
