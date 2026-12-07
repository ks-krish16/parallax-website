import React from "react";
import { Link } from "react-router-dom";
import { Brand, sections } from "./Navbar";
export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-head">
          <Brand />
          <nav aria-label="Footer navigation">
            {sections.map((s) => (
              <Link key={s} to={"/#" + s.toLowerCase()}>
                {s}
              </Link>
            ))}
          </nav>
        </div>
        <div className="footer-foot">
          <span>Research prototype, not a medical device.</span>
          <span>© {new Date().getFullYear()} Parallax</span>
        </div>
      </div>
    </footer>
  );
}
