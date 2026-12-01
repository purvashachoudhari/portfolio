import { CONTACT_URLS, RESUME, isSet } from "./site.js";

/* The checkpoints round the island, in course order — edit freely. Card content: Figma "Banner Card" (3219:14413).
   label:  the station name; the banner's vertical word is this in capitals
   color:  the station colour (used by a pole banner, if style is "gantry")
   style:  "standee" = a fabric banner on a pole just outside the seawall, with a data card beside it; "gantry" = a pole banner across the path
   rows:   the card's rows, top to bottom, one line each: { value, label } = a big amber value and what it measures.
           Add href to make the whole row a link (it gets the ↗ arrow; links other than mailto open in a new tab),
           and ariaLabel for what screen readers announce (it must start with the visible text). Keep labels short.
   cta:    the card's button: { label, arrow, href }. With href it's a link (download: true downloads the file);
           without, it opens the station's section (src/ui/actions.js: Contact opens the pop-up). */
export const STATIONS = [
  {
    key: "work", km: 2, label: "Work", color: "#FF6B57", style: "standee",
    rows: [
      { value: "3.9K", label: "active users" },
      { value: "150M+", label: "views worldwide" },
      { value: "−15%", label: "dead clicks" },
      { value: "93.6%", label: "task success" }
    ],
    cta: { label: "View work", arrow: "→", href: "/work" }
  },
  {
    key: "lenses", km: 4, label: "Playground", color: "#F5B83D", style: "standee",
    rows: [
      { value: "08×", label: "hackathon winner" },
      { value: "40+", label: "AR projects shipped" },
      { value: "03", label: "registered designs" }
    ],
    cta: { label: "Explore", arrow: "→", href: "/playground" }
  },
  {
    key: "about", km: 6, label: "About", color: "#7C8CF8", style: "standee",
    rows: [
      { value: "0", label: "coffees needed to survive" },
      { value: "10×", label: "happier in nature" },
      { value: "08×", label: "more energetic while running" }
    ],
    cta: { label: "About me", arrow: "→", href: "/about" }
  },
  {
    key: "resume", km: 8, label: "Resume", color: "#3FB59A", style: "standee",
    rows: [
      { value: "MS", label: "HCI, Univ. of Michigan" },
      { value: "5", label: "companies & teams" },
      { value: "15+", label: "events hosted" },
      { value: "60+", label: "students trained" }
    ],
    cta: { label: "Download", arrow: "↓", href: RESUME, download: true }
  },
  {
    key: "contact", km: 10, label: "Contact", color: "#1C2230", style: "standee",
    rows: [
      { value: "Email", label: "Say hello", href: CONTACT_URLS.email, ariaLabel: "Email: say hello" },
      { value: "LinkedIn", label: "Let's connect", href: CONTACT_URLS.linkedin, ariaLabel: "LinkedIn: let's connect (opens in new tab)" },
      { value: "Instagram", label: "Follow along", href: CONTACT_URLS.instagram, ariaLabel: "Instagram: follow along (opens in new tab)" }
    ].filter((r) => !("href" in r) || isSet(r.href)),   // a link left empty in site.js stays hidden
    cta: { label: "Say hi", arrow: "→" }
  }
];
