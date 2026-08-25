import Layout from '../components/Layout';
import { REPO_URL } from '../config';

export default function About() {
  return (
    <Layout>
      <h1 className="text-3xl font-bold tracking-tight text-ink">About</h1>

      <div className="mt-6 space-y-4 text-gray-600 leading-relaxed max-w-lg">
        <p>
          ShortlyFree is a free URL shortener built as an open-source portfolio project. It turns
          long links into short ones and counts how many times each link is opened.
        </p>
        <p>
          There is no sign-up. Your recent links are grouped by the IP address that created them, so
          they may not follow you across networks or devices.
        </p>
        <p>
          The backend runs on AWS Lambda, API Gateway, and DynamoDB. The frontend is a React and
          Vite single-page app deployed on Vercel. The source is available on{' '}
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="text-accent-600 font-medium hover:underline"
          >
            GitHub
          </a>
          .
        </p>
      </div>
    </Layout>
  );
}
