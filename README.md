# Marcy Notebook

Mobile-first study modes for the Marcy Lab School curriculum:

- **Python Path (`/game`)** — swipe a challenge card left or right, or choose an answer button. Each answer has feedback and a linked curriculum lesson; XP, accuracy, streak and progress are saved in the browser.
- **Study Reels (`/reels`)** — read in a full-screen vertical feed, browse the curriculum from the top panel, and swipe up or down anywhere in the reading area to turn a viewport-sized page. Save individual sections to your local bookmarks and share a link to the exact section. Long sections automatically paginate at line boundaries, with no inner reading scroll. Adjacent sections are pre-rendered. Use Previous/Next buttons, keyboard arrows, or the mouse wheel to turn pages. The reader remembers your location and uses the notebook's cached curriculum.
- **Bookshelf (`/bookshelf`)** — the existing searchable terminal-based book reader.

On phones, touch-first tablets, and narrow windows, the notebook opens directly into Python Path and only Python Path and Study Reels are available. Direct bookshelf or lesson links open the matching Reels view. Desktop retains the terminal and bookshelf.

Progress is local to the browser, and no sign-in is needed. To run the study-mode tests with Node 22.6 or newer:

```bash
node --experimental-strip-types --test tests/study-modes.test.mjs
npm run lint
npm run build
```

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
