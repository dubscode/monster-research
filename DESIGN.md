---
name: Monster Research
description: A monster card game printed like five cereal boxes.
colors:
  candy: "#ff76a8"
  dream: "#b99aff"
  cosmic: "#62a6ff"
  wild: "#43d075"
  storm: "#ffd326"
  plate: "#17120f"
  panel: "#ffffff"
  hurt: "#c8102e"
typography:
  display:
    fontFamily: "Dela Gothic One, sans-serif"
    fontSize: "clamp(1.75rem, 5.2vw, 3.5rem)"
    fontWeight: 400
    lineHeight: 1.05
  headline:
    fontFamily: "Dela Gothic One, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 400
    lineHeight: 1.25
  title:
    fontFamily: "Libre Franklin, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 1.4
  body:
    fontFamily: "Libre Franklin, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  button:
    fontFamily: "Libre Franklin, sans-serif"
    fontSize: "1rem"
    fontWeight: 800
    lineHeight: 1.25
  label:
    fontFamily: "Libre Franklin, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.333
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  full: "9999px"
spacing:
  xs: "6px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "32px"
  section: "64px"
components:
  button-main:
    backgroundColor: "{colors.plate}"
    textColor: "{colors.panel}"
    typography: "{typography.button}"
    rounded: "{rounded.lg}"
    padding: "8px 20px"
    height: "48px"
  button-plain:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.plate}"
    typography: "{typography.button}"
    rounded: "{rounded.lg}"
    padding: "8px 20px"
    height: "48px"
  button-plain-hover:
    backgroundColor: "{colors.storm}"
    textColor: "{colors.plate}"
  code-input:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.plate}"
    rounded: "{rounded.lg}"
    padding: "0 12px"
    height: "48px"
  ability-mark:
    backgroundColor: "{colors.plate}"
    textColor: "{colors.panel}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 6px"
  fact-panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.plate}"
    rounded: "{rounded.xl}"
    padding: "32px"
---

# Design System: Monster Research

## Overview

**Creative North Star: "The Cereal Aisle"**

Five decks are five cereals. A player takes a box off the shelf, and the match plays on the back of the box. The game looks like flat packaging: one ink per monster type over whole regions, one black for all type and rules, and white panels for facts.

The monster art is the only shaded, detailed thing on screen. Everything around it stays flat so the art leads.

This system covers the game: the home shelf, lesson, join page, match board and parents page. Its source is `components/game/`, with tokens in the "The game" block of `assets/globals.css`. The game has one look and does not change with the light or dark theme.

**The gallery is separate.** `/monsters` is the older gallery. It keeps the stock shadcn look: purple primary, Inter, light and dark themes. Do not carry its tokens into the game, or the game's into it.

**Key Characteristics:**
- The page takes the ink of the chosen deck.
- Black type and 2px black rules on flat color.
- White panels, ruled like a nutrition label.
- States are printed as words.
- Changes snap, overshoot a little and settle.

## Colors

Five bright, flat inks, one black and one white. All five inks carry black text at 7.4:1 or better.

### Primary

Each ink belongs to one monster type. Set `data-ink` to the type on a region, then paint with `var(--ink)`. `TypeIcon` draws the icon.

| Type | Ink token | Color | Icon | Box name |
| --- | --- | --- | --- | --- |
| Candy | `candy` | Pink | Wrapped candy | Candy Clusters |
| Dream | `dream` | Violet | Moon and star | Dream Flakes |
| Cosmic | `cosmic` | Blue | Orbit | Cosmic Hoops |
| Wild | `wild` | Green | Trees | Wild Puffs |
| Storm | `storm` | Yellow | Storm cloud | Storm Crisps |

Two inks have a second job. Yellow is also the energy coin, the hover fill, the Legendary tag, the word "Ready" and the outline of a selected hand card. Green also backs floating gains such as "+3".

### Neutral
- **Plate** (`plate`): the one black. All type on ink and white, all borders, the main button, the hand tray and the footer.
- **Panel** (`panel`): white. Fact panels, plain buttons, inputs, and text on black.
- **Hurt** (`hurt`): red for damage. A floating hit is white on red. Low hearts and a monster's lowered health are red on white (5.9:1). Red straight on an ink is only 2.4:1 to 4.1:1, so a monster's number gets a white chip.

### Named Rules

**The One Ink, One Type Rule.** An ink that fills a deck's region or card names its type. Show the type's icon or name with it, because the color alone is not enough.

**The Black On Ink Rule.** Text on an ink is always plate. White on the inks reaches 2.5:1 at best.

**The Word Rule.** A state always carries a word, never only a color: "Ready", "Resting", "Asleep", "KO!", "Their turn". A playable hand card is the one state without a visible word. Its coin turns yellow, the card rises, and screen readers hear "You can play it."

## Typography

**Display Font:** Dela Gothic One (with sans-serif)
**Body Font:** Libre Franklin (with sans-serif)

**Character:** Fat box lettering for names and numbers, and a plain packaging grotesk for everything a player has to read.

### Hierarchy
- **Display** (400, 28px to 56px, 1.05): the title on the home and join pages. Dela has one weight; do not fake a bold.
- **Headline** (400, 36px, 1.25): section titles. 30px on a phone. Titles on the waiting, parents and error pages go from 30px to 48px.
- **Numbers** (Dela, sized by place): hearts, power, health, cost, hit results and the game code.
- **Title** (800, 20px): headings inside a panel, over a 4px rule. Card names use 16px.
- **Body** (400, 16px, 1.5): rules and facts. Lead lines use 18px and are at most 50 to 60 characters wide.
- **Button** (800, 16px, 1.25): button labels in sentence case.
- **Label** (700 to 800, 12px to 14px): ability marks, state words and counts. 12px is the smallest text.

Box names scale with the box, using container units: 18cqw for the type and 10cqw for the cereal.

## Layout

**Pages.** `GamePage` gives every page except the board a header, one flood of ink and a black footer. Content is at most 72rem wide, with 16px side padding, or 24px from 640px. Home sections stand 64px apart.

**Shelf.** Five boxes share one row on a black shelf. The chosen box faces out and takes 2.6 shares of the width to a side's 1, or 5.2 on a phone. The others show their sides: icon and name on a phone, plus a strip of art when there is room. From 1024px, the play buttons stand right under the chosen box.

**Card grid.** 2 columns, then 3 from 640px and 4 from 1024px.

**Board.** The board fills the viewport height. The other player's ink is on top, yours is below, and they meet at a dotted tear line. The black hand tray is at the bottom. From 1024px there are three columns: 15rem for player panels, the monsters, and 18rem for card facts. On a phone these stack in one column. The board is at least 37rem tall, or 40rem from 1024px; shorter screens scroll.

**The One Card Size Rule.** The card width, `--card`, is set once on the board: `clamp(4rem, min(21.5vw, 17.5dvh), 10.5rem)`. Tiles, empty spots and hand cards all use it. The numbers on a tile and the height of the hand tray derive from it.

- `21.5vw` fits four monsters across a phone.
- `17.5dvh` fits both rows and the hand into the height.
- `4rem` and `10.5rem` are the smallest and largest card.

To resize the board, change this one value. Do not give a part its own width. On the board, `--card` replaces the shadcn color variable of the same name, so do not use shadcn's `bg-card` there.

## Elevation & Depth

The game is flat. It has no drop shadows, gradient shading or blur. Depth comes from 2px black rules, blocks of ink, and movement: a selected or playable card rises.

### Shadow Vocabulary
- **Target mark** (`box-shadow: 0 0 0 3px #ffffff, 0 0 0 6px #17120f`): two hard rings from the `aim-mark` utility, on anything the selected card can hit.

### Named Rules

**The Target Mark Rule.** A target mark is a white ring inside a black ring, because it must hold on all five inks. White alone fades on yellow (1.4:1), and black alone runs into the card's own black border. Never swap in a type color. The mark comes with the result in words or numbers.

## Shapes

Small, even corners, like cut card. Marks use 4px, menu items 6px, buttons and board cards 8px, and full cards and large panels 12px. Coins and step numbers are circles.

Rules are solid plate. Borders are 2px. Inside panels, a 10px rule opens the facts, a 4px rule sits under a heading, and thin rules split rows. Empty board spots have a 2px dashed border. The dotted tear line marks where two players meet, and nothing else uses it.

## Components

### Buttons

`GameButton` in `components/game/button.tsx` is the one button component: a printed label with a black rule.

- **Shape:** 48px minimum height, 2px plate border, 8px corners.
- **Main** (`look='main'`, the default): white on black, for the next useful action. Hover drops the black to 85%.
- **Plain** (`look='plain'`): black on white, for the other choices. Hover turns yellow.
- **Press:** shrinks to 95% with the snap curve over 200ms.
- **Disabled:** 50% opacity.
- **Links:** use `asChild` to give a link this look.
- **End turn:** plain while there are moves left, then main with a small bounce when there are none.

Small inline actions such as "New name" and "Leave" are text links at least 44px tall, not a second button style.

### Focus

A 4px plate outline with a 2px gap. On a black region, set `--focus` to `var(--color-panel)`; the footer and hand tray do this.

### Cereal Box

The deck picker is a radio group drawn as boxes. The front has the type and cereal name on ink, a curved edge over the art, and a white facts strip with a barcode. The side has the icon and a vertical name. Choosing a box floods the page with its ink over 300ms.

### Cards
- **Hand card:** square art, cost coin top left, ability icon bottom left, power and health on the type's ink. A white coin turns yellow when the card is playable.
- **Full card:** adds the name, ability and one funny line on white. A legendary carries the word on a yellow tag.
- **Monster tile:** art with a state strip, then power and health. "Ready" is yellow on black. "Resting" and "Asleep" are black on white, and a sleeping monster's art turns gray. A guard shows a shield, and a bubble shows a white ring.
- **Selected:** a 4px outline, plate on the board and yellow in the black hand tray.
- **Target:** the target mark, plus what the hit does, such as "-1" or "KO!", and what comes back, such as "pops yours". A player target reads "Hit" with the name and the hearts before and after.

### Ability Mark

The ability's icon with its name, white on black. Only hand cards and guard tiles show the icon alone; the facts panel gives the name when the card is selected.

### Panels
- **Fact panel:** white, 2px plate border, 12px corners, 20px padding or 32px from 640px.
- **Board panels:** the same with 8px corners and tighter padding. The card facts panel always says what to do next.

### Inputs / Fields

The game code field is white, 48px tall, with a 2px plate border, 8px corners and heavy 18px numbers. Its label stays above it. Focus uses the standard outline.

### Menus

The reaction and quit menus open as white panels with a 2px border and no shadow. Items are at least 44px tall and turn yellow on focus. Menus render outside the board, so they set the `game` class and label font themselves.

### Result

A dialog over 60% black: the winning art, the result in display type on your ink, and actions on white. A win also pours cereal pieces in your ink.

### Motion

New cards, a chosen box and the result snap in over 320ms with an overshoot. Attackers jump at their target and the target shakes. With reduced motion, jumps, shakes, bounces and the cereal pour are off. Floating numbers and reactions still show, but do not glide.

## Do's and Don'ts

### Do:
- **Do** set a type's color with `data-ink` and `var(--ink)`.
- **Do** put a word on every state.
- **Do** use the target mark for anything that can be hit.
- **Do** size board parts from `--card`.
- **Do** use `GameButton` for every button-shaped action.
- **Do** keep touch targets at least 44px tall.
- **Do** keep the monster art as it is.

### Don't:
- **Don't** put white text or red text on an ink.
- **Don't** use a color alone to show a type or a state.
- **Don't** add drop shadows, gradient shading or glows.
- **Don't** use shadcn's theme colors in the game.
- **Don't** add motion without a reduced-motion version.
