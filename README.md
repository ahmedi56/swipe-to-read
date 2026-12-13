# Swipe to Read

A playful, mobile-first web app that turns scrolling into reading. Young readers swipe through
book cards, save free public-domain books, read them in a page-turning reader, earn stars and
badges, and share what they learned in small reading circles with a guide.

## Run it (one command)

```bash
npm install && npm run dev
```

Open the address it prints (usually http://localhost:5173). With no settings the app runs in
**demo mode**: your progress stays in your browser and other readers are marked sample data.

## Features

- **Swipe feed**: right to save, left to skip, up to read (buttons and arrow keys work too).
- **Topics** chosen at first launch: environment, animals, respecting differences, friendship, science, adventure. The feed mixes them.
- **Free, legal books only**: public-domain titles from Project Gutenberg. The reader opens offline with each book's first pages; "Load the full book" pulls the whole text, and "Find more free books" searches the Gutendex API. Covers come from Open Library when online.
- **Reader** with a page-turn effect; progress is saved per book.
- **Match by mood**: "You and 3 others are reading this", with confetti and a happy book buddy.
- **Reading circles** per book: post what you learned, your opinion, or a question. Guides can pin answers.
- **Friendly challenge**: 2 points a page, 10 for a takeaway, a weekly group leaderboard and badges. Stars fly into the points counter. After 10 swipes the feed shows a "time to read" card.
- **English, German and Arabic** interface (Arabic switches to right-to-left).
- Animations are short and turn off with the device's reduced-motion setting or the "Less motion" switch.

## Shared mode with Supabase

1. Create a free Supabase project.
2. Run `supabase/schema.sql` in its SQL editor and turn on anonymous sign-ins.
3. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. `npm run dev`. Saved books, circles and points are now shared with everyone using the same project.

## Builds

- `npm run build` makes a normal web build in `dist/`.
- `npm run build:single` makes one self-contained `index.html` in `dist-single/` with online features off (used for the Claude preview page, which can't fetch other sites).

Tech: React 18, Vite 5, Tailwind 3, Supabase JS.

## Quick look
Open `preview.html` in a browser for a single-file demo with online features off. `BUILD_PROMPT.md` is the brief the app was built from.

## About the data
In demo mode the other readers, circles and leaderboard entries are sample data. Books are public-domain texts from Project Gutenberg. No keys are included: `.env.example` has empty placeholders.

## License
Code: MIT, see `LICENSE`. Book texts are public domain.
