# Journal studio

Where posts, daily notes, achievements, goals, projects and certificates are written.
Everything published is public.

1. Create a Sanity project under your own account at sanity.io/manage, with a public dataset named `production`.
2. Put its id in `studio/.env`: `SANITY_STUDIO_PROJECT_ID=yourid`
3. `npm install`, then `npm run dev` to write locally, or `npm run deploy` to write from your phone.
4. Give the site the same id: `PUBLIC_SANITY_PROJECT_ID=yourid` in Vercel.
5. Add a Sanity webhook that calls a Vercel deploy hook, so publishing rebuilds the site.

Once one achievement, goal, project or certificate is published, Sanity's list replaces the
built-in one for that type. Add the whole list, not only the new item.
