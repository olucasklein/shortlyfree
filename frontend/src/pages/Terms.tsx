import Layout from '../components/Layout';
import { REPO_URL } from '../config';

export default function Terms() {
  return (
    <Layout>
      <h1 className="text-3xl font-bold tracking-tight text-ink">Terms of Use</h1>

      <div className="mt-6 space-y-4 text-gray-600 leading-relaxed max-w-lg">
        <p>
          ShortlyFree is a free, open-source project provided as is, with no uptime guarantee. Links
          may be removed and the service may go offline without notice, so don't rely on it for
          anything critical.
        </p>
        <p>
          Don't shorten links to malware, phishing, or illegal content. Usage is rate limited to
          keep the service free — if you hit a limit, wait a moment and try again.
        </p>
        <p>
          To report an abusive link, open an issue on{' '}
          <a
            href={`${REPO_URL}/issues`}
            target="_blank"
            rel="noreferrer"
            className="text-accent-600 font-medium hover:underline"
          >
            GitHub
          </a>{' '}
          with the short code.
        </p>
      </div>
    </Layout>
  );
}
