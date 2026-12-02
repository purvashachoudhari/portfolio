/* Case study: ETC ColorSource PAR (/work/etc), from Figma "ETC ColorSource PAR — case study v3" (3147:12637) and its
   cover (3203:35331). Rendered by src/ui/views/caseStudy.js; the fields are the same as mera.js (see its notes).

   comingSoon: true shows only the cover (Case Intro) and the "Coming soon" block (soon), with no side menu. To publish
             the full case study, add its glance, numbers, sections and labels as in mera.js and set it to false.
   hero:     a video cover (src/ui/case/components/etcCover.js, also on the Work card): the video, its poster, and colors, the light's hue /
             saturation over the video's time, which drives the fixture screen drawn over it.
   Files: public/assets/cases/etc/. */
const DIR = "/assets/cases/etc";

export default {
  slug: "etc",
  theme: "etc",
  cursor: { bg: "#027DB8" },   // the Work card's "View" cursor chip: background (bg) and text (ink, default white); src/ui/cursorChip.js
  title: "ColorSource PAR",
  bg: "#FFFFFF",
  comingSoon: true,
  hero: {
    video: `${DIR}/etc-cover.mp4`, poster: `${DIR}/etc-cover-poster.jpg`, colors: `${DIR}/etc-cover-colors.json`,
    width: 1920, height: 1080,
    alt: "Setting the colour of a ColorSource PAR stage light from its onboard display",
    screen: { title: "Preset 1 color" }
  },
  about: {
    title: "Redesigning a stage light's onboard display",
    text: "Product Designer at ETC. I turned the numbers-only display on ColorSource PAR, a professional LED stage light, into a labelled menu that works with three buttons."
  },
  meta: [
    { label: "Tools", value: ["Figma"] },
    { label: "Timeline", value: ["2-week sprint"] },
    { label: "Team", value: ["My manager", "Engineering team"] },
    { label: "Role", value: ["Sole designer", "UI & interaction design", "Accessibility"] }
  ],
  soon: {
    label: "Coming soon",
    text: "The full case study is on its way. In the meantime, ask me about it.",
    back: { label: "Back to work", href: "/work" }
  }
};
