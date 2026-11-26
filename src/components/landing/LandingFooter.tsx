import { Link } from 'react-router-dom';

/** Landing-only footer. The shared `Footer` (used on other pages) is left unchanged. */
export function LandingFooter() {
  return (
    <footer className="landing-footer">
      <nav className="landing-footer-links" aria-label="Legal">
        <Link to="/policy">Privacy Policy</Link>
        <Link to="/terms">Terms &amp; Conditions</Link>
      </nav>
      <p className="landing-footer-note">© 2026 Yakku · For people 18 and over</p>
    </footer>
  );
}

export default LandingFooter;
