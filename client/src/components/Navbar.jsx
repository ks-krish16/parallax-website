import Arrow from "./Arrow";
import React, { useState } from "react";
import { Link } from "react-router-dom";
export const sections = ["About", "Devices", "Problem", "Goal", "Contact"];
export function Brand() {
  return (
    <Link to="/" className="wordmark" aria-label="Parallax home">
      Parallax
    </Link>
  );
}
export default function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="nav">
      <a className="skip" href="#content">
        Skip to content
      </a>
      <div className="container nav-inner">
        <Brand />
        <button
          className="menu"
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen(!open)}
        >
          Menu
        </button>
        <nav
          id="main-nav"
          aria-label="Main navigation"
          className={"nav-links " + (open ? "open" : "")}
        >
          {sections.map((s) => (
            <Link
              key={s}
              to={"/#" + s.toLowerCase()}
              onClick={() => setOpen(false)}
            >
              {s}
              {s === "Contact" && (
                <span aria-hidden="true">
                  <Arrow diagonal />
                </span>
              )}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
