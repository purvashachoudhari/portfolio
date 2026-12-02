/* Hero text, top left of the landing — edit freely. Figma "Landing — Headline" (3226:35394).
   greeting: the small line above the headline
   title:    the headline: lead wraps naturally in the 585 px column; punch always starts its own line and never wraps.
             A "\n" in lead is a line break on phones only (a plain space on wider screens): phones show the headline on
             exactly 3 lines, sized so the longest one fits (hud.css)
   proof:    the line under the divider, joined with "  ·  " */
export const HERO = {
  greeting: "Hi, I'm Purvasha",
  title: { lead: "A data-driven designer who\nhas won hackathons on", punch: "0 coffees. Ever." },
  proof: ["8× hackathon winner", "3 registered designs", "MS HCI, University of Michigan"]
};
