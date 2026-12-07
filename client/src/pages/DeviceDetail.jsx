import React from "react";
import { Link, useParams } from "react-router-dom";
import ModelViewer from "../components/ModelViewer.jsx";
import ElectrodeTable from "../components/ElectrodeTable.jsx";
import { getDevice, devices } from "../data/devices.js";

export default function DeviceDetail() {
  const { slug } = useParams();
  const device = getDevice(slug);

  if (!device) {
    return (
      <section className="section container">
        <h2>Device not found</h2>
        <Link className="btn" to="/">Back to home</Link>
      </section>
    );
  }

  const rows = [...device.channels, device.reference];
  const siteList = device.channels.map((c) => c.name).join(", ");

  return (
    <>
      <section className="detail-top container">
        <Link to="/#devices" className="back">Back to devices</Link>
        <h1 className="detail-title">{device.name}</h1>
        <div className="viewer-frame">
          <ModelViewer src={device.fittedModel} alt={device.fittedLabel} height={560} />
        </div>
        <p className="viewer-note muted">{device.fittedLabel}. Drag to rotate.</p>
      </section>

      <section className="section container">
        <h2>Electrode montage</h2>
        <p className="body">{device.summary}</p>

        <div className="chips">
          {device.channels.map((c) => (<span key={c.name} className="chip mono">{c.name}</span>))}
          <span className="chip ref mono">Mastoid reference</span>
        </div>

        <p className="body">
          Recording sites: {siteList}. All channels are measured against the mastoid reference.
        </p>

        <ElectrodeTable rows={rows} />
      </section>

      <section className="section container">
        <h2>Other devices</h2>
        <div className="other">
          {devices.filter((d) => d.slug !== slug).map((d) => (
            <Link key={d.slug} to={`/devices/${d.slug}`} className="other-link">
              <span>{d.name}</span>
              <span className="muted">{d.channels.map((c) => c.name).join(" ")}</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
