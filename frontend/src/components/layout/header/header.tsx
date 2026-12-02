import { useEffect, useId, useRef, useState } from "react";
import { Link, useLocation } from "react-router";

import trainerForgeLogo from "../../../assets/brand/logo/logo_dark_header-225.webp";
import LoginButton from "../../common/loginButton";
import { useAuth } from "../../../context/useAuth";

import TrainerAvatar from "../../common/trainerAvatar";
import "./header.css";

const navigationItems = [
  { label: "PokeDex", href: "/pokedex" },
  { label: "Team Editor", href: "/teams" },
  { label: "Simulator", href: "/simulator" },
  { label: "Trainer Card", href: "/trainer" },
] as const;

const compactHeaderQuery = "(max-width: 52rem)";

function Header() {
  const { pathname, search, hash } = useLocation();
  const { session, logout } = useAuth();
  const [compact, setCompact] = useState(() => window.matchMedia(compactHeaderQuery).matches);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const navigationId = useId();

  useEffect(() => {
    const breakpoint = window.matchMedia(compactHeaderQuery);
    function updateLayout() {
      setCompact(breakpoint.matches);
      setMenuOpen(false);
    }

    breakpoint.addEventListener("change", updateLayout);
    return () => breakpoint.removeEventListener("change", updateLayout);
  }, []);

  function closeMenu() {
    setMenuOpen(false);
    menuButton.current?.focus();
  }

  const navigation = (
    <nav
      key="navigation"
      id={navigationId}
      className="site-header__navigation"
      aria-label="Main navigation"
      inert={compact && !menuOpen}
    >
      <ul className="site-header__navigation-list">
        {navigationItems.map(({ label, href }) => (
          <li key={href}>
            <Link
              className="site-header__link"
              to={href}
              aria-current={pathname === href ? "page" : undefined}
              onClick={menuOpen ? closeMenu : undefined}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );

  const controls = (
    <div key="controls" className="site-header__controls">
      {session.status === "authenticated" ? (
        <div className="site-header__account">
          <TrainerAvatar
            key={session.profile.profilePictureUrl}
            className="site-header__profile"
            pictureUrl={session.profile.profilePictureUrl}
            username={session.profile.username}
          />
          <button className="site-header__logout" type="button" onClick={logout} aria-label="Log out" title="Log out">
            <svg
              aria-hidden="true"
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M16 17l5-5-5-5m5 5H9m3-9H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7" />
            </svg>
          </button>
        </div>
      ) : session.status === "checking" ? (
        <span className="site-header__session-status" role="status">Checking session…</span>
      ) : (
        <LoginButton
          to="/login"
          state={{ from: pathname + search + hash }}
        />
      )}

      {compact && (
        <button
          ref={menuButton}
          className="site-header__menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls={navigationId}
          onClick={() => setMenuOpen(open => !open)}
        >
          <span className="site-header__menu-icon" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>
      )}
    </div>
  );

  return (
    <header
      className={compact ? "site-header site-header--compact" : "site-header"}
      onKeyDown={event => {
        if (event.key !== "Escape" || !menuOpen) return;
        event.preventDefault();
        closeMenu();
      }}
    >
      <Link className="site-header__brand" to="/" aria-label="TrainerForge home">
        <img src={trainerForgeLogo} alt="" />
      </Link>

      {compact ? [controls, navigation] : [navigation, controls]}
    </header>
  );
}

export default Header;
