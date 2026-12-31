# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Middle schoolers, about 11 to 14, who play a friend or the computer. They play on a phone or a school laptop, often with the friend in the same room or on a call. Parents see the site too, and need to trust it at a glance.

## Product Purpose

Monster Research is an online card game built on the site's own monsters: easy to learn, with a real choice on every turn. Success is a first match that a child finishes without help, and a rematch right after it.

## Positioning

Every card is one of 310 one-of-a-kind monsters from the site's own research files. The game takes the board and growing costs of Magic and the type match-ups of Pokemon, and leaves out energy cards, blocking and stack rules.

## Operating Context

- Two players share a 6-digit game code, or one player plays the computer.
- A match runs about 7 turns for each player.
- The Monsters page keeps the original gallery, votes and leaderboard.

## Capabilities and Constraints

- Players have no account, type no names and cannot chat. They pick a made-up name and send set reactions.
- The site keeps a random player ID and the match itself. The cookie with the ID ends after 7 days, and a daily job deletes a match within 8 days.
- The server checks each move in a live match and never sends a player the other hand or a draw pile.
- The first set has 60 cards in five types: Candy, Dream, Cosmic, Wild and Storm. Each deck has 20 cards.
- Card packs and deck building come later, after the first real playtests.

Terms: hearts (a player's life), energy (pays for cards), power and health (a monster's numbers), super hit (a type bonus), ability.

## Brand Commitments

- The name is Monster Research. Players are its researchers.
- The monster art stays as it is.
- Voice: a funny friend who explains a rule in one short sentence. Say what to do next. Never talk down, never shout, no slang that ages.

## Evidence on Hand

- Monster art: `backups/monster-images` (310 monsters, 304 images) and `public/cards` (the 60 cards).
- Card balance: `lib/game/rules.test.ts` plays 8,000 matches and fails when a deck leaves 45% to 55%.
- There are no player quotes, player counts or awards. Never invent them.

## Product Principles

1. One sentence explains any rule. If it needs two, change the rule.
2. The next useful move is always visible.
3. Losing is quick and friendly, and the rematch is one tap away.
4. Collect nothing about a child that the game does not need.
5. The monsters are the stars. The interface serves them.

## Accessibility & Inclusion

WCAG 2.2 AA. Every action works by keyboard and by touch. Types and states never rely on color alone. Motion respects the reduced-motion setting.
