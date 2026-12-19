# Testing

The automated tests are listed in the [README](README.md#checks). This page has the checks to go
through by hand, the edge cases, and what has not been tested.

## How the results below came about

Claude ran these checks on 16 December 2026 by driving real browsers with scripts, on the
production build. Nobody has repeated them by hand yet.

- **Browsers:** Chrome 158 and Edge 158 on Windows 11
- **Screen:** 1920 × 1080, 60 frames per second
- **Console:** no errors or warnings during any of the checks

**Pass** means the check was run and did what it should. **Not run** means nobody has tried it.

## Checks by hand

Run `npm run build` and `npm start`, then open http://localhost:3000. Reload before each section to
start from the original board.

### Dragging

| #   | Do this                                                   | You should see                                                                        | Result |
| --- | --------------------------------------------------------- | ------------------------------------------------------------------------------------- | ------ |
| D1  | Drag a Backlog card between two cards in Review           | A gap opens where it would land. It lands there, and the counts become 59 and 9       | Pass   |
| D2  | Drag a card up and down within In Progress                | The others make room, and the new order stays                                         | Pass   |
| D3  | Hold a card at the bottom edge of Backlog                 | The column scrolls by itself to the end, and the card becomes the last one            | Pass   |
| D4  | Press Esc while dragging                                  | The card goes back                                                                    | Pass   |
| D5  | Drop a card where it was                                  | Nothing changes                                                                       | Pass   |
| D6  | With a filter on, drop a card below another               | Without the filter, it sits directly after that card                                  | Pass   |
| D7  | In a phone-sized window with touch, swipe up and sideways | The column scrolls, and the board snaps to the next column. No card is picked up      | Pass   |
| D8  | In the same window, hold a card for a moment, then drag   | The card is picked up. Holding it at the edge of the screen brings in the next column | Pass   |

D7 and D8 used simulated touch, not a real phone.

### Failed saves

| #   | Do this                                        | You should see                                                                          | Result |
| --- | ---------------------------------------------- | --------------------------------------------------------------------------------------- | ------ |
| S1  | Press "Fail next save" and move a card         | It flies back within a second. A message offers Retry. Other cards moved meanwhile stay | Pass   |
| S2  | Press Retry                                    | The card returns to where you dropped it, and the message goes away                     | Pass   |
| S3  | Let a move fail, then move the same card again | The old message goes away, so Retry can't undo the newer move                           | Pass   |
| S4  | Let a new title or a ticked subtask fail       | The change is undone, and Retry brings it back                                          | Pass   |
| S5  | Let two different cards fail                   | Two messages that don't cover each other. Retry on one leaves the other alone           | Pass   |
| S6  | Leave a message alone                          | It is still there ten minutes later                                                     | Pass   |

S6 used a simulated clock.

### Keyboard

| #   | Do this                                            | You should see                                                                   | Result |
| --- | -------------------------------------------------- | -------------------------------------------------------------------------------- | ------ |
| K1  | Press Tab from the filters, then Tab again         | Focus enters the board once, then leaves it. Shift+Tab returns to the same card  | Pass   |
| K2  | Press the arrow keys                               | Focus moves from card to card. Left and Right go to the card at the same height  | Pass   |
| K3  | Press End, then Home                               | Focus reaches the last and the first card, and both scroll into view             | Pass   |
| K4  | Press Space, move with the arrow keys, press Space | A double frame marks the lifted card. It moves along and stays where you drop it | Pass   |
| K5  | Lift a card, move it, press Esc                    | It goes back, still focused                                                      | Pass   |
| K6  | Lift a card and press Tab                          | It goes back, and focus moves on                                                 | Pass   |
| K7  | Let a move made with the keyboard fail             | Focus goes back with the card. After Retry, it goes along again                  | Pass   |
| K8  | Press Enter on a card                              | It opens                                                                         | Pass   |

### Drawer

| #   | Do this                                            | You should see                                                                            | Result |
| --- | -------------------------------------------------- | ----------------------------------------------------------------------------------------- | ------ |
| C1  | Click a card                                       | A glass drawer slides in, with every field, the subtasks and the timeline, newest first   | Pass   |
| C2  | Open a card in Done                                | It also shows when the card was completed                                                 | Pass   |
| C3  | Click the title, change it, press Enter            | The card on the board and the timeline show the new title                                 | Pass   |
| C4  | Change the title, press Esc, then Esc again        | The first Esc drops the change, the second closes the drawer                              | Pass   |
| C5  | Clear the title and press Enter                    | A message says that a title can't be empty                                                | Pass   |
| C6  | Tick a subtask                                     | The count and the bar on the card change                                                  | Pass   |
| C7  | Press Tab many times                               | Focus goes round the drawer, and through a Retry message if there is one. Never the board | Pass   |
| C8  | Close it with Esc, the cross, or a click beside it | Focus returns to the card                                                                 | Pass   |
| C9  | Press the browser's Back, then Forward             | The card closes, then opens                                                               | Pass   |

### Filters and links

| #   | Do this                                             | You should see                                                        | Result |
| --- | --------------------------------------------------- | --------------------------------------------------------------------- | ------ |
| F1  | Choose two people and one priority                  | Cards of either person that also have that priority                   | Pass   |
| F2  | Search for two words                                | Cards that contain both, in the title, description or number          | Pass   |
| F3  | Open the address in another browser                 | The same filters, and the same card if one was open                   | Pass   |
| F4  | Search for "zebra"                                  | A message that no card matches, with a button that clears the filters | Pass   |
| F5  | Press "Clear all"                                   | All 104 cards, and focus in the search box                            | Pass   |
| F6  | Look at the browser's local storage after filtering | Nothing about filters. It only ever holds the theme                   | Pass   |

### Theme

| #   | Do this                           | You should see                                                   | Result |
| --- | --------------------------------- | ---------------------------------------------------------------- | ------ |
| T1  | Open the board for the first time | The same theme as the device. It follows when the device changes | Pass   |
| T2  | Choose the other theme and reload | The choice is kept, and the other theme never flashes            | Pass   |

### Velocity

| #   | Do this                      | You should see                                                                             | Result |
| --- | ---------------------------- | ------------------------------------------------------------------------------------------ | ------ |
| V1  | Look at the strip            | Six weeks. The last one is outlined and says "so far". The average covers 5 finished weeks | Pass   |
| V2  | Drop a card in Done          | This week grows by its points at once. The average stays the same                          | Pass   |
| V3  | Let that save fail           | The points come off again                                                                  | Pass   |
| V4  | Move an old card out of Done | The week it was finished in shrinks, and so does the average                               | Pass   |
| V5  | Choose a person              | Only that person's points                                                                  | Pass   |

### Layout

| #   | Do this                                                | You should see                                                                        | Result |
| --- | ------------------------------------------------------ | ------------------------------------------------------------------------------------- | ------ |
| L1  | Make the window 1440, 900 and 390 pixels wide          | Four equal columns, 320px columns, then one column of 85% at a time                   | Pass   |
| L2  | Scroll at each width                                   | Only columns scroll up and down. The page never does, unless the window is very short | Pass   |
| L3  | Make the window 340 pixels high                        | The page scrolls, and a column still has room for two cards                           | Pass   |
| L4  | Zoom to 200% and 400%                                  | Everything can still be reached, and nothing runs off sideways                        | Pass   |
| L5  | Reload and watch the grey placeholders                 | The board appears in their place without jumping                                      | Pass   |
| L6  | Turn on reduced motion and open a card, or fail a save | Things appear in their place instead of moving there                                  | Pass   |
| L7  | Turn on a Windows contrast theme                       | Cards, focus and the filters in use stay easy to see                                  | Pass   |

L4, L6 and L7 used simulated settings, not the real ones in Windows.

## Scrolling speed

The pass mark is 99% of frames on time while Backlog scrolls from top to bottom and back three
times, at 1600 pixels per second, on the production build in a visible window. Measured three times
with `npm run test:speed` in Chrome 158, on AMD Radeon integrated graphics:

| Backlog                   | Frames per second | Frames on time | Slowest frame | Result |
| ------------------------- | ----------------- | -------------- | ------------- | ------ |
| 60 cards, drawn as needed | 59.9              | 100%           | 17.7ms        | Pass   |
| 50 cards, all drawn       | 59.9              | 99.93% to 100% | 33.1ms        | Pass   |

## Edge cases

"Unit" and "Browser" are automated tests in `src` and `e2e`. "Script" was run once by Claude, as
described above.

| What happens                                                     | What should happen                                                   | Checked by   | Result |
| ---------------------------------------------------------------- | -------------------------------------------------------------------- | ------------ | ------ |
| A card is dropped where another card just left, whose save fails | Both keep their own place, and no two cards share a rank             | Unit         | Pass   |
| One card is moved several times quickly                          | Saves go out one at a time, and the last place wins                  | Unit, script | Pass   |
| A save fails while newer changes to the card are waiting         | All are undone together. Retry sends them all in one save            | Unit         | Pass   |
| A save fails while the same card is being dragged again          | The drag goes on, and the drop counts as the newer change            | Script       | Pass   |
| A card moves within Done                                         | It keeps its completion time                                         | Unit         | Pass   |
| A card leaves Done and that save fails                           | It gets its old completion time back                                 | Unit         | Pass   |
| A card is dropped in a column whose cards are all hidden         | It goes to the top                                                   | Unit, script | Pass   |
| A column crosses the 50-card limit during a drag                 | The list doesn't jump                                                | Script       | Pass   |
| The window is resized during a drag                              | The card goes back                                                   | Script       | Pass   |
| The mouse is let go outside the window                           | The card lands in the last open gap, and nothing gets stuck          | Script       | Pass   |
| Columns are scrolled to different heights                        | Right and then Left returns to the same card                         | Script       | Pass   |
| A new title no longer matches the search                         | The drawer stays open. Closing it moves focus to the search box      | Script       | Pass   |
| A title is left blank by clicking away                           | The old title stays                                                  | Script       | Pass   |
| A title is very long and has no spaces                           | It wraps                                                             | Script       | Pass   |
| Esc is pressed three times quickly with a card open              | The card closes, and the browser stays on the page                   | Browser      | Pass   |
| A link names a card that doesn't exist                           | The board opens, and a message says so                               | Browser      | Pass   |
| Copy link is pressed with filters on                             | The copied link has the filters and the open card                    | Browser      | Pass   |
| The browser refuses to copy a link                               | A message says so, and points to the address bar                     | Browser      | Pass   |
| A link has filter values that don't exist                        | They are ignored                                                     | Unit, script | Pass   |
| A link opens a card that its own filters hide                    | The card opens anyway                                                | Script       | Pass   |
| The search has accents or special characters                     | "jose" finds "José", and ".\*(" is ordinary text                     | Unit         | Pass   |
| The page stays open past midnight on Sunday                      | The strip moves on to the new week                                   | Script       | Pass   |
| The clocks change within the six weeks                           | Every week still runs from Monday to Sunday                          | Unit         | Pass   |
| The device uses another time zone or language                    | All 24 finished cards fall in the six weeks, and dates don't collide | Script       | Pass   |
| The browser blocks local storage                                 | Everything works, but the theme is forgotten on reload               | Unit, script | Pass   |
| The browser is set to a very large font size                     | Cards grow with their text                                           | Browser      | Pass   |
| The page is reloaded                                             | The original board comes back, because tasks live only in memory     | Script       | Pass   |

## Not run

| What                                             | Result  | Why                                                                                    |
| ------------------------------------------------ | ------- | -------------------------------------------------------------------------------------- |
| Real phones and tablets                          | Not run | None available. Touch was only simulated                                               |
| Screen readers (NVDA, JAWS, VoiceOver, TalkBack) | Not run | Names, roles and announcements were checked by script, but nobody has listened to them |
| Firefox and Safari                               | Not run | Not available                                                                          |

## Known gaps

- **First opening of the drawer.** In a browser that has never shown it, the slide can pause for up
  to 0.1 seconds. The graphics driver is preparing the blur and shadow for the first time. Chrome
  keeps the result, and from its third start on there was no pause.
- **Shared links don't include moves.** They carry the filters and the open card. Tasks live only in
  memory, so everyone starts from the original board.
- **One accessibility finding is left as it is.** The axe scanner wants a card's spoken label to
  repeat all of its visible text in order. The label starts with the title instead and spells out
  the rest, such as "0 of 5 subtasks done", because that is easier to listen to.
