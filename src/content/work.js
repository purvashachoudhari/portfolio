/* Work page (/work) — edit freely.
   Each project is a card: image, chips, title and a short description.
   image: null shows the light-blue placeholder; set a path to use a picture instead (e.g. "/assets/mm-banner.png",
          put the file in public/assets/). Cards are 580 × 366 on desktop, so roughly 16:10 works best; the picture is cropped to fill.
   alt:   a short description of the picture. width / height: the file's pixel size (stops the layout jumping while it loads).
   case:  the slug of a case study in src/content/cases/ (makes the card a link to /work/<slug>); null = no case study yet.
   tag:   an optional small tag before the chips, e.g. "Coming soon" for a case study that only shows its cover. */
export const WORK = {
  title: "Work",
  projects: [
    {
      title: "Mera Monitor",
      summary: "A time-tracking platform designed to help organizations effectively monitor productivity.",
      chips: ["A 15% reduction in dead clicks", "B2B SaaS"],
      image: "/assets/mm-banner.png", alt: "Mera Monitor dashboard redesign", width: 1080, height: 595,
      case: "meramonitor"
    },
    {
      title: "Dining at Karnavati",
      summary: "How UI and UX can enhance the MTO (made-to-order) Campus dining service.",
      chips: ["Order time was improved by 94%", "Product Design"],
      image: "/assets/banners/dining-banner.webp", alt: "Karnavati campus dining ordering app on a phone", width: 2400, height: 1350,
      case: "dining"
    },
    {
      title: "ColorSource PAR",
      summary: "Redesigning the onboard display of ETC's LED stage-lighting fixture for a 1.5-inch screen and three buttons.",
      chips: ["Sole designer", "Embedded UI"],
      case: "etc", tag: "Coming soon"   // the card shows the case's video cover
    },
    {
      title: "Dezy Workspace",
      summary: "A shared workspace for Dezy's design and engineering teams. Replace with your project summary.",
      chips: ["Enterprise", "Product Design"],
      image: null,
      case: null
    }
  ]
};
