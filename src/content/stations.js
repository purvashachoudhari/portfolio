import { CONTACT_LINKS } from "./site.js";

/* The checkpoints round the island, in course order — edit freely.
   label:     the station name; the banner's vertical word is this in capitals
   color:     the station colour (used by a pole banner, if style is "gantry")
   line:      the line shown under the bib
   style:     "standee" = a fabric banner on a pole just outside the seawall, with a data card beside it; "gantry" = a pole banner across the path
   cta:       the card's button text (an arrow is added), and ctaLabel what screen readers announce for it
              (it must start with the visible text)
   rows:      the card's rows, top to bottom, one line each. { value, label } = a big amber number and what it measures;
              leave value out for a text row (the label alone, in white: fold any detail into it);
              add href to make the row a link (with external and ariaLabel, as in CONTACT_LINKS). Keep labels short.
   The button opens the station's section (src/ui/actions.js). */
export const STATIONS = [
  {
    key: "work", km: 2, label: "Work", color: "#FF6B57", style: "standee",
    line: "Product designer who prototypes in code.",
    cta: "View", ctaLabel: "View Work",
    rows: [
      { value: "−15%", label: "dead clicks" },
      { value: "94%", label: "faster ordering" },
      { value: "20+", label: "minutes engaged" },
      { value: "3.9K", label: "active users" }
    ]
  },
  {
    key: "lenses", km: 4, label: "Playground", color: "#F5B83D", style: "standee",
    line: "Designing Snapchat Lenses since 2021. Meta School of AR alum.",
    cta: "Play", ctaLabel: "Play: open the Playground",
    rows: [
      { value: "7×", label: "hackathon winner" },
      { value: "100+", label: "campus leaders" },
      { value: "4 yrs", label: "building Snap AR" },
      { label: "Meta School of AR 2.0" }
    ]
  },
  {
    key: "resume", km: 6, label: "Resume", color: "#3FB59A", style: "standee",
    line: "Previously at Electronic Theatre Controls, Dezy IT and XR Developers Group.",
    cta: "View", ctaLabel: "View Resume",
    rows: [
      { value: "4", label: "roles" },
      { label: "MS Information Science, UMich" },
      { value: "3", label: "registered designs" }
    ]
  },
  {
    key: "about", km: 8, label: "About", color: "#7C8CF8", style: "standee",
    line: "Grad student at the University of Michigan School of Information.",
    cta: "Meet me", ctaLabel: "Meet me: About",
    rows: [
      { value: "15", label: "events hosted" },
      { value: "60+", label: "students trained" },
      { value: "4", label: "workshops conducted" }
    ]
  },
  {
    key: "contact", km: 10, label: "Contact", color: "#1C2230", style: "standee",
    line: "Open to full-time roles in product design, design engineering and AR/XR.",
    cta: "Say hi", ctaLabel: "Say hi: contact me",
    /* the same links as the Contact pop-up (src/content/site.js CONTACT_LINKS): the label and its arrow, one line each */
    rows: CONTACT_LINKS
  }
];
export const START_LINE = "Product designer, AR/XR designer and design engineer. Currently training for my first 10K.";
