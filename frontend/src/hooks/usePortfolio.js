import { useEffect, useState } from 'react';
import { fallbackPortfolio } from '../data/fallbackPortfolio';

const API_URL = import.meta.env.VITE_API_URL || '/api/portfolio';

/**
 * Loads content from the Express API.
 *
 * The bundled copy in data/fallbackPortfolio.js is used if the request
 * fails, so the page is never blank just because the API is asleep —
 * which matters on free hosting tiers that cold-start.
 */
export function usePortfolio() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | live | offline

  useEffect(() => {
    const controller = new AbortController();
    // Don't let a cold-starting server hang the page.
    const timeout = setTimeout(() => controller.abort(), 6000);

    async function load() {
      try {
        const res = await fetch(API_URL, { signal: controller.signal });
        if (!res.ok) throw new Error(`API responded ${res.status}`);
        const json = await res.json();
        if (!json?.profile) throw new Error('Payload missing profile');
        setData(json);
        setStatus('live');
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.warn('Portfolio API unavailable, using bundled content:', err.message);
        }
        setData(fallbackPortfolio);
        setStatus('offline');
      } finally {
        clearTimeout(timeout);
      }
    }

    load();
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  return { data, status };
}
