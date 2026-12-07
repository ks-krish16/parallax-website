import React from "react";

// Embed code supplied for the 10/20 System of Electrode Placement.
// "transparent=1" and "ui_theme=dark" let the Sketchfab viewer blend into the dark page.
export default function SketchfabEmbed() {
  return (
    <div className="sketchfab-embed-wrapper">
      <iframe
        title="10/20 System of Electrode Placement"
        frameBorder="0"
        allowFullScreen
        mozallowfullscreen="true"
        webkitallowfullscreen="true"
        allow="autoplay; fullscreen; xr-spatial-tracking"
        xr-spatial-tracking="true"
        execution-while-out-of-viewport="true"
        execution-while-not-rendered="true"
        web-share="true"
        src="https://sketchfab.com/models/a1a3f706b75f4ab7aa26eadf4a6e00cc/embed?transparent=1&ui_theme=dark"
      />
      <p className="credit">
        <a href="https://sketchfab.com/3d-models/1020-system-of-electrode-placement-a1a3f706b75f4ab7aa26eadf4a6e00cc" target="_blank" rel="nofollow noreferrer">10/20 System of Electrode Placement</a>{" "}
        by{" "}
        <a href="https://sketchfab.com/bolesxian" target="_blank" rel="nofollow noreferrer">bolesxian</a>{" "}
        on{" "}
        <a href="https://sketchfab.com" target="_blank" rel="nofollow noreferrer">Sketchfab</a>
      </p>
    </div>
  );
}
