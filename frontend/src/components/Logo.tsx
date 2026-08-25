import { Link } from 'react-router-dom';

export default function Logo() {
  return (
    <Link to="/" className="font-bold text-lg tracking-tight text-ink">
      Shortly<span className="text-accent-600">Free</span>
    </Link>
  );
}
