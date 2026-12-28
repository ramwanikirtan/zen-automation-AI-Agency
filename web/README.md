# Zen Automation website

Next.js app. The approved design is `../design/zen-home.html`.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the site at http://localhost:3000 |
| `npm run build` | Builds the site for production |
| `npm test` | Checks that the garden code and stylesheet still match the design |
| `npm run test:design` | Compares the built site with the design in Chrome. Run `npm run build` first |
| `npm run test:live` | Tries to break into the real database. Needs the keys in `.env.local` |
| `npm run typecheck`, `npm run lint` | Code checks |

- Words: `content/home.ts`
- Page sections: `components/home/`
- Copied from the design, do not edit: `styles/site.css`, `lib/garden/garden.js`
