// What each electrode site of the international 10-20 system measures.
// Letters name the underlying lobe, odd numbers are left hemisphere,
// even numbers are right hemisphere, and "z" marks the midline.
export const electrodes = {
  Fp1: { name: "Fp1", region: "Left prefrontal", measures: "Activity over the left prefrontal cortex. Associated with attention, executive control and, through frontal alpha asymmetry, affective state. Also picks up eye blink and eye movement signals." },
  Fp2: { name: "Fp2", region: "Right prefrontal", measures: "Activity over the right prefrontal cortex. Associated with attention, planning and inhibition. Paired with Fp1 to compare left and right frontal activity." },
  F3: { name: "F3", region: "Left frontal", measures: "Activity over the left frontal lobe. Associated with motor planning, working memory and emotion regulation. Commonly used for frontal asymmetry measures." },
  F4: { name: "F4", region: "Right frontal", measures: "Activity over the right frontal lobe. Associated with motor planning, working memory and emotion regulation. The right side counterpart of F3." },
  Cz: { name: "Cz", region: "Central midline (vertex)", measures: "Activity at the top of the head over the sensorimotor cortex. Associated with motor and somatosensory processing, and with vertex potentials seen during sleep onset and in event related responses." },
  P3: { name: "P3", region: "Left parietal", measures: "Activity over the left parietal lobe. Associated with sensory integration, spatial attention and the P300 response to attended stimuli." },
  P4: { name: "P4", region: "Right parietal", measures: "Activity over the right parietal lobe. Associated with spatial awareness, attention and the P300 response. The right side counterpart of P3." },
  O1: { name: "O1", region: "Left occipital", measures: "Activity over the left visual cortex. Associated with visual processing and the posterior alpha rhythm, which strengthens when the eyes are closed." },
  O2: { name: "O2", region: "Right occipital", measures: "Activity over the right visual cortex. Associated with visual processing and the posterior alpha rhythm. The right side counterpart of O1." },
  TP9: { name: "TP9", region: "Left temporo-parietal", measures: "Activity over the left temporal region, just above and behind the ear. Associated with auditory processing, language and memory related rhythms." },
  TP10: { name: "TP10", region: "Right temporo-parietal", measures: "Activity over the right temporal region, just above and behind the ear. Associated with auditory processing and social and emotional perception." },
  Mastoid: { name: "Mastoid", region: "Reference (bone behind the ear)", measures: "Not a recording site. The bony mastoid process has very little electrical activity from the brain, so it serves as a stable reference against which every active electrode is measured." },
};

// The full 10-20 system, grouped by lobe letter code, for the home page overview.
export const systemParts = [
  { code: "Fp", lobe: "Frontal pole (prefrontal)", measures: "Attention, executive control, frontal alpha asymmetry. Also the most sensitive sites to eye blink artifact." },
  { code: "F", lobe: "Frontal", measures: "Motor planning, working memory, decision making and emotion regulation." },
  { code: "C", lobe: "Central", measures: "Sensorimotor cortex activity, including movement and touch related rhythms." },
  { code: "T", lobe: "Temporal", measures: "Auditory processing, language comprehension and memory." },
  { code: "P", lobe: "Parietal", measures: "Sensory integration, spatial attention and the P300 response." },
  { code: "O", lobe: "Occipital", measures: "Visual processing and the posterior alpha rhythm." },
  { code: "A / M", lobe: "Earlobe and mastoid", measures: "Reference sites. They carry little brain activity and anchor the measurement of the other electrodes." },
];

export const numberingRules = [
  { key: "Odd numbers (1, 3, 5, 7, 9)", value: "Left hemisphere" },
  { key: "Even numbers (2, 4, 6, 8, 10)", value: "Right hemisphere" },
  { key: "z (zero)", value: "Midline between the hemispheres" },
  { key: "Spacing", value: "Neighboring electrodes sit 10 or 20 percent of the nasion to inion or ear to ear distance apart" },
];
