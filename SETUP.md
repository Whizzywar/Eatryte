# Eatryte blog with Sanity: setup guide

Two parts: the **Studio** (the admin page where you write posts) and your **website** (which shows them).

## Part 1: Create the Studio

1. In a new folder next to your website, run:
   ```bash
   npm create sanity@latest
   ```
   Log in or sign up when asked. Choose: create a new project (name it "Eatryte"), use the default dataset (`production`, public), choose JavaScript, the "Clean" template, and npm.
2. Copy `studio/schemaTypes/post.js` into the studio's `schemaTypes/` folder, and replace the studio's `schemaTypes/index.js` with the one in this guide.
3. Start the studio:
   ```bash

   npm create sanity@latest
   npm run dev
   ```
   Open http://localhost:3333. You will see "Blog post" in the menu.
4. Write a first post. Fill in title, click **Generate** next to the slug, choose a date, category, main image, short summary, and the story. Click **Publish**. Nothing appears on your website until you publish.
5. Put the studio online so you can post from any device:
   ```bash
   npx sanity deploy
   ```
   Pick a name, for example `eatryte`, and your admin page will be at `https://eatryte.sanity.studio`.


## Part 2: Connect your website

1. Find your **project ID** in the studio's `sanity.config.js`, or at https://www.sanity.io/manage.
2. **Allow your website** (required, or posts will not load): at https://www.sanity.io/manage, open your project, go to **API**, then **CORS origins**, and add:
   - `http://localhost:5173`
   - your live website address, for example `https://eatryte.vercel.app`

   Leave "Allow credentials" off.
3. In your website folder, install the two packages. **Check your React version first** (in `package.json`):
   - **React 18** (for example `"react": "^18.3.1"`): use version 6 of the rich-text package. The newest versions (7 and 8) need React 19 and will stop with an `ERESOLVE` error.
     ```bash
     npm i @sanity/client @portabletext/react@6
     ```
   - **React 19:**
     ```bash
     npm i @sanity/client @portabletext/react
     ```
4. Copy these files into your website:
   - `website/src/lib/sanity.js` to `src/lib/sanity.js`
   - `website/src/lib/useSanity.js` to `src/lib/useSanity.js`
   - `website/src/pages/Blog.jsx` to `src/pages/Blog.jsx` (replaces your current one)
   - `website/src/pages/BlogPost.jsx` to `src/pages/BlogPost.jsx` (replaces your current post page)
5. Create a file named `.env` in the website's root folder (next to `package.json`), using `website/.env.example` as the template:
   ```
   VITE_SANITY_PROJECT_ID=your_project_id
   VITE_SANITY_DATASET=production
   ```
6. Check that your routes include both pages:
   ```jsx
   <Route path="/blog" element={<Blog />} />
   <Route path="/blog/:slug" element={<BlogPost />} />
   ```
7. Restart the dev server (`npm run dev`). Your published posts now appear on the blog page.

## Going live

- On Vercel, open your project, go to **Settings**, then **Environment Variables**, add `VITE_SANITY_PROJECT_ID` and `VITE_SANITY_DATASET`, then redeploy once.
- After that, **new posts appear on your site by themselves**. You never redeploy to publish. Changes can take up to a minute to show, because Sanity caches reads.

## Good to know

- **Before you set the project ID**, the blog keeps showing the posts in `src/data.js`, so your site never breaks halfway through setup. Once the ID is set, only Sanity posts show.
- **Categories** come from the list in `post.js` (News, Recipes, Stories, Events). Edit that list to rename them. They become the filter chips on the blog page.
- **Photos:** upload landscape photos at least 1600px wide. Add alternative text for each. It helps people using screen readers and helps search engines.
- **Unpublished or draft posts** never show on the website.
- **Sharing and search:** your website draws pages in the browser, so Google can read posts, but WhatsApp and Facebook link previews will not show each post's own title and image. If that matters later, it can be fixed with pre-rendering.
