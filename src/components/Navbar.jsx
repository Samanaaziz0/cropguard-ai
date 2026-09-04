import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (path) =>
    location.pathname === path
      ? 'text-leaf-700 font-semibold'
      : 'text-soil-600 hover:text-leaf-600 transition-colors';

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/');
  };

  const links = (
    <>
      <Link to="/" className={`${isActive('/')} py-2`} onClick={closeMenu}>
        Home
      </Link>
      {user ? (
        <>
          <Link to="/register" className={`${isActive('/register')} py-2`} onClick={closeMenu}>
            Add Field
          </Link>
          <Link
            to="/dashboard"
            className={`${isActive('/dashboard')} inline-flex items-center gap-1.5 py-2`}
            onClick={closeMenu}
          >
            My Dashboard
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-leaf-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-leaf-500" />
            </span>
          </Link>
        </>
      ) : (
        <>
          <Link to="/login" className={`${isActive('/login')} py-2`} onClick={closeMenu}>
            Log In
          </Link>
          <Link
            to="/signup"
            className="py-2 px-4 rounded-lg bg-leaf-600 hover:bg-leaf-700 text-white font-semibold shadow-sm transition-colors text-center"
            onClick={closeMenu}
          >
            Create Account
          </Link>
        </>
      )}
    </>
  );

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-soil-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo / brand */}
          <Link to="/" className="flex items-center gap-2.5 group" onClick={closeMenu}>
            <div className="w-9 h-9 rounded-lg bg-leaf-600 flex items-center justify-center shadow-sm group-hover:bg-leaf-700 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18m0-18c-2 2-4 4-4 7s2 5 4 5c2 0 4-2 4-5s-2-5-4-7z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 8c-2 1-3 3-3 5m11-5c2 1 3 3 3 5" />
              </svg>
            </div>
            <span className="text-xl font-bold tracking-tight text-soil-900">
              Crop<span className="text-leaf-600">Guard</span> AI
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6 text-sm">
            {links}
            {user && (
              <div className="flex items-center gap-3 pl-6 border-l border-soil-200">
                <div className="w-8 h-8 rounded-full bg-leaf-100 border border-leaf-200 flex items-center justify-center">
                  <span className="text-xs font-bold text-leaf-700">
                    {user.farmerName.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                  </span>
                </div>
                <div className="leading-tight">
                  <p className="text-xs font-semibold text-soil-800">{user.farmerName}</p>
                  <button
                    onClick={handleLogout}
                    className="text-[10px] text-soil-400 hover:text-danger-600 transition-colors"
                  >
                    Log out
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            type="button"
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-soil-600 hover:bg-soil-100 transition-colors"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu panel */}
      {menuOpen && (
        <div className="md:hidden border-t border-soil-100 bg-white/95 backdrop-blur-md animate-slide-down">
          <div className="px-4 sm:px-6 py-3 flex flex-col gap-1 text-sm">
            {links}
            {user && (
              <button
                onClick={handleLogout}
                className="mt-2 py-2 px-4 rounded-lg border border-soil-200 text-soil-600 hover:text-danger-600 hover:border-danger-200 transition-colors text-left"
              >
                Log out ({user.farmerName})
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
