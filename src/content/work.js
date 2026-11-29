/* Work page (/work) — edit freely.
   Each project is a card: image, chips, title and a short description.
   image: null shows the light-blue placeholder; set a path to use a picture instead (e.g. "/assets/mm-banner.png",
          put the file in public/assets/). Cards are 580 × 366 on desktop, so roughly 16:10 works best; the picture is cropped to fill.
   alt:   a short description of the picture. width / height: the file's pixel size (stops the layout jumping while it loads).
   case:  the slug of a case study in src/content/cases/ (makes the card a link to /work/<slug>); null = no case study yet. */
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
      title: "Friends of Figma Community App",
      summary: "An app that helps the Friends of Figma community discover events and connect with each other.",
      chips: ["Community", "Mobile App"],
      image: null,
      case: null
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
