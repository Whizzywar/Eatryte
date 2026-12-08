# Add Sanity to the Eatryte blog

Your blog posts will be written in Sanity (an admin page) and shown on your website automatically.

## What I changed in your files

I read your real `Blog.jsx`, `BlogPost.jsx`, `data.js` and `App.jsx` and merged Sanity into them:

- **`src/pages/Blog.jsx`:** your page with Sanity added. Your design is unchanged, including your edit that removed the dark "From the Eatryte kitchen" card from the sidebar. New: it loads posts from Sanity, and shows a loading state, an error message, and "No stories yet".
- **`src/pages/BlogPost.jsx`:** your page with Sanity added. Same layout, same `NotFound`. It shows the rich text written in Sanity, and still shows your old posts from `data.js`.
- **`src/data.js`: no change.** Your three posts stay as the backup until Sanity is set up. Your file has no `IMG.blog`, so a post without a photo uses your hero photo.
- **`src/App.jsx`: no change.** Your `/blog` and `/blog/:slug` routes already work.

## What is in this folder

| File in this folder | Copy it to | What it does |
|---|---|---|
| `package.json` and `package-lock.json` | your project root (replace the old ones) | adds the two Sanity packages, nothing else changed |
| `.env.example` | copy as `.env` in your project root | holds your Sanity project ID |
| `src/lib/sanity.js` | `src/lib/sanity.js` | connects to Sanity and holds the queries |
| `src/lib/useSanity.js` | `src/lib/useSanity.js` | loads posts, and falls back to `POSTS` in `data.js` until Sanity is set up |
| `src/pages/Blog.jsx` | `src/pages/Blog.jsx` | the blog page: featured story, list, search, categories |
| `src/pages/BlogPost.jsx` | `src/pages/BlogPost.jsx` | a single post (keeps your design and your `NotFound` page) |
| `studio/` (the whole folder) | your project root, next to `src/` | your ready-made Sanity admin page, with the "Blog post" form already set up |
| `studio/scripts/migrate-posts.mjs` | (inside `studio/`) | optional: copies your 3 existing posts into Sanity for you |

Your routes (`/blog` and `/blog/:slug`) are already set up in `src/App.jsx`, so nothing changes there.

## Part 1: Set up the Sanity Studio (your admin page)

The `studio/` folder is already complete. You only need a Sanity project ID.

1. Go to https://www.sanity.io/manage, sign in, click **Create new project**, name it "Eatryte", and keep the dataset as `production` (public). Copy the **Project ID**.
2. Copy the whole `studio/` folder into your project root (next to `src/`).
3. Open `studio/project.js` and replace `your_project_id` with your Project ID. This is the only place you need to type it.
4. Install and run it:
   ```bash
   cd studio
   npm install
   npm run dev
   ```
   Open http://localhost:3333 and you will see "Blog post".
5. Write a post: title, click **Generate** for the slug, date, category, main image, short summary and the story. Click **Publish**. Posts that are not published never appear on your website.
6. Put the studio online so you can post from any device:
   ```bash
   npm run deploy
   ```
   Your admin page will be at `https://eatryte.sanity.studio`. If that name is taken, change `studioHost` in `studio/sanity.cli.js`.

## Part 2: Connect the website

1. Replace `package.json` and `package-lock.json` with the ones in this folder, then run:
   ```bash
   npm install
   ```
   (Or keep your files and run `npm i @sanity/client@6 @portabletext/react@4`. These versions work with React 18 and with Node 18 or newer. Do not install `@portabletext/react` version 7 or 8: they need React 19 and fail with an `ERESOLVE` error.)
2. Copy the four files in `src/` into your project, as shown in the table.
3. Create `.env` in the project root with the same Project ID you used in `studio/project.js`:
   ```
   VITE_SANITY_PROJECT_ID=your_project_id
   VITE_SANITY_DATASET=production
   ```
   The project ID is not a secret.
4. **Allow your website** (or posts will not load): at https://www.sanity.io/manage, open your project, go to **API**, then **CORS origins**, and add `http://localhost:5173` and your live address (for example `https://eatryte.com`). Leave "Allow credentials" off.
5. Restart with `npm run dev`. Your published posts appear on `/blog`.

## Part 3 (optional): Move your 3 existing posts into Sanity

Your current posts live in `data.js`. Once you set the project ID, the site shows only Sanity posts, so move them first. You can type them into the studio by hand, or use the helper:

1. **Preview first** (changes nothing). Run this from the `studio/` folder:
   ```bash
   npm run migrate
   ```
   It lists each post with its address, date, number of paragraphs, and whether its photo file was found in `public/Images`.
2. **Create a token:** at https://www.sanity.io/manage, open your project, go to **API**, then **Tokens**, add a token with **Editor** permission, and copy it. Keep it private and never put it in your website's `.env`.
3. **Create the posts:**
   ```bash
   # Mac / Linux
   SANITY_WRITE_TOKEN=your_token npm run migrate:run
   # Windows PowerShell
   $env:SANITY_WRITE_TOKEN="your_token"; npm run migrate:run
   ```
   It uploads the photos, converts the dates, and publishes the posts. Running it again updates them and never creates duplicates.
4. Open the studio and check them. Posts have no category yet. You can pick one in the studio.

## Going live

- On Vercel or Netlify, add `VITE_SANITY_PROJECT_ID` and `VITE_SANITY_DATASET` in the project's environment variables, then redeploy once.
- After that, new posts appear on the site on their own, usually within a minute. You never redeploy to publish.
- Your host must already send every path to `index.html` (see your README), otherwise opening `/blog/some-post` directly shows an error.

## Good to know

- **Until you set `VITE_SANITY_PROJECT_ID`**, the blog keeps showing the posts in `data.js`. Once it is set, only Sanity posts show, so copy your existing posts into Sanity first. A Sanity project with no published posts shows "No stories yet".
- **Categories** (News, Recipes, Stories, Events) are listed in `studio/schemaTypes/post.js`. Edit that list to rename them. They become the filter buttons on the blog page.
- **Photos:** upload landscape photos at least 1600px wide, and fill in the alternative text.
- **WhatsApp and Facebook link previews** will not show each post's own title and image, because the site draws its pages in the browser. Google can still read the posts.
