import React from "react";

export default function Arrow({ diagonal = false }) {
  return (
    <svg
      aria-hidden="true"
      className="arrow-icon"
      width="13"
      height="13"
      viewBox="0 0 16 16"
    >
      <path
        transform={diagonal ? "rotate(-45 8 8)" : undefined}
        d="M2 8h11m-5-5 5 5-5 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  );
}
