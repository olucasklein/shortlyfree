import { useEffect, useState } from 'react';
import axios from 'axios';
import { Check, CheckCircle2, ClipboardPaste, Copy, ExternalLink } from 'lucide-react';
import Layout from '../components/Layout';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

interface LinkItem {
  shortCode: string;
  longUrl: string;
  hits: number;
  createdAt: string;
}

function stripProtocol(url: string) {
  return url.replace(/^https?:\/\//, '');
}

// splits "domain.com/l/abc123" into ["domain.com/l/", "abc123"] so the code can be highlighted
function splitShortUrl(url: string): [string, string] {
  const bare = stripProtocol(url);
  const i = bare.lastIndexOf('/');
  return i === -1 ? ['', bare] : [bare.slice(0, i + 1), bare.slice(i + 1)];
}

export default function Home() {
  const [longUrl, setLongUrl] = useState('');
  const [result, setResult] = useState<{ shortUrl: string; longUrl: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [history, setHistory] = useState<LinkItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  async function fetchHistory() {
    try {
      const res = await axios.get(`${API_BASE_URL}/history`);
      const items: LinkItem[] = res.data.history || [];
      items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setHistory(items);
    } catch {
      // best-effort, ignore failures
    } finally {
      setHistoryLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const url = longUrl.trim();
    if (!url) {
      setError('Paste a URL to continue.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await axios.post(`${API_BASE_URL}/shorten`, { longUrl: url });
      setResult({ shortUrl: res.data.shortUrl, longUrl: url });
      setLongUrl('');
      fetchHistory();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not shorten this link. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handlePaste() {
    setError('');
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) setLongUrl(text.trim());
    } catch {
      setError('Could not read the clipboard. Paste the URL manually.');
    }
  }

  async function copy(text: string, key: string) {
    setError('');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2000);
    } catch {
      setError('Could not copy the link. Please copy it manually.');
    }
  }

  const shortLinkFor = (shortCode: string) => `${window.location.origin}/l/${shortCode}`;

  return (
    <Layout>
      <div className="text-center max-w-lg mx-auto">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight text-ink text-balance">
          Shorten long links the simple way
        </h1>
        <p className="mt-3 text-gray-500">
          Paste your URL below and get a short link you can share anywhere.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 max-w-lg mx-auto flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0 sm:border sm:border-gray-200 sm:rounded-xl sm:p-1.5 sm:focus-within:border-accent-500 transition-colors"
      >
        <div className="flex-1 min-w-0 flex items-center border border-gray-200 sm:border-0 rounded-lg">
          <input
            type="url"
            inputMode="url"
            value={longUrl}
            onChange={(e) => setLongUrl(e.target.value)}
            disabled={loading}
            placeholder="Paste your long URL here"
            aria-label="Long URL"
            className="flex-1 min-w-0 px-4 py-2.5 bg-transparent outline-none text-ink placeholder:text-gray-400 disabled:text-gray-400"
          />
          <button
            type="button"
            onClick={handlePaste}
            disabled={loading}
            title="Paste from clipboard"
            aria-label="Paste from clipboard"
            className="shrink-0 p-2 mr-1 rounded-md text-gray-400 hover:text-accent-600 hover:bg-accent-50 transition-colors disabled:opacity-50"
          >
            <ClipboardPaste size={17} />
          </button>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="shrink-0 bg-accent-600 hover:bg-accent-700 text-white font-medium px-6 py-2.5 rounded-lg transition-colors disabled:opacity-60"
        >
          {loading ? 'Shortening…' : 'Shorten'}
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-3 max-w-lg mx-auto text-sm text-red-600">
          {error}
        </p>
      )}

      {result && (
        <div className="mt-6 max-w-lg mx-auto bg-accent-50 border border-accent-200 rounded-xl p-4">
          <p className="flex items-center gap-2 text-sm font-medium text-accent-700">
            <CheckCircle2 size={16} />
            Link shortened successfully!
          </p>

          <div className="mt-3 bg-white border border-gray-200 rounded-lg px-4 py-3 flex items-center justify-between gap-3">
            <a
              href={result.shortUrl}
              target="_blank"
              rel="noreferrer"
              className="min-w-0 truncate text-lg text-gray-500 hover:underline"
            >
              {splitShortUrl(result.shortUrl)[0]}
              <span className="text-accent-600 font-medium">{splitShortUrl(result.shortUrl)[1]}</span>
            </a>
            <button
              onClick={() => copy(result.shortUrl, 'result')}
              className="shrink-0 flex items-center gap-1.5 text-sm border border-gray-200 rounded-lg px-3 py-1.5 hover:border-accent-500 hover:text-accent-700 transition-colors"
            >
              {copiedKey === 'result' ? <Check size={15} /> : <Copy size={15} />}
              {copiedKey === 'result' ? 'Copied' : 'Copy'}
            </button>
          </div>

          <a
            href={result.longUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-2.5 flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 transition-colors"
          >
            <span className="min-w-0 truncate">{result.longUrl}</span>
            <ExternalLink size={12} className="shrink-0" />
          </a>
        </div>
      )}

      <section className="mt-14">
        <h2 className="font-semibold text-ink">Recent links</h2>

        {historyLoading ? (
          <p className="mt-3 text-sm text-gray-400">Loading…</p>
        ) : history.length === 0 ? (
          <p className="mt-3 text-sm text-gray-400">
            You haven't shortened any links yet. Your recent links will show up here.
          </p>
        ) : (
          <>
            {/* mobile: a 4-column table cannot fit a phone, so stack each link */}
            <ul className="mt-3 space-y-2.5 sm:hidden">
              {history.map((item) => (
                <li key={item.shortCode} className="border border-gray-100 rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <a
                      href={shortLinkFor(item.shortCode)}
                      target="_blank"
                      rel="noreferrer"
                      className="min-w-0 flex-1 truncate text-sm text-accent-600"
                    >
                      {window.location.host}/l/{item.shortCode}
                    </a>
                    <button
                      onClick={() => copy(shortLinkFor(item.shortCode), item.shortCode)}
                      aria-label={`Copy short link for ${item.shortCode}`}
                      className={`shrink-0 p-1 rounded transition-colors ${
                        copiedKey === item.shortCode ? 'text-accent-600' : 'text-gray-400'
                      }`}
                    >
                      {copiedKey === item.shortCode ? <Check size={15} /> : <Copy size={15} />}
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-gray-500 truncate" title={item.longUrl}>
                    {stripProtocol(item.longUrl)}
                  </p>
                  <p className="mt-1.5 text-xs text-gray-400">
                    {item.hits} {item.hits === 1 ? 'click' : 'clicks'}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-3 hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-gray-400 border-b border-gray-100">
                  <th className="font-medium py-2.5 pr-4">Short link</th>
                  <th className="font-medium py-2.5 pr-4">Original URL</th>
                  <th className="font-medium py-2.5 pr-4 sr-only">Open</th>
                  <th className="font-medium py-2.5 text-right">Clicks</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => (
                  <tr key={item.shortCode} className="border-b border-gray-100 last:border-0">
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <span className="flex items-center gap-2">
                        <a
                          href={shortLinkFor(item.shortCode)}
                          target="_blank"
                          rel="noreferrer"
                          className="text-accent-600 hover:underline"
                        >
                          {window.location.host}/l/{item.shortCode}
                        </a>
                        <button
                          onClick={() => copy(shortLinkFor(item.shortCode), item.shortCode)}
                          title="Copy short link"
                          aria-label={`Copy short link for ${item.shortCode}`}
                          className={`shrink-0 p-1 rounded transition-colors ${
                            copiedKey === item.shortCode
                              ? 'text-accent-600'
                              : 'text-gray-300 hover:text-accent-600 hover:bg-accent-50'
                          }`}
                        >
                          {copiedKey === item.shortCode ? <Check size={14} /> : <Copy size={14} />}
                        </button>
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-gray-500 max-w-[160px] sm:max-w-xs truncate" title={item.longUrl}>
                      {stripProtocol(item.longUrl)}
                    </td>
                    <td className="py-3 pr-4">
                      <a
                        href={item.longUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Open original URL"
                        className="text-gray-300 hover:text-gray-600 transition-colors inline-flex"
                      >
                        <ExternalLink size={14} />
                      </a>
                    </td>
                    <td className="py-3 text-right text-gray-600 whitespace-nowrap">{item.hits}</td>
                  </tr>
                ))}
              </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </Layout>
  );
}
