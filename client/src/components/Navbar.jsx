import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import styles from './Navbar.module.css';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <nav className={styles.nav}>
      <div className={styles.inner}>
        <NavLink to="/" className={styles.brand}>
          <span className={styles.brandIcon}>🔗</span>
          <span className={styles.brandName}>Chainforge</span>
        </NavLink>

        {/* Desktop links */}
        <div className={styles.links}>
          <NavLink to="/" end className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ''}`}>Today</NavLink>
          <NavLink to="/dashboard" className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ''}`}>Dashboard</NavLink>
          <NavLink to="/profile" className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ''}`}>
            <span className={styles.avatar}>{user?.name?.[0]?.toUpperCase() || '?'}</span>
          </NavLink>
          <button className={styles.logoutBtn} onClick={handleLogout}>Sign out</button>
        </div>

        {/* Mobile hamburger */}
        <button className={styles.hamburger} onClick={() => setMenuOpen(o => !o)} aria-label="Menu">
          <span className={menuOpen ? styles.barOpen1 : styles.bar} />
          <span className={menuOpen ? styles.barOpen2 : styles.bar} />
          <span className={menuOpen ? styles.barOpen3 : styles.bar} />
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className={styles.mobileMenu} onClick={() => setMenuOpen(false)}>
          <NavLink to="/" end className={styles.mobileLink}>Today</NavLink>
          <NavLink to="/dashboard" className={styles.mobileLink}>Dashboard</NavLink>
          <NavLink to="/profile" className={styles.mobileLink}>Profile</NavLink>
          <button className={styles.mobileLinkBtn} onClick={handleLogout}>Sign out</button>
        </div>
      )}
    </nav>
  );
}
export default Navbar;