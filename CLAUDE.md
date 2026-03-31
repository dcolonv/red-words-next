# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Red Words is a gamified Next.js 14 web app for children to practice sight words ("red words") through 5 game modes: Flash Cards, Spelling Bee, Sentence Builder, Word Detective, and Create & Say. It uses Web Speech API for text-to-speech and speech recognition.

## Commands

- `pnpm dev` — Start dev server on localhost:3000
- `pnpm build` — Production build
- `pnpm start` — Run production server

No test runner or linter is configured.

## Architecture

**Single-component app**: The entire application lives in `app/components/RedWordsApp.js` (~674 lines). It uses a `screen` state variable for client-side routing between views (`"home"`, `"flashcards"`, `"spelling"`, `"builder"`, `"detective"`, `"create"`, `"manage"`). There are no Next.js page routes beyond the root — all navigation is internal state transitions.

**State management**: React hooks only (`useState`, `useEffect`, `useCallback`, `useRef`). The parent `RedWordsApp` component owns all state and passes callbacks/data to child sub-components defined in the same file.

**Data persistence**: localStorage under key `"red-words-data"` stores `customWords`, `stars`, and per-word `mastery` tracking. Loaded on mount via `loadData()`, saved via `saveData()`.

**Styling**: All CSS is inline via a shared `S` object with camelCase properties. No CSS framework or classes. Global animations (`fadeUp`, `popIn`, `starBurst`, `pulse`) are defined in `app/globals.css`. Fonts: Fredoka (headings) and Quicksand (body) from Google Fonts, configured in `app/layout.js`.

**Speech APIs**: `speak(text, rate)` wraps `window.speechSynthesis`. Speech recognition in CreateSay mode requires HTTPS (won't work in local dev without it).

**No backend**: No API routes, no database, no external HTTP calls. The app is fully client-side.

## Key Data Structures

- `DEFAULT_WORDS` — Array of 46 built-in sight words
- `SENTENCES_DB` — Maps words to arrays of example sentences (used by Sentence Builder and Word Detective)
- `GAME_MODES` — Configuration array with metadata for each game mode

## Tech Stack

- Next.js 14 (App Router) with JavaScript (not TypeScript)
- React 18 with client components (`"use client"`)
- pnpm package manager
- Deploys to Vercel
