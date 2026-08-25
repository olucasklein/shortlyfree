import { NavLink } from 'react-router-dom';
import Logo from './Logo';
import { AUTHOR, REPO_URL } from '../config';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `text-[13px] sm:text-sm whitespace-nowrap transition-colors ${
    isActive ? 'text-ink font-medium' : 'text-gray-500 hover:text-ink'
  }`;

interface LayoutProps {
  children: React.ReactNode;
  showNav?: boolean;
  centered?: boolean;
}

export default function Layout({ children, showNav = true, centered = false }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden">
      <header className="border-b border-gray-100">
        <div className="w-full max-w-3xl mx-auto px-4 sm:px-5 h-16 flex items-center justify-between gap-3">
          <Logo />
          {showNav && (
            <nav className="flex gap-4 sm:gap-5">
              <NavLink to="/" end className={navLinkClass}>
                Shortener
              </NavLink>
              <NavLink to="/features" className={navLinkClass}>
                Features
              </NavLink>
              <NavLink to="/about" className={navLinkClass}>
                About
              </NavLink>
            </nav>
          )}
        </div>
      </header>

      <main
        className={`flex-1 min-w-0 w-full max-w-3xl mx-auto px-4 sm:px-5 py-12 sm:py-16 ${
          centered ? 'flex flex-col items-center justify-center text-center' : ''
        }`}
      >
        {children}
      </main>

      <footer className="border-t border-gray-100">
        <div className="w-full max-w-3xl mx-auto px-4 sm:px-5 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-gray-400 text-center">
          <p>
            © {new Date().getFullYear()} ShortlyFree —{' '}
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="hover:text-ink transition-colors underline-offset-2 hover:underline"
            >
              {AUTHOR}
            </a>
          </p>
          <div className="flex gap-5">
            <NavLink to="/terms" className="hover:text-ink transition-colors">
              Terms of Use
            </NavLink>
            <NavLink to="/privacy" className="hover:text-ink transition-colors">
              Privacy
            </NavLink>
          </div>
        </div>
      </footer>
    </div>
  );
}
