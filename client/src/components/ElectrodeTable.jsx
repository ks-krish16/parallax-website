import React from "react";

export default function ElectrodeTable({ rows }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr><th>Site</th><th>Region</th><th>What it measures</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name}>
              <td className="mono strong">{r.name}</td>
              <td>{r.region}</td>
              <td>{r.measures}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
