/* Case study: Mera Monitor (/work/meramonitor) — edit freely.
   hero:     the big cover image; null shows the light-blue placeholder. eager: true = load it straight away (it's at the top).
   about:    the short "About" paragraph under the cover.
   meta:     the columns next to it; value is a list of lines.
   sections: the Situation / Task / Action / Result blocks. menu = the label in the sticky left menu,
             eyebrow = the small blue label, heading = the section title, body = paragraphs,
             media = frames under the text: { image: null | "/path.jpg", label: "placeholder text", alt: "" }. */
const frame = { image: null, label: "Drop images, videos or text here", alt: "" };
const lorem = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.";

export default {
  slug: "meramonitor",
  title: "Mera Monitor",
  hero: { image: "/assets/mm-banner.png", alt: "Mera Monitor dashboard redesign", width: 1080, height: 595, eager: true },
  about: "A time-tracking platform designed to help organizations effectively monitor productivity.",
  meta: [
    { label: "Tools", value: ["Figma", "Microsoft Clarity", "Google Analytics"] },
    { label: "Timeline", value: ["6 weeks"] },
    { label: "Team", value: ["Name – Product Owner", "Name – Engineer", "Name – Designer"] },
    { label: "Role", value: ["UX Research", "UX Audit", "Data-Driven Prioritization"] }
  ],
  sections: [
    { id: "situation", menu: "Situation", eyebrow: "The situation", heading: "About Mera Monitor", body: [lorem], media: [frame] },
    { id: "task", menu: "Task", eyebrow: "The task", heading: "Design Changes and User Flow", body: [lorem], media: [frame] },
    { id: "action", menu: "Action", eyebrow: "The action", heading: "Lorem ipsum dolor sit amet", body: [lorem], media: [frame] },
    { id: "result", menu: "Result", eyebrow: "The result", heading: "Lorem ipsum dolor sit amet", body: [lorem], media: [frame] }
  ]
};
