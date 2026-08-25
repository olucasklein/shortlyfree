import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const STORAGE_KEY = 'shortlyfree.owner';

function randomToken() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Identifies who created a link. Kept in localStorage instead of derived from the
 * caller's IP, so people behind the same NAT or carrier never see each other's links.
 */
let cachedToken: string | null = null;

export function getOwnerToken(): string {
  if (cachedToken) return cachedToken;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      cachedToken = stored;
      return stored;
    }
    const token = randomToken();
    localStorage.setItem(STORAGE_KEY, token);
    cachedToken = token;
    return token;
  } catch {
    // private mode or blocked storage: history won't persist across reloads
    cachedToken = randomToken();
    return cachedToken;
  }
}

export const api = axios.create({ baseURL: API_BASE_URL });

api.interceptors.request.use((config) => {
  config.headers['x-owner-token'] = getOwnerToken();
  return config;
});
