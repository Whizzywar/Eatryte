import { useEffect, useState } from "react";
import { sanity, sanityReady, POSTS_QUERY, POST_QUERY } from "./sanity";
import { POSTS } from "../data";

function useFetch(query, params, enabled) {
  const [state, setState] = useState({ data: null, loading: enabled, error: null });
  const key = JSON.stringify(params);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    sanity
      .fetch(query, params)
      .then((data) => !cancelled && setState({ data, loading: false, error: null }))
      .catch((error) => {
        // Shows the real reason in the browser console (press F12), for example a CORS or dataset problem
        console.error("Sanity request failed:", error);
        if (!cancelled) setState({ data: null, loading: false, error });
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, key, enabled]);

  return state;
}

export function usePosts() {
  const { data, loading, error } = useFetch(POSTS_QUERY, {}, sanityReady);
  if (!sanityReady) return { posts: POSTS, loading: false, error: null };
  return { posts: data || [], loading, error };
}

export function usePost(slug) {
  const { data, loading, error } = useFetch(POST_QUERY, { slug }, sanityReady);
  if (!sanityReady) {
    return { post: POSTS.find((p) => p.slug === slug) || null, loading: false, error: null };
  }
  return { post: data, loading, error };
}