import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">S</span>
          <span>
            Sapphire<span className="brand-light">Estate</span>
            <small>FIND YOUR PLACE</small>
          </span>
        </Link>
        <span>Thoughtful places. Better beginnings.</span>
        <span>© {new Date().getFullYear()} SapphireIQ Student Project</span>
      </div>
    </footer>
  );
}

export default Footer;
