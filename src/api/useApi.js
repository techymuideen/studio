import { useEffect, useState } from "react";
import fallback from "../data/fallback.json";

/**
 * Where the backend lives, if anywhere. The site runs standalone by default:
 * every page reads the bundled copy of the content in src/data/fallback.json.
 * To use the NestJS API instead, set VITE_API_URL (e.g.
 * http://localhost:3000/api) in studio/.env and restart Vite.
 */
export const API_URL = import.meta.env.VITE_API_URL || "";

const byNewest = (a, b) =>
  new Date(b.publishedAt ?? 0) - new Date(a.publishedAt ?? 0);

const words = (text) => text.trim().split(/\s+/).length;

const posts = fallback.posts
  .filter((post) => post.published)
  .map((post) => ({
    ...post,
    _id: post.slug,
    readingMinutes: Math.max(1, Math.round(words(post.content) / 200)),
  }))
  .sort(byNewest);
const books = fallback.books.map((book, i) => ({ ...book, _id: `book-${i}` }));
const tracks = fallback.tracks
  .map((track, i) => ({ ...track, _id: `track-${i}` }))
  .sort((a, b) => Number(!!b.favorite) - Number(!!a.favorite));

const unique = (values) =>
  [...new Set(values)].sort((a, b) => a.localeCompare(b));

/** Answers the same paths as the API, from the bundled copy. */
function localAnswer(path) {
  const url = new URL(path, "http://local");
  const [resource, id] = url.pathname.split("/").filter(Boolean);
  const query = Object.fromEntries(url.searchParams);

  if (resource === "posts") {
    if (id === "tags") return unique(posts.flatMap((post) => post.tags));
    if (id) return posts.find((post) => post.slug === id) ?? null;
    const q = query.q?.toLowerCase();
    return posts
      .filter((post) => !query.tag || post.tags.includes(query.tag))
      .filter(
        (post) =>
          !q ||
          [post.title, post.excerpt, ...post.tags].some((text) =>
            text.toLowerCase().includes(q),
          ),
      )
      .map((post) => {
        const summary = { ...post };
        delete summary.content;
        return summary;
      });
  }
  if (resource === "books") {
    return books.filter((book) => !query.shelf || book.shelf === query.shelf);
  }
  if (resource === "tracks") {
    if (id === "moods") return unique(tracks.map((track) => track.mood));
    return tracks.filter((track) => !query.mood || track.mood === query.mood);
  }
  return null;
}

/**
 * Fetches `path` from the API. Falls back to the bundled copy when the API
 * isn't configured or can't be reached.
 *
 * Returns { data, loading, notFound, offline }. `offline` is true only when an
 * API is configured but couldn't be reached.
 */
export function useApi(path) {
  const [state, setState] = useState(() => {
    if (API_URL) {
      return { data: null, loading: true, notFound: false, offline: false };
    }
    // Standalone: the answer is already here, so there's nothing to wait for.
    const data = localAnswer(path);
    return { data, loading: false, notFound: data === null, offline: false };
  });

  useEffect(() => {
    const showLocal = (offline) => {
      const data = localAnswer(path);
      setState({ data, loading: false, notFound: data === null, offline });
    };

    if (!API_URL) {
      showLocal(false);
      return undefined;
    }

    const controller = new AbortController();
    setState((prev) => ({ ...prev, loading: true }));

    fetch(`${API_URL}${path}`, { signal: controller.signal })
      .then(async (res) => {
        if (res.status === 404) {
          setState({
            data: null,
            loading: false,
            notFound: true,
            offline: false,
          });
          return;
        }
        if (!res.ok) throw new Error(`API answered ${res.status}`);
        const data = await res.json();
        setState({ data, loading: false, notFound: false, offline: false });
      })
      .catch((error) => {
        if (error.name === "AbortError") return;
        console.warn(
          `Couldn't reach ${API_URL}${path}; using offline copy.`,
          error,
        );
        showLocal(true);
      });

    return () => controller.abort();
  }, [path]);

  return state;
}

/** Value that only changes after it has stopped changing for `delay` ms. */
export function useDebounced(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}
