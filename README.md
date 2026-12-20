# Interactive Kanban

A frontend-only Kanban board. Tasks live in memory, so reloading the page resets the board.

## Run it

```sh
npm install
npm run dev
```

Then open http://localhost:3000. The first build needs the internet, to download the Geist font.

## Share a view

The address holds the filters and the open card. **Copy link** in an open card copies it. Moves and
edits are not part of the link.

## Keyboard

Tab reaches the board once. From there:

| Key                   | On a card           | While a card is lifted |
| --------------------- | ------------------- | ---------------------- |
| Arrow keys, Home, End | Choose another card | Move the card          |
| Enter                 | Open the card       |                        |
| Space                 | Pick the card up    | Drop it                |
| Esc                   |                     | Put it back            |

In the drawer, Tab stays inside it, apart from any message that offers Retry. While the title
is being edited, Enter saves and Esc cancels. Otherwise Esc closes the drawer.

## Checks

| Command              | What it does                                                      |
| -------------------- | ----------------------------------------------------------------- |
| `npm run typecheck`  | Checks types                                                      |
| `npm run lint`       | Lints, and fails on any warning                                   |
| `npm run test`       | Runs the unit tests                                               |
| `npm run check`      | Runs the three above                                              |
| `npm run test:e2e`   | Builds the app and tests it in a browser                          |
| `npm run test:speed` | Measures how smoothly Backlog scrolls, in a visible Chrome window |
| `npm run build`      | Builds for production (`npm start` runs it)                       |

The browser tests need Playwright's Chromium once: `npx playwright install chromium`. The speed
test uses the Chrome that is installed on the computer.

[TESTING.md](TESTING.md) has the manual checklist, the edge cases and what is not covered.
