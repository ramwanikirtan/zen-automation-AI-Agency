# Zen Automation website

Next.js app. The approved design is `../design/zen-home.html`.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the site at http://localhost:3000 |
| `npm run build` | Builds the site for production |
| `npm test` | Checks that the garden code and stylesheet still match the design |
| `npm run test:design` | Compares the built site with the design in Chrome. |
| `npm run test:live` | Tries to break into the real database. Needs the keys in `.env.local` |
| `npm run test:dashboard` | Tests the dashboard in Chrome on the real database, with temporary entries. Run `npm run build` first |
| `npm run invite -- name@example.com` | Gives someone a dashboard login. They get an email to choose a password |
| `npm run hungarian` | Writes `HUNGARIAN-REVIEW.md`, the list of Hungarian texts a native speaker still has to check |
| `npm run typecheck`, `npm run lint` | Code checks |

- Words: the `content/` folder. The team and questions come from the dashboard at `/admin`
- Database changes: `supabase/migrations/`
- Page sections: `components/home/`. The other pages: `components/site/` and `styles/pages.css`
- Copied from the design, do not edit: `styles/site.css`, `lib/garden/garden.js`
