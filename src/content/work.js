/* Work page content — SAMPLE case studies, replace freely.
   slug: used in the URL (/#work/<slug>), letters, numbers and dashes only.
   The Work page shows the four cases as a 2×2 grid of cards: cover, title and summary (clamped to 3 lines).
   cover: placeholder colour; image: optional path to a cover image, wide 16:7 works best (e.g. "/assets/work/onboarding.jpg").
   Each section is a list of paragraphs (the case-study view). */
export const WORK = {
  title: "Work",
  cases: [
    {
      slug: "onboarding-redesign",
      title: "Onboarding redesign",
      role: "Product designer",
      year: "2026",
      summary: "[SAMPLE] Cutting a seven-step sign-up down to three so new users reach value in under a minute.",
      tags: ["Product design", "Research", "Prototyping"],
      cover: "#FFD3C4",
      image: null,
      problem: ["[SAMPLE] Describe the problem: who was struggling, with what, and how you knew. Add the numbers that made it matter."],
      process: ["[SAMPLE] Walk through how you got there: research, sketches, the options you tried and dropped, and why.", "[SAMPLE] Mention who you worked with and the constraints you designed around."],
      solution: ["[SAMPLE] Show the final design and the key decisions behind it. Add screens or a prototype link."],
      impact: ["[SAMPLE] What changed after launch: metrics, feedback, what you'd do next."]
    },
    {
      slug: "ar-try-on-lens",
      title: "AR try-on Lens",
      role: "AR designer",
      year: "2025",
      summary: "[SAMPLE] A face-tracked try-on Lens that lets people preview accessories before they buy.",
      tags: ["AR", "Lens Studio", "3D"],
      cover: "#FFEFA8",
      image: null,
      problem: ["[SAMPLE] Describe the problem this Lens solved and who it was for."],
      process: ["[SAMPLE] Tracking tests, asset optimisation, interaction ideas you tried."],
      solution: ["[SAMPLE] The final Lens: what it does and how people use it. Add a Snapcode or video."],
      impact: ["[SAMPLE] Plays, shares, saves, or what the client said."]
    },
    {
      slug: "hardware-display-system",
      title: "Display system for hardware",
      role: "Sole designer",
      year: "2025",
      summary: "[SAMPLE] A small design system for a three-button embedded display, built in a two-week sprint.",
      tags: ["Design systems", "Hardware UI", "Interaction"],
      cover: "#D7DCFF",
      image: null,
      problem: ["[SAMPLE] What made the old display hard to use, and the hardware limits you had to respect."],
      process: ["[SAMPLE] Audits, menu mapping, testing on the real device."],
      solution: ["[SAMPLE] The components, the navigation model and the documentation you handed off."],
      impact: ["[SAMPLE] Fewer support calls, faster setup, adoption by other teams."]
    },
    {
      slug: "research-dashboard",
      title: "Research dashboard",
      role: "Design engineer",
      year: "2024",
      summary: "[SAMPLE] A coded prototype that turns raw study data into a dashboard researchers actually check.",
      tags: ["Data viz", "Front-end", "UX research"],
      cover: "#C9F0E2",
      image: null,
      problem: ["[SAMPLE] Where the data lived before and why nobody looked at it."],
      process: ["[SAMPLE] Interviews with researchers, chart sketches, the build in code."],
      solution: ["[SAMPLE] The dashboard: the views, the filters and the one chart that mattered most."],
      impact: ["[SAMPLE] How often it's used now and the decisions it fed into."]
    }
  ]
};
