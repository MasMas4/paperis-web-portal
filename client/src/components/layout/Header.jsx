import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { APP_CONFIG } from '../../config/appConfig';
import { useAppData } from '../../context/AppDataContext';
import { BrandLogo } from '../BrandLogo';
import './Header.css';

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, visible: false });
  const { pathname } = useLocation();
  const { user } = useAppData();

  const navRef = useRef(null);
  const linkRefs = useRef({});

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const activeNavPath =
    APP_CONFIG.navLinks.find((l) =>
      l.to === '/' ? pathname === '/' : pathname.startsWith(l.to)
    )?.to ||
    null;

  const updatePill = useCallback(() => {
    if (!activeNavPath || !navRef.current) {
      setPillStyle((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const el = linkRefs.current[activeNavPath];
    if (!el) {
      setPillStyle((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    setPillStyle({
      left: el.offsetLeft,
      width: el.offsetWidth,
      visible: true,
    });
  }, [activeNavPath]);

  useLayoutEffect(() => {
    updatePill();
  }, [updatePill]);

  useEffect(() => {
    window.addEventListener('resize', updatePill);
    return () => window.removeEventListener('resize', updatePill);
  }, [updatePill]);

  return (
    <header className="site-header">
      <div className="container">
        <div className="header-capsule glass-panel">
          <Link to="/" className="header-brand" aria-label={`${APP_CONFIG.name} — на главную`}>
            <BrandLogo size={34} />
            <span className="header-brand__name">{APP_CONFIG.name}</span>
          </Link>

          <nav
            ref={navRef}
            className="header-nav"
            aria-label="Основная навигация"
          >
            <span
              className={`header-nav__glass-pill ${pillStyle.visible ? 'is-visible' : ''}`}
              aria-hidden="true"
              style={{
                transform: `translateX(${pillStyle.left}px)`,
                width: `${pillStyle.width}px`,
              }}
            />
            {APP_CONFIG.navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                ref={(node) => {
                  if (node) linkRefs.current[link.to] = node;
                }}
                className={({ isActive }) =>
                  `header-nav__link ${isActive ? 'is-active' : ''}`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="header-actions">
            {user ? (
              user.role === 'admin' ? (
                <Link to="/admin" className="header-admin-pill">
                  Админ-панель
                </Link>
              ) : (
                <>
                  <NavLink
                    to="/account"
                    title="Личный кабинет"
                    className={({ isActive }) =>
                      `header-account-btn ${isActive ? 'is-active' : ''}`
                    }
                  >
                    <span className="header-account-btn__avatar" aria-hidden="true">
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                    </span>
                    <span className="header-account-btn__name">{user.name}</span>
                  </NavLink>
                  <Link to="/preorder" className="btn-capsule header-cta">
                    <span>Предзаказать</span>
                    <span className="btn-capsule__circle" aria-hidden="true">→</span>
                  </Link>
                </>
              )
            ) : (
              <>
                <Link to="/auth?mode=login" className="header-login">
                  Войти
                </Link>
                <Link to="/auth?mode=register" className="header-register">
                  Регистрация
                </Link>
                <Link to="/preorder" className="btn-capsule header-cta">
                  <span>Предзаказать</span>
                  <span className="btn-capsule__circle" aria-hidden="true">→</span>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className={`header-burger ${menuOpen ? 'is-open' : ''}`}
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>

        {menuOpen && (
          <div className="mobile-drawer glass-panel" role="dialog" aria-label="Мобильное меню">
            <nav className="mobile-drawer__nav">
              {APP_CONFIG.navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `mobile-drawer__link ${isActive ? 'is-active' : ''}`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>
            <div className="mobile-drawer__actions">
              {user ? (
                user.role === 'admin' ? (
                  <Link to="/admin" className="btn-pill-outline">
                    Админ-панель
                  </Link>
                ) : (
                  <>
                    <Link to="/account" className="btn-pill-outline">
                      Кабинет ({user.name})
                    </Link>
                    <Link to="/preorder" className="btn-capsule">
                      <span>Предзаказать</span>
                      <span className="btn-capsule__circle" aria-hidden="true">→</span>
                    </Link>
                  </>
                )
              ) : (
                <>
                  <Link to="/auth?mode=login" className="btn-pill-outline">
                    Войти
                  </Link>
                  <Link to="/auth?mode=register" className="btn-pill-outline">
                    Регистрация
                  </Link>
                  <Link to="/preorder" className="btn-capsule">
                    <span>Предзаказать</span>
                    <span className="btn-capsule__circle" aria-hidden="true">→</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
