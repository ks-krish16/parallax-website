import Arrow from "../components/Arrow";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Contact from "../components/Contact";
import NeuronBrain from "../components/brain/NeuronBrain";
import SketchfabEmbed from "../components/SketchfabEmbed.jsx";
import ModelViewer from "../components/ModelViewer.jsx";
import ElectrodeTable from "../components/ElectrodeTable.jsx";
import { devices } from "../data/devices.js";
import { electrodes, systemParts, numberingRules } from "../data/electrodes.js";

const parallaxSites = [
  "Fp1",
  "Fp2",
  "F3",
  "F4",
  "Cz",
  "P3",
  "P4",
  "O1",
  "O2",
  "TP9",
  "TP10",
].map((k) => electrodes[k]);

export default function Home() {
  const [diagram, setDiagram] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("revealed");
          io.unobserve(e.target);
        }
      }),
    );
    document.querySelectorAll(".section").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <>
      <section className="hero-shell">
        <div className="hero-lab container">
          <div className="intro">
            <p className="eyebrow">
              <span className="dash" /> Portable EEG hardware
            </p>
            <h1>
              Neural signals,
              <br />
              <em>untethered.</em>
            </h1>
            <p className="lead">
              Wearable EEG hardware for exploring the electrical activity of the
              brain.
            </p>
            <div className="actions">
              <a href="#devices" className="primary">
                Explore devices{" "}
                <span aria-hidden="true">
                  <Arrow />
                </span>
              </a>
              <a href="#contact" className="secondary">
                Contact us{" "}
                <span aria-hidden="true">
                  <Arrow diagonal />
                </span>
              </a>
            </div>
          </div>
          <NeuronBrain backdrop />
        </div>
      </section>
      <section className="section container about" id="about">
        <div>
          <p className="eyebrow">
            <span className="dash" /> About Parallax
          </p>
          <h2>EEG, built to be worn.</h2>
        </div>
        <div>
          <p>
            Parallax designs portable EEG prototypes in three wearable forms.
            Each records from a focused set of scalp sites and measures their
            voltage against a mastoid reference behind the ear.
          </p>
          <small>
            Designed with athletes, students, older adults, health-conscious
            individuals, hospitals and research institutions in mind.
          </small>
        </div>
      </section>
      <section id="devices" className="section container">
        <p className="eyebrow">Hardware collection</p>
        <h2>Our devices</h2>
        <p className="body">
          Three designs, each with a different electrode montage. Rotate any
          model to inspect it.
        </p>
        <div className="device-grid">
          {devices.map((d) => (
            <article key={d.slug} className="device-card">
              <ModelViewer src={d.deviceModel} alt={d.name} height={240} />
              <div className="device-meta">
                <h3>{d.name}</h3>
                <p className="muted">{d.short}</p>
                <p className="sites mono">
                  {d.channels.map((c) => c.name).join("  ")}
                </p>
                <Link className="btn" to={`/devices/${d.slug}`}>
                  View more details <Arrow diagonal />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section id="montage" className="section container">
        <p className="eyebrow">Electrode placement</p>
        <h2>The 10–20 system</h2>
        <p className="body">
          The 10-20 system is the international standard for placing electrodes
          on the scalp. Positions are measured as 10 or 20 percent steps along
          the nasion to inion line and the left to right ear line, so the same
          site lands over the same brain region from one person to the next.
          Each label has a letter for the underlying lobe and a number for the
          side.
        </p>

        <button
          className="btn diagram-btn"
          aria-expanded={diagram}
          onClick={() => setDiagram(!diagram)}
        >
          {diagram ? "Close" : "Explore"} 3D electrode map
        </button>
        {diagram && (
          <div className="viewer-frame sketchfab">
            <SketchfabEmbed />
          </div>
        )}
        <details>
          <summary>Region guide and recording sites</summary>
          <div className="grid-2">
            <div>
              <h3>Lobe codes and what they measure</h3>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Region</th>
                      <th>Measures</th>
                    </tr>
                  </thead>
                  <tbody>
                    {systemParts.map((p) => (
                      <tr key={p.code}>
                        <td className="mono strong">{p.code}</td>
                        <td>{p.lobe}</td>
                        <td>{p.measures}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div>
              <h3>Numbering</h3>
              <dl className="rules">
                {numberingRules.map((r) => (
                  <div key={r.key} className="rule">
                    <dt>{r.key}</dt>
                    <dd>{r.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <h3 className="spaced">Regions used by Parallax</h3>
          <p className="body">
            Parallax uses eleven recording sites across its three designs. Each
            device uses a subset of these sites, chosen for the use case it is
            built for. A temporo-parietal option, TP9 and TP10, is used on the
            revised device.
          </p>
          <ElectrodeTable rows={parallaxSites} />
        </details>
      </section>

      <div className="container mission-grid">
        <section id="problem" className="section">
          <h2>The problem</h2>
          <p>
            People who want to understand changes in their brain activity over
            time need access to monitoring they can use in daily life. Making
            continuous recording practical outside a dedicated lab is the
            problem we’re working on.
          </p>
        </section>
        <section id="goal" className="section">
          <h2>Our goal</h2>
          <p>
            Our goal is to make continuous brain-health monitoring more
            accessible. We’re developing wearable EEG hardware for research into
            seizure detection and changes that may accompany Alzheimer’s
            disease. These prototypes have no validated diagnostic use.
          </p>
        </section>
      </div>
      <Contact />
    </>
  );
}
