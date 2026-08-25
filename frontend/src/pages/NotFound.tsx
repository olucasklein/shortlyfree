import { Link } from 'react-router-dom';
import Layout from '../components/Layout';

export default function NotFound() {
  return (
    <Layout showNav={false} centered>
      <p className="text-6xl sm:text-7xl font-bold tracking-tight text-ink">404</p>
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink">Page not found</h1>
      <p className="mt-2 text-gray-500 max-w-xs">
        The page you are looking for doesn't exist or was removed.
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
