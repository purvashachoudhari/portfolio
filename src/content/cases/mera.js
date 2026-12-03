/* Case study: Mera Monitor (/work/meramonitor), from Figma "Case Study — Mera Monitor (v3 · with the why)" (3133:12546).
   Everything the page says lives here; src/ui/views/caseStudy.js only renders it, so other case studies can reuse it.

   theme:    the case's colour set; page.css defines it on [data-case="<theme>"] (accent, tint, ink, body, background).
             The header band and ticker take the accent while the case is open.
   hero:     the chat cover (src/ui/case/components/chatCover.js): the exported cover frame (the laptop on the tint) and the
             "said no one ever" thread over it (chat: messages from "them" = left, white, then "me" = right, accent, then
             the caption). The Work card shows the same cover (typing dots; the thread plays on hover). about: the title + paragraph under it. meta: the four columns
             (each value on its own line).
   glance:   the three "at a glance" cards. numbers: the key numbers row.
   sections: Situation / Task / Action / Result, each under a SectionHeading (src/ui/case/parts.js): its number (01…,
             from the order), menu = the side-menu label, also the label over the title, heading = the title.
             blocks run 64 px apart; attach: true puts a block 20 px under the item before it (the heading, or the
             block above) instead. Every block can carry a title and a lead (its Subheading: the title with the
             accent bar, the lead the one-liner under it), its content (one of the kinds below) and a why note.
     kinds:  lead     { text, image }                     paragraph with an image on the right
             insights { arrival, pinAt, items: [{ source, title: [line 1, line 2], text }] }   numbered cards in a row;
                                                           arrival: "sequential" = they arrive one by one on scroll,
                                                           pinned under the header at pinAt ("center" / "top")
                                                           (src/ui/case/components/insightCards.js)
             competitors { board, arrival, pinAt, hold, competitors: [{ source, title: [...], points: [...] }], carried: { label, items } }
                                                           one pinned scene: the subheading, the research board as a
                                                           sliding strip and the pointer cards (the insight cards with
                                                           bullets; arrival / pinAt as insights; hold = extra pinned scroll
                                                           after the last card, in card steps), then the carried-over chips
                                                           (src/ui/case/components/competitorAnalysis.js)
             screens  { images: [...] }                   screenshots sliding sideways in a loop (marquee.js)
             tasks    { arrival, pin, pinAt, items: [{ title: [line 1, line 2], goal, whyFirst }] }   the insight cards,
                                                           goal and whyFirst under their Chips; arrival and pinAt as insights; pin: "section" pins the section heading
                                                           and the block's subheading with the cards
             image    { image }                           one wide picture
             action   { title, lead, explorations, media, problem, solution }   its subheading, the directions explored, the screen
                                                           recording (or image), then problem / solution / why in a row; media: an image, or
                                                           { type: "video", src, poster?, alt, width, height } (src/ui/case/components/caseMedia.js);
                                                           explorations: rows of [{ title, options: [{ img, name, why, kept }] }], each a
                                                           titled row of option cards, kept or dropped (src/ui/case/components/explorationRow.js)
             results  { items: [{ value, text }] }       a big number and what it means
             cards    { items: [{ label, text }] }        plain labelled cards side by side
   Images: public/assets/cases/mera/ (the cover is the Work banner, in public/assets/banners/; webp, 2× the size they show at). The three actions are screen
   recordings: onboarding.mp4, tool-tips.mp4, dashboard.mp4 (2006 × 1378, muted when shown). The explored directions'
   wireframes are in explorations/ (960 × 640 webp; the 1440 × 960 PNG originals in media-src/cases/mera/explorations/). */
const IMG = "/assets/cases/mera";
const EX = `${IMG}/explorations`;

export default {
  slug: "meramonitor",
  theme: "mera",
  cursor: { bg: "#5B3FD9" },   // the Work card's "View" cursor chip: background (bg) and text (ink, default white); src/ui/cursorChip.js
  title: "Mera Monitor",
  /* its Work card shows this same cover (src/ui/views/work.js) */
  hero: { image: `${IMG}/cover-laptop.png`, alt: "Mera Monitor dashboard on a laptop", width: 2880, height: 1800,
    chat: {
      label: "Mera Monitor dashboard on a laptop, under a text exchange: “I love complicated, unorganized dashboards.” Reply: “…said no one, ever.”",
      messages: [
        { from: "them", text: "I love complicated, unorganized dashboards" },
        { from: "me", text: "…said no one, ever." }
      ],
      caption: "Read · the reason this project exists"
    } },
  about: {
    title: "Improving onboarding and user activation",
    text: "A B2B time-tracking platform. I redesigned onboarding, first-run guidance and the dashboard to turn sign-ups into active users."
  },
  meta: [
    { label: "Tools", value: ["Figma", "Microsoft Clarity", "Google Analytics", "Amplitude"] },
    { label: "Timeline", value: ["6 weeks"] },
    { label: "Team", value: ["Product owner", "Project manager", "Growth lead", "Design intern", "2 developers"] },
    { label: "Role", value: ["UX research & audit", "Data-driven prioritisation", "Interaction design"] }
  ],

  glance: [
    { label: "The problem", text: "64% of new users churned within 48 hours. Managers signed up, but never finished setup or found what mattered on the dashboard." },
    { label: "What I did", text: "Reworked three moments: a step-by-step onboarding flow, contextual tool tips for first-time users, and a dashboard that leads with the KPIs that matter." },
    { label: "The impact", text: "Active users grew from 248 to 3.9K and average engagement rose from a few minutes to 20+ minutes." }
  ],
  numbers: [
    { value: "64%", label: "churn in the first 48h (before)" },
    { value: "248 → 3.9K", label: "active users" },
    { value: "20+ min", label: "average engagement" },
    { value: "−15%", label: "dead clicks" }
  ],

  sections: [
    {
      id: "situation", menu: "Situation", heading: "Low activation after sign-up",
      blocks: [
        { kind: "lead", attach: true,
          text: "Mera Monitor is a B2B SaaS platform for employee monitoring and productivity tracking. The core features were strong, but data showed a steep drop-off between sign-up and the first meaningful use, so most new accounts never became active.",
          image: { image: `${IMG}/situation.webp`, alt: "A manager working at a laptop", width: 966, height: 644 } },
        { kind: "insights", title: "Research insights", arrival: "sequential", pinAt: "center",
          items: [
            { source: "Google Analytics", title: ["Fast", "churn"], text: "64% of new users churned within 48 hours, and few completed key setup tasks like inviting employees or installing the tracker." },
            { source: "Microsoft Clarity", title: ["Lost on", "arrival"], text: "Session recordings showed new users scrolling aimlessly, unable to find the key actions or their next step." },
            { source: "User interviews", title: ["No clear", "answer"], text: "Managers' core question went unanswered: “What is the most important thing I need to know or do right now?”" },
            { source: "Microsoft Clarity", title: ["App never", "installed"], text: "After signing up on the website, many users never downloaded the desktop app, so tracking never started." }
          ],
          why: "Analytics showed where users dropped off; session recordings and interviews showed why. Pairing the numbers with real behaviour stopped me from redesigning based on opinion." },
        { kind: "competitors", title: "Competitor analysis", arrival: "sequential", pinAt: "top", hold: 0.5,
          board: { image: `${IMG}/competitor-board.png`, alt: "The competitor research board: Time Champ, Hubstaff and our V1 screens with sticky notes", width: 1821, height: 600 },
          competitors: [
            { source: "Competitor", title: ["Time", "Champ"], points: [
              "Pause timer asks for a reason for the break",
              "Idle-time and timer alerts keep people focused",
              "Screenshots, recordings and live view in one place"] },
            { source: "Competitor", title: ["Hubstaff", "software"], points: [
              "Employees land on only the projects they're on",
              "Me and Team tabs avoid dashboard mix-ups",
              "Roles and projects are set in the invite itself",
              "Date picker and filters on every report"] },
            { source: "Audit", title: ["Our V1", "designs"], points: [
              "One colour meant many things (green = present, active and productive)",
              "Vague headings and no date on the dashboard",
              "Several primary buttons on one screen",
              "No confirmation after adding a member"] }
          ],
          carried: { label: "What we carried into the redesign", items: [
            "One primary button per screen", "Me / Team dashboard tabs", "Today's date always visible", "Date picker on reports",
            "One colour, one meaning", "Success message after key actions", "Break and idle nudges"] } },
        { kind: "screens", title: "Existing interface",
          images: [[1, 605], [2, 613], [3, 693]].map(([n, width]) => ({ image: `${IMG}/existing-0${n}.webp`, alt: `The old Mera Monitor interface, screen ${n}`, width, height: 340 })),
          why: "The features weren't missing. Managers just couldn't find their way to value in the first session, so the fix was the first-run experience, not more features." }
      ]
    },
    {
      id: "task", menu: "Task", heading: "Areas of improvement",
      blocks: [
        { kind: "tasks", attach: true, arrival: "sequential", pin: "section", pinAt: "top", title: "Three main things", lead: "I mapped each problem to the business goal it was blocking.",
          items: [
            { title: ["Onboarding", "flow"], goal: "Reduce friction and drop-off in setup to boost completion of critical activation tasks.",
              whyFirst: "It's the first thing every new user sees, and the biggest drop-off happened here." },
            { title: ["Tool", "tips"], goal: "Lower cognitive load and shorten time-to-value by teaching managers the core features.",
              whyFirst: "Lost first-time managers were leaving within minutes; small in-context help is cheap to build and fast to test." },
            { title: ["Dashboard", "hierarchy"], goal: "Make KPIs faster to scan so managers can decide and act sooner.",
              whyFirst: "It's where managers spend every day after setup, so clarity here keeps them coming back." }
          ],
          why: "They map to the three moments a new manager goes through: setting up, getting oriented, and using the product daily. Fixing all three removes the drop-off at each step." },
        { kind: "image", attach: true, image: { image: `${IMG}/user-flow.webp`, alt: "The new user flow, from sign-up to the dashboard", width: 1822, height: 1322 } }
      ]
    },
    {
      id: "action", menu: "Action", heading: "Design solutions",
      blocks: [
        { kind: "action", attach: true, title: "Onboarding Flow", lead: "Broke a long sign-up into short steps, so managers finish setup in one go.",
          explorations: [{ title: "Sign-up: three directions I explored", options: [
            { img: `${EX}/signup-a-split.webp`, name: "Split screen", why: "Benefits sit beside the form, so it builds trust while they type.", kept: true },
            { img: `${EX}/signup-b-longform.webp`, name: "One long form", why: "Seven fields and a password up front felt like a wall." },
            { img: `${EX}/signup-c-onequestion.webp`, name: "One question at a time", why: "Friendly, but four screens for four fields is slow for a busy admin." }] }],
          media: { type: "video", src: `${IMG}/onboarding.mp4`, alt: "The redesigned onboarding flow", width: 2006, height: 1378 },
          problem: "High drop-off during setup (sign-up and adding members), caused by complexity and a lack of trust.",
          solution: "Broke setup into clear sequential steps (progressive disclosure). After sign-up, a loading screen with a progress indicator shows the system is working (visibility of system status), so users don't give up before the dashboard.",
          why: "Showing one step at a time lowers effort and builds trust, and the progress screen reassures users the system is working, so they don't abandon setup at the last moment." },
        { kind: "action", title: "Tool tips", lead: "Short tips in context that show first-time users what to do next.",
          explorations: [{ title: "Three directions I explored", options: [
            { img: `${EX}/tips-a-spotlight.webp`, name: "Step-by-step spotlight", why: "Every admin sees the key areas once, in order, with Skip always visible.", kept: true },
            { img: `${EX}/tips-b-hotspots.webp`, name: "Pulsing hotspots", why: "Self-paced, but easy to ignore." },
            { img: `${EX}/tips-c-carousel.webp`, name: "Welcome tour carousel", why: "Context before they see the product doesn't stick." }] }],
          media: { type: "video", src: `${IMG}/tool-tips.mp4`, alt: "Contextual tool tips on the dashboard", width: 2006, height: 1378 },
          problem: "New managers felt lost on a full dashboard and left right away (low time-to-value).",
          solution: "Contextual tool tips across the platform act as a quick guide to the main areas, for an easy start.",
          why: "Help that appears in context, right when it's needed, teaches faster than a manual and gets managers to their first useful insight sooner." },
        { kind: "action", title: "Dashboard re-design", lead: "The dashboard now leads with the numbers managers check every day, and one colour means one thing.",
          explorations: [
            { title: "Three directions I explored", options: [
              { img: `${EX}/dash-a-kpi.webp`, name: "KPI cards + graph", why: "The numbers managers check every morning come first.", kept: true },
              { img: `${EX}/dash-b-table.webp`, name: "Team table first", why: "Great for “who?”, slow for “how are we doing?”" },
              { img: `${EX}/dash-c-headline.webp`, name: "Insight headline", why: "Hid the bigger picture; saved as an alert idea for later." }] },
            { title: "Download step: three directions I explored", options: [
              { img: `${EX}/download-a-modal.webp`, name: "Modal with every OS", why: "Install is the activation moment, so it gets a focused screen with every option.", kept: true },
              { img: `${EX}/download-b-autodetect.webp`, name: "Auto-detect, one button", why: "One click, but admins must pick stealth or interactive mode first." },
              { img: `${EX}/download-c-checklist.webp`, name: "Setup checklist", why: "“Skip for now” made installing feel optional." }] }],
          media: { type: "video", src: `${IMG}/dashboard.mp4`, alt: "The redesigned dashboard", width: 2006, height: 1378 },
          problem: "The dashboard was visually overwhelming, so managers struggled to pull out key information quickly.",
          solution: "A new design-system look, with the visual hierarchy rebuilt so the most important KPIs come first.",
          why: "Managers scan for a few numbers. Putting the most important KPIs first cuts the time to a decision and reduces the aimless scrolling we saw in recordings." }
      ]
    },
    {
      id: "result", menu: "Result", heading: "Outcome",
      blocks: [
        { kind: "results", attach: true,
          items: [
            { value: "248 → 3.9K", text: "Active users grew, confirming a scalable UX foundation." },
            { value: "20+ min", text: "Average engagement rose from a few minutes, a sign of real product value." },
            { value: "77K", text: "Scroll events confirmed the old dashboard's information overload." },
            { value: "Downloads", text: "Users still weren't installing the app right away, and not everyone added members." }
          ],
          why: "Removing friction at each first-run moment meant more sign-ups became real users, and a clearer dashboard gave them a reason to stay longer. The download gap shows the job isn't finished: the next lap starts there." },
        { kind: "cards", title: "Learnings and next steps",
          items: [
            { label: "What I learned", text: "Back design decisions with data, shifting the conversation from personal preference to measurable user behaviour." },
            { label: "Next lap", text: "A future sprint will improve onboarding for the employees managers add, so they can start using the app easily." }
          ] }
      ]
    }
  ],

  labels: { why: "Why", goal: "Business goal", whyFirst: "Why first", problem: "Problem", solution: "What I designed", kept: "Kept", dropped: "Dropped", menu: "Case study sections", glance: "At a glance" }
};
