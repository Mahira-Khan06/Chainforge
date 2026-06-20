import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useTheme from '../hooks/useTheme';
import styles from './Navbar.module.css';

function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className={styles.nav}>
      <div className={styles.inner}>
        <NavLink to="/" className={styles.brand}>
          <span className={styles.brandIcon}>
            <img
              src={
                theme === 'dark'
                  ? `${process.env.PUBLIC_URL}/darkicon.png`
                  : `${process.env.PUBLIC_URL}/lighticon.png`
              }
              alt="Chainforge"
              className={styles.logoImage}
            />
          </span>

          <span className={styles.brandName}>Chainforge</span>
        </NavLink>

        <div className={styles.links}>
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `${styles.link} ${isActive ? styles.active : ''}`
            }
          >
            Today
          </NavLink>

          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `${styles.link} ${isActive ? styles.active : ''}`
            }
          >
            Dashboard
          </NavLink>

          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `${styles.link} ${isActive ? styles.active : ''}`
            }
          >
            <span className={styles.avatar}>
              {user?.name?.[0]?.toUpperCase() || '?'}
            </span>
          </NavLink>

          <button
            className={styles.iconBtn}
            onClick={toggleTheme}
            aria-label={
              theme === 'dark'
                ? 'Switch to light mode'
                : 'Switch to dark mode'
            }
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="5" />
                <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
              </svg>
            ) : (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>

          <button
            className={styles.logoutBtn}
            onClick={handleLogout}
          >
            Sign out
          </button>
        </div>

        <button
          className={styles.hamburger}
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Menu"
        >
          <span className={styles.bar} />
          <span className={styles.bar} />
          <span className={styles.bar} />
        </button>
      </div>

      {menuOpen && (
        <div
          className={styles.mobileMenu}
          onClick={() => setMenuOpen(false)}
        >
          <NavLink
            to="/"
            end
            className={styles.mobileLink}
          >
            Today
          </NavLink>

          <NavLink
            to="/dashboard"
            className={styles.mobileLink}
          >
            Dashboard
          </NavLink>

          <NavLink
            to="/profile"
            className={styles.mobileLink}
          >
            Profile
          </NavLink>

          <button
            className={styles.mobileIconBtn}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? ' Light mode' : ' Dark mode'}
          </button>

          <button
            className={styles.mobileLinkBtn}
            onClick={handleLogout}
          >
            Sign out
          </button>
        </div>
      )}
    </nav>
  );
}

export default Navbar;