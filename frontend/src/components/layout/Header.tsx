import { useAuth } from "@/context/AuthContext";
import { Link } from "react-router-dom";

interface HeaderProps {
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar, sidebarOpen }) => {
  const { user, logout, isAuthenticated } = useAuth();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-neutral-200 bg-white px-4 shadow-nav lg:px-6">
      <div className="flex items-center gap-3">
        {/* Hamburger toggle — visible on mobile */}
        <button
          type="button"
          onClick={onToggleSidebar}
          className="rounded-lg p-2 text-neutral-600 transition-colors duration-150 hover:bg-neutral-100 hover:text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:ring-offset-1 lg:hidden"
          aria-label={sidebarOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={sidebarOpen}
          aria-controls="sidebar-nav"
        >
          {sidebarOpen ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>

        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 text-xl font-bold tracking-tight text-primary-700 no-underline transition-colors duration-150 hover:text-primary-800"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-7 w-7"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13 10V3L4 14h7v7l9-11h-7z"
            />
          </svg>
          FitForge
        </Link>
      </div>

      {/* Desktop nav links */}
      <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
        <Link
          to="/"
          className="text-sm font-medium text-neutral-600 no-underline transition-colors duration-150 hover:text-primary-600"
        >
          Dashboard
        </Link>
        <Link
          to="/workouts"
          className="text-sm font-medium text-neutral-600 no-underline transition-colors duration-150 hover:text-primary-600"
        >
          Workouts
        </Link>
        <Link
          to="/nutrition"
          className="text-sm font-medium text-neutral-600 no-underline transition-colors duration-150 hover:text-primary-600"
        >
          Nutrition
        </Link>
        <Link
          to="/progress"
          className="text-sm font-medium text-neutral-600 no-underline transition-colors duration-150 hover:text-primary-600"
        >
          Progress
        </Link>
      </nav>

      {/* User menu */}
      <div className="flex items-center gap-3">
        {isAuthenticated && user ? (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-700">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <span className="hidden text-sm font-medium text-neutral-700 md:inline">
                {user.name}
              </span>
            </div>
            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-neutral-600 transition-colors duration-150 hover:bg-neutral-100 hover:text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:ring-offset-1"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white no-underline shadow-card transition-all duration-150 hover:bg-primary-700 hover:shadow-card-hover focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:ring-offset-1"
          >
            Sign In
          </Link>
        )}
      </div>
    </header>
  );
};
