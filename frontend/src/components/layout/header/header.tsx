import { Link, useLocation } from "react-router";

import trainerForgeLogo from "../../../assets/brand/logo/logo_dark_header.png";
import LoginButton from "../../common/loginButton";
import { useAuth } from "../../../context/useAuth";

import TrainerAvatar from "../../common/trainerAvatar";
import "./header.css";

const navigationItems = [
  { label: "PokeDex", href: "/pokedex" },
  { label: "Teams", href: "/teams" },
  { label: "Simulator", href: "/simulator" },
  { label: "Trainer Card", href: "/trainer" },
] as const;

function Header() {
  const { pathname, search, hash } = useLocation();
  const { session, logout } = useAuth();

  return (
    <header className="site-header">
      <Link className="site-header__brand" to="/" aria-label="TrainerForge home">
        <img src={trainerForgeLogo} alt="" />
      </Link>

      <nav className="site-header__navigation" aria-label="Main navigation">
        <ul className="site-header__navigation-list">
          {navigationItems.map(({ label, href }) => (
            <li key={href}>
              <Link className="site-header__link" to={href}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {session.status === "authenticated" ? (
        <div className="site-header__login site-header__account">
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
        <span className="site-header__login site-header__session-status" role="status">Checking session…</span>
      ) : (
        <LoginButton
          to="/login"
          state={{ from: pathname + search + hash }}
          className="site-header__login"
        />
      )}
    </header>
  );
}

export default Header;
