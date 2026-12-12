import { createClient } from "@sanity/client";

const projectId = import.meta.env.VITE_SANITY_PROJECT_ID; "otb75znj"
const dataset = import.meta.env.VITE_SANITY_DATASET || "production";

// If no project ID is set yet, the site falls back to the posts in src/data.js.
export const sanityReady = Boolean(projectId);

export const sanity = createClient({
  projectId: projectId || "missing",
  dataset,
  apiVersion: "2025-01-01",
  useCdn: true, // fast, cached reads. A public dataset needs no secret key.
});

// All posts for the blog page. The names match the fields the Blog page already uses.
export const POSTS_QUERY = `*[_type == "post" && defined(slug.current)] | order(publishedAt desc){
  _id,
  title,
  excerpt,
  category,
  "slug": slug.current,
  "date": publishedAt,
  "img": mainImage.asset->url,
  "alt": mainImage.alt
}`;

// One post, with its full story text.
export const POST_QUERY = `*[_type == "post" && slug.current == $slug][0]{
  _id,
  title,
  excerpt,
  category,
  "slug": slug.current,
  "date": publishedAt,
  "img": mainImage.asset->url,
  "alt": mainImage.alt,
  body[]{
    ...,
    _type == "image" => { ..., "url": asset->url }
  }
}`;

// Ask Sanity's image service for a smaller, optimised version of a photo.
export const sized = (url, width) =>
  url && url.includes("cdn.sanity.io") ? `${url}?w=${width}&auto=format` : url;
