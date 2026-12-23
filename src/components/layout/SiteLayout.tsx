import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { navigationItems } from '../../data/navigation'
import './SiteLayout.css'

export function SiteLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="site-header__inner">
          <Link
            aria-label="Volcano Explorer, beranda"
            className="brand"
            onClick={closeMenu}
            to="/"
          >
            <span aria-hidden="true" className="brand__mark">
              <svg viewBox="0 0 32 32">
                <path d="M3 25.5 12.2 9l4.3 7.2 3.2-5.3L29 25.5H3Z" />
                <path d="M11.5 10.3 13.7 6l2 3.5" />
              </svg>
            </span>
            <span className="brand__name">
              VOLCANO<span>EXPLORER</span>
            </span>
          </Link>

          <button
            aria-controls="primary-navigation"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Tutup navigasi' : 'Buka navigasi'}
            className="menu-toggle"
            onClick={() => setMenuOpen((isOpen) => !isOpen)}
            type="button"
          >
            <span />
            <span />
          </button>

          <nav
            aria-label="Navigasi utama"
            className={`site-nav${menuOpen ? ' site-nav--open' : ''}`}
            id="primary-navigation"
          >
            {navigationItems.map((item) => (
              <NavLink
                key={item.path}
                className={({ isActive }) =>
                  `site-nav__link${isActive ? ' site-nav__link--active' : ''}`
                }
                end={item.path === '/'}
                onClick={closeMenu}
                to={item.path}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <div className="footer-brand-block">
            <Link className="footer-brand" to="/">
              VOLCANO EXPLORER
            </Link>
            <p>
              {pathname === '/ar'
                ? 'Simulasi edukatif untuk mempelajari proses geologi gunung berapi dari pembentukan magma hingga erupsi.'
                : 'Media pembelajaran vulkanologi interaktif untuk memahami struktur, proses, dan kesiapsiagaan.'}
            </p>
          </div>
          <div className="footer-credits">
            <p>
              Kredit audio: Cosmia Nebula (CC BY-SA 4.0), ezwa, igel457, Fg2,
              stephan, dan natalie via Wikimedia Commons. Materi mitigasi
              merujuk pada{' '}
              <a href="https://magma.esdm.go.id" rel="noreferrer" target="_blank">
                PVMBG (MAGMA Indonesia)
              </a>{' '}
              &amp;{' '}
              <a href="https://bnpb.go.id" rel="noreferrer" target="_blank">
                BNPB
              </a>
              .
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
