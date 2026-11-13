import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth.js';
import { useReadingList } from '../context/useReadingList.js';

const navLinkClass = ({ isActive }) =>
  `text-sm font-semibold transition ${
    isActive ? 'text-emerald-900' : 'text-slate-600 hover:text-emerald-800'
  }`;

function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { readingList, restoreGuestReadingList } = useReadingList();
  const navigate = useNavigate();
  const isLibrarian = user?.role === 'LIBRARIAN';

  function handleLogout() {
    restoreGuestReadingList();
    logout();
    navigate('/');
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-10"
      >
        <Link to="/" className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-900 font-serif text-xl font-bold text-amber-200"
          >
            O
          </span>
          <span>
            <span className="block font-serif text-lg font-semibold leading-tight text-slate-900">
              Open Shelf
            </span>
            <span className="block text-xs text-slate-500">Your neighborhood library</span>
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <NavLink className={navLinkClass} to="/">
            Catalog
          </NavLink>
          <NavLink
            aria-label={`Reading list, ${readingList.length} books`}
            className={navLinkClass}
            to="/reading-list"
          >
            Reading list
            <span className="ml-1.5 rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-900">
              {readingList.length}
            </span>
          </NavLink>
          <NavLink className={navLinkClass} to="/booking">
            Book a space
          </NavLink>
          {isLibrarian && (
            <>
              <NavLink className={navLinkClass} to="/admin/borrow-requests">
                Admin Requests
              </NavLink>
              <NavLink className={navLinkClass} to="/admin/bookings">
                Admin Bookings
              </NavLink>
            </>
          )}
          {isAuthenticated ? (
            <button
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-emerald-800 hover:text-emerald-900"
              onClick={handleLogout}
              type="button"
            >
              Log out
            </button>
          ) : (
            <>
              <NavLink className={navLinkClass} to="/login">
                Log in
              </NavLink>
              <NavLink
                className="rounded-lg bg-emerald-900 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
                to="/register"
              >
                Create account
              </NavLink>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
