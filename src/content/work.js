/* Work page (/work) — edit freely.
   Each project is a card: image, chips, title and a short description, shown in this order.
   image: null shows the placeholder; set a path to use a picture instead (put the file in public/assets/banners/).
          Card images are 16:9 and cropped to fill (object-fit: cover), so export banners at 16:9 (e.g. 2400 × 1350).
   alt:   a short description of the picture. width / height: the file's pixel size (stops the layout jumping while it loads).
   case:  the slug of a case study in src/content/cases/ (makes the card a link to /work/<slug>); the card only links
          once that case study exists. Use the same banner as the case study's hero.
   link:  an outside address to open in a new tab instead, for a project with no case study yet.
   tag:   an optional small tag before the chips, e.g. "Coming soon" for a case study that only shows its cover. */
const BANNER = { width: 2400, height: 1350 };

export const WORK = {
  title: "Work",
  projects: [
    {
      title: "Mera Monitor",
      summary: "A time-tracking platform designed to help organizations effectively monitor productivity.",
      chips: ["A 15% reduction in dead clicks", "B2B SaaS"],
      image: "/assets/banners/mm-banner.webp", alt: "Mera Monitor dashboard on a laptop", ...BANNER,
      case: "meramonitor"
    },
    {
      title: "Dining at Karnavati",
      summary: "How UI and UX can enhance the MTO (made-to-order) Campus dining service.",
      chips: ["Order time was improved by 94%", "Product Design"],
      image: "/assets/banners/dining-banner.webp", alt: "Karnavati campus dining ordering app on a phone", ...BANNER,
      case: "dining"
    },
    {
      title: "ColorSource PAR",
      summary: "Redesigning the onboard display of ETC's LED stage-lighting fixture for a 1.5-inch screen and three buttons.",
      chips: ["Sole designer", "Embedded UI"],
      case: "etc", tag: "Coming soon"   // the card shows the case's video cover
    },
    {
      title: "Grateful",
      summary: "A Thanksgiving letter app for writing and sending heartfelt notes, built with AI for SheBuilds.",
      chips: ["Built with AI", "Side project"],
      image: "/assets/banners/grateful-banner.webp", alt: "Grateful letter-writing app screens", ...BANNER,
      case: null,
      link: "https://gratefulletters.lovable.app"
    }
  ]
};
