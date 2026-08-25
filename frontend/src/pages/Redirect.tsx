import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ExternalLink, Link2 } from 'lucide-react';
import Layout from '../components/Layout';
import { api } from '../lib/api';

const COUNTDOWN_SECONDS = 3;

const RADIUS = 46;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** The API validates this on creation; re-check before navigating so no stored
 *  javascript:/data: URL can execute through this page. */
function isSafeUrl(url: string) {
  try {
    const { protocol } = new URL(url);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

export default function Redirect() {
  const { code } = useParams();
  const [targetUrl, setTargetUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [timeLeft, setTimeLeft] = useState(COUNTDOWN_SECONDS);

  useEffect(() => {
    async function fetchLink() {
      try {
        const res = await api.get(`/details/${code}`);
        if (!isSafeUrl(res.data.longUrl)) {
          setNotFound(true);
          return;
        }
        setTargetUrl(res.data.longUrl);
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    }
    fetchLink();
  }, [code]);

  useEffect(() => {
    if (loading || notFound) return;

    if (timeLeft <= 0) {
      window.location.href = targetUrl;
      return;
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, loading, notFound, targetUrl]);

  if (loading) {
    return (
      <Layout showNav={false} centered>
        <p className="text-sm text-gray-400">Loading…</p>
      </Layout>
    );
  }

  if (notFound) {
    return (
      <Layout showNav={false} centered>
        <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center">
          <AlertTriangle size={24} className="text-red-500" />
        </div>
        <h1 className="mt-6 text-2xl font-bold tracking-tight text-ink">Link not found</h1>
        <p className="mt-2 text-gray-500 max-w-xs">
          This link doesn't exist, may have expired, or was removed.
        </p>
        <Link
          to="/"
          className="mt-6 bg-ink hover:bg-gray-800 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors"
        >
          Back to home
        </Link>
      </Layout>
    );
  }

  return (
    <Layout showNav={false} centered>
      <div className="w-16 h-16 rounded-full bg-accent-50 flex items-center justify-center">
        <Link2 size={26} className="text-accent-600" />
      </div>

      <h1 className="mt-6 text-2xl sm:text-3xl font-bold tracking-tight text-ink">Redirecting you</h1>
      <p className="mt-3 text-gray-500">You are being redirected to:</p>

      <a
        href={targetUrl}
        rel="noreferrer noopener"
        className="mt-4 w-full max-w-md border border-gray-200 rounded-lg px-4 py-3 flex items-center justify-between gap-3 hover:border-accent-500 transition-colors"
      >
        <span className="min-w-0 truncate text-sm text-gray-600">{targetUrl}</span>
        <ExternalLink size={15} className="shrink-0 text-gray-400" />
      </a>

      <div className="mt-8 relative w-28 h-28">
        <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={RADIUS} fill="none" stroke="#f3f4f6" strokeWidth="6" />
          <circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            stroke="#16a34a"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - timeLeft / COUNTDOWN_SECONDS)}
            style={{ transition: 'stroke-dashoffset 1s linear' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
          <span className="text-2xl font-bold text-ink">{timeLeft}</span>
          <span className="text-xs text-gray-400">seconds</span>
        </div>
      </div>

      <p role="status" className="sr-only">
        Redirecting automatically in {timeLeft} seconds.
      </p>

      <p className="mt-8 text-sm text-gray-400">
        Not redirected?{' '}
        <a href={targetUrl} rel="noreferrer noopener" className="text-accent-600 hover:underline">
          Click here
        </a>
        .
      </p>
    </Layout>
  );
}
