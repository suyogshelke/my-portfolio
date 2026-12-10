import { useEffect, useState } from 'react';

const GITHUB_API_URL = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace(/\/portfolio$/, '/github')
  : '/api/github';

/**
 * Loads live GitHub profile, language breakdown, contribution heatmap,
 * and repository activity from `/api/github`.
 */
export function useGitHub() {
  const [github, setGithub] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6500);

    async function load() {
      try {
        const res = await fetch(GITHUB_API_URL, { signal: controller.signal });
        if (!res.ok) throw new Error(`GitHub route returned ${res.status}`);
        const json = await res.json();
        setGithub(json);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.warn('GitHub telemetry unavailable:', err.message);
        }
      } finally {
        clearTimeout(timeout);
        setLoading(false);
      }
    }

    load();
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  return { github, loading };
}

