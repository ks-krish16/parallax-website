import { electrodes as e } from "./electrodes.js";

export const devices = [
  {
    slug: "baseball-eeg-cap",
    name: "Baseball EEG Cap",
    short: "A cap form factor with central and parietal coverage.",
    deviceModel: "/models/baseball-eeg-cap.glb",
    fittedModel: "/models/head-with-baseball-eeg-cap.glb",
    fittedLabel: "Head with Baseball EEG Cap",
    channels: [e.F3, e.F4, e.Cz, e.P3, e.P4],
    reference: e.Mastoid,
    summary: "Parallax chose F3, F4, Cz, P3 and P4 as the recording sites for the Baseball EEG Cap, with a mastoid reference. This montage places electrodes over the frontal, central and parietal cortex, covering motor, attention and sensory integration activity in a form that sits and wears like an ordinary cap.",
  },
  {
    slug: "portable-eeg-headband",
    name: "Portable EEG Headband",
    short: "A headband with prefrontal and occipital coverage.",
    deviceModel: "/models/portable-eeg-headband.glb",
    fittedModel: "/models/head-with-portable-eeg-headband.glb",
    fittedLabel: "Head with Portable EEG Headband",
    channels: [e.Fp1, e.Fp2, e.O1, e.O2],
    reference: e.Mastoid,
    summary: "Parallax chose Fp1, Fp2, O1 and O2 as the recording sites for the Portable EEG Headband, with a mastoid reference. The montage pairs the front of the head with the back, capturing prefrontal activity related to attention alongside visual cortex and posterior alpha rhythms.",
  },
  {
    slug: "eeg-revised-device",
    name: "Revised EEG Device",
    short: "A compact design with temporal and occipital coverage.",
    deviceModel: "/models/eeg-revised-device-only.glb",
    fittedModel: "/models/eeg-revised-fitted.glb",
    fittedLabel: "EEG Revised Fitted",
    channels: [e.TP9, e.TP10, e.O1, e.O2],
    reference: e.Mastoid,
    summary: "Parallax chose TP9, TP10, O1 and O2 as the recording sites for the revised device, with a mastoid reference. The temporo-parietal sites sit behind the ears where hardware is easy to hide, and the occipital pair covers the visual cortex, giving a low profile design with reliable posterior signals.",
  },
];

export const getDevice = (slug) => devices.find((d) => d.slug === slug);
