/* Case study: Grateful (/work/grateful), cover from Figma 3342:14427 (idle) and 3342:14495 (final). Rendered by
   src/ui/views/caseStudy.js; the fields are the same as mera.js (see its notes).

   comingSoon: true: its Work card shows "Coming soon" and isn't a link, and /work/grateful redirects to /work. To publish,
             add its glance, numbers, sections and labels as in mera.js and set it to false.
   hero:     the wishes cover (src/ui/case/components/gratefulCover.js, also on the Work card): one exported frame
             (cover.png, 2880 × 1800 = the 1440 × 900 frame at 2×: the cream, the laptop and the phone) with the
             bubbles drawn over it. cover.wishes: each wish pops in in full, then squeezes to its short form (`short`
             must be `full`'s letters in order, lower case, so they can collapse into it); cover.reply: the answer.
   Files: public/assets/cases/grateful/. */
const DIR = "/assets/cases/grateful";

export default {
  slug: "grateful",
  theme: "grateful",
  cursor: { bg: "#FFE24A", ink: "#1E1E1E" },   // the Work card's "View" cursor chip: background (bg) and text (ink, default white); src/ui/cursorChip.js
  title: "Grateful",
  bg: "#FFFFFF",
  comingSoon: true,
  hero: {
    image: `${DIR}/cover.png`, width: 2880, height: 1800,
    cover: {
      label: "Wishes texted in full, Happy Birthday, All the best, Happy New Year, Happy Thanksgiving, Thank you, squeezed into hbd, atb, hny, hpy thnksgvng and ty, with the reply ewww; behind them Grateful, the letter-writing app, on a laptop and a phone.",
      wishes: [
        { full: "Happy Birthday!", short: "hbd" },
        { full: "All the best!", short: "atb" },
        { full: "Happy New Year!", short: "hny" },
        { full: "Happy Thanksgiving!", short: "hpy thnksgvng" },
        { full: "Thank you", short: "ty" }
      ],
      reply: "ewww"
    }
  },
  about: {
    title: "A letter app for heartfelt notes",
    text: "A Thanksgiving letter app for writing and sending heartfelt notes, built with AI for SheBuilds."
  },
  /* TODO: placeholders; replace with the real details. A value that's empty or says TBD is hidden (src/ui/case/intro.js) */
  meta: [
    { label: "Tools", value: ["Tools TBD"] },
    { label: "Timeline", value: ["Timeline TBD"] },
    { label: "Team", value: ["Team TBD"] },
    { label: "Role", value: ["Role TBD"] }
  ]
};
