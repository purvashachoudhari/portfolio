/* Case study: Dining at Karnavati (/work/dining), from Figma "Case Study — Dining at Karnavati (v1)" (3165:13339).
   Everything the page says lives here; src/ui/views/caseStudy.js only renders it (the same template as Mera Monitor:
   see src/content/cases/mera.js for the fields every case shares).

   theme: "dining" — page.css [data-case="dining"]: the app's greens. bg repeats its --c-bg (the page colour).
   No chat banner: the At a glance cards follow the cover directly.
   Kinds used here beyond Mera's:
     text       { text }                                   a lead paragraph on its own
     counts     { image, items: [{ label, value }] }       a photo strip, then a name + count per column
     rings      { image, items: [{ value, before, bold, after }] }   a photo, then percentage rings over their meaning
     figures    { images: [...] }                          pictures / diagrams at the column's width, one under another;
                                                            an image with slot: true shows its label until the file exists
     priorities { image, intro, items: [...] }             the priority diagram beside an intro and bullet points
     testing    { image, items: [{ type, text }] }         the testing picture, then improvement / friction boxes
     tabs       { items: [{ label, image, why }] }         ARIA tabs, each panel a picture and its own why note
     cards      size: "lg"                                 the bigger labelled cards
   tight: true puts a block's content 24 px under its title (Figma), instead of 28.
   Images: public/assets/cases/dining/ (webp, 2× the size they show at). The cover is the Work banner
   (public/assets/banners/dining-banner.webp). wireframes.webp isn't there yet: drop it in and it replaces the slot. */
const IMG = "/assets/cases/dining";

export default {
  slug: "dining",
  theme: "dining",
  bg: "#FBFDF5",
  title: "Dining at Karnavati",
  /* the same banner as its Work card (src/content/work.js), so the card ⇄ cover morph shows one picture */
  hero: { image: "/assets/banners/dining-banner.webp", alt: "Karnavati campus dining ordering app on a phone", width: 2400, height: 1350, eager: true },
  about: {
    title: "Pre-ordering for campus dining",
    text: "Academic project at Karnavati University. Our team added pre-ordering, a token pickup system and live food availability to the university app, so students could skip the food court queue."
  },
  meta: [
    { label: "Tools", value: ["Figma", "Miro", "Adobe suite"] },
    { label: "Timeline", value: ["3 weeks"] },
    { label: "Team", value: ["Project manager", "UX designer", "Visual designer", "Development lead"] },
    { label: "Role", value: ["UX research, journey mapping", "User flow, prototyping", "Android design system"] }
  ],

  glance: [
    { label: "The problem", text: "Long queues, mixed-up orders and sold-out items made the campus food court frustrating for students who were short on time." },
    { label: "What I did", text: "Researched students, mapped their food court journey, and designed pre-ordering, a token pickup system and live food availability in the university app." },
    { label: "The outcome", text: "In user testing, ordering took 43.1 seconds on average and 93.6% of tasks were completed successfully." }
  ],
  numbers: [
    { value: "82%", label: "found their food item unavailable" },
    { value: "76%", label: "were confused over whose order came first" },
    { value: "93.6%", label: "task success in user testing" },
    { value: "43.1 s", label: "average time to place an order" }
  ],

  sections: [
    {
      id: "situation", menu: "Situation", heading: "Long queues at the campus food court",
      blocks: [
        { kind: "lead", attach: true,
          text: "College students on large campuses often struggle at the food court: long waits, confusion over orders, and trouble finding a suitable meal or a seat. Karnavati University's food court had all three, and students were frustrated with the experience.",
          image: { image: `${IMG}/situation.webp`, alt: "The Karnavati University food court building", width: 700, height: 648 } },
        { kind: "counts", tight: true, title: "Daily customer count",
          image: { image: `${IMG}/counts.webp`, alt: "The four food outlets: Anticlock, Clockwise, Container 1 and Container 2", width: 1820, height: 335 },
          items: [
            { label: "Anticlock", value: "448" },
            { label: "Clockwise", value: "435" },
            { label: "Container 1", value: "180" },
            { label: "Container 2", value: "84" }
          ] },
        { kind: "rings", tight: true, title: "Research insights",
          image: { image: `${IMG}/research.webp`, alt: "Students queueing at the Anticlock counter", width: 1820, height: 822 },
          items: [
            { value: 82, before: "of customers say that sometimes the ", bold: "food item is not available", after: ", so one has to buy an alternative within the same budget or not buy at all" },
            { value: 76, before: "of customers say that there is frequently ", bold: "confusion over whose order was prepared first", after: " when multiple people purchased the same item" },
            { value: 68, before: "of customers say that ", bold: "long wait times at the food dining service can be frustrating", after: ", especially if they are already short on time." }
          ],
          why: "We counted customers at each outlet and surveyed students to see what hurt most. Anticlock and Clockwise were the busiest, and waiting, order mix-ups and sold-out items all came up often, so the app had to solve all three." },
        { kind: "figures", tight: true, title: "Journey map",
          images: [
            { image: `${IMG}/journey-story.webp`, alt: "Storyboard: a hungry student walks to the food court, finds the item sold out, and waits", width: 1813, height: 335 },
            { image: `${IMG}/journey-map.webp`, alt: "Journey map: the phases, actions, feelings and opportunities from planning to eat to ordering and eating", width: 1820, height: 606 }
          ],
          why: "The low points were walking to the counter and finding the item sold out. Both happen before ordering, which pointed us to checking availability and ordering ahead in the app." }
      ]
    },
    {
      id: "task", menu: "Task", heading: "Fitting dining into the university app",
      blocks: [
        { kind: "text", attach: true, text: "We had three weeks to add campus dining to the university app without making the app harder to use." },
        { kind: "priorities", attach: true, tight: true, title: "Feature prioritisation",
          image: { image: `${IMG}/priorities.webp`, alt: "Feature priorities in rings: pre-ordering, tokens and food availability at the centre; pickup time, notifications and cooking instructions next; favourites, bestsellers, past orders, student ID payment and academia integration outside", width: 813, height: 768 },
          intro: "We added a campus dining section to the existing university app.",
          items: [
            "Pre-ordering, so students skip the queue",
            "A token number for every order, so pickup is quick and clear",
            "Daily food availability, so nobody walks over for a sold-out item",
            "Alerts for freshly baked items and new menu additions"
          ] },
        { kind: "figures", attach: true, tight: true, title: "Site map",
          images: [
            { image: `${IMG}/site-map.webp`, alt: "Site map: Campus Dining Service sits inside the Academia app's home screen, with dining services, freshly baked, bestsellers and cart", width: 1820, height: 794 }
          ],
          why: "Pre-ordering and tokens came first because they fix the two biggest problems: waiting and order mix-ups. We put dining inside the existing university app so students didn't need a new download and could pay with their student ID." }
      ]
    },
    {
      id: "action", menu: "Action", heading: "Designing the pre-order experience",
      blocks: [
        { kind: "figures", attach: true, title: "Wireframes",
          images: [
            { slot: true, image: `${IMG}/wireframes.webp`, alt: "Wireframes of the ordering flow", width: 1820, height: 1120, label: "Wireframes coming soon" }
          ] },
        { kind: "figures", attach: true, tight: true, title: "UI components",
          images: [
            { image: `${IMG}/ui-components.webp`, alt: "UI components: food cards, the side menu, order status and the cart", width: 1820, height: 1182 }
          ] },
        { kind: "figures", attach: true, title: "Key features",
          images: [
            { image: `${IMG}/key-features.webp`, alt: "Key features on the outlet screen: search, notifications, categories, previously ordered, favourites, bestsellers and sold-out items", width: 1820, height: 1774 }
          ],
          why: "A monochrome card shows a sold-out item at a glance without hiding it, so students know it's on the menu, just not today." },
        { kind: "tabs", attach: true, id: "final", title: "Final screens",
          items: [
            { label: "Onboarding and home",
              image: { image: `${IMG}/screens-onboarding.webp`, alt: "Final screens: the splash screen, the home screen with Campus Dining, and log in", width: 1820, height: 880 },
              why: "The home screen is the first thing students see, so dining sits right next to their academic tools, with search and the outlets up front." },
            { label: "Tokens and notifications",
              image: { image: `${IMG}/screens-tokens.webp`, alt: "Final screens: a pickup notification on the lock screen, the home screen, and Campus Dining", width: 1820, height: 820 },
              why: "A token number on pickup ends the 'whose order is this?' confusion when several people order the same item. Notifications tell students when to walk over." },
            { label: "Profile and menu",
              image: { image: `${IMG}/screens-profile.webp`, alt: "Final screens: the profile, the side menu, and the team", width: 1820, height: 1240 },
              why: "Order history, favourites and settings live in the side menu and profile, so the main screens stay focused on ordering." }
          ] }
      ]
    },
    {
      id: "result", menu: "Result", heading: "Faster orders in testing",
      blocks: [
        { kind: "text", attach: true, text: "The redesign brought the average order time down to 43.1 seconds, and user testing recorded a 93.6% task success rate. A simpler menu and a single-page checkout did most of the work." },
        { kind: "testing", title: "User testing",
          image: { image: `${IMG}/user-testing.webp`, alt: "Heatmaps from user testing on six screens, with 26 testers, 34.9% misclick rate, 43.3 s average duration, 100% average success and 0% bounce", width: 1820, height: 880 },
          items: [
            { type: "improvement", text: "Significant Task Success Increase  User testing recorded a 93.6% Task Success Rate validating the simplified navigation and checkout flow." },
            { type: "improvement", text: "The redesign successfully cut down the average order duration to 43.1 seconds. The improved menu structure and single-page checkout addressed the core pain point of long wait times." },
            { type: "friction", text: "Initial confusion with real-time updates was noted during testing. Users struggled to differentiate between status, suggesting a need for clearer visual communication." },
            { type: "friction", text: "Maintaining a 100% accurate, real-time feed of ingredient availability required significant engineering effort and may lead to occasional menu discrepancies." }
          ] },
        { kind: "cards", size: "lg", title: "Learnings and next steps",
          items: [
            { label: "Learnings", text: "Efficiency has to be end to end. A smooth ordering screen is only half the solution; real success depends on the whole flow, from the student's phone to the kitchen. For a utility app, accurate information mattered more to users than attractive design." },
            { label: "Next steps", text: "Work with University IT and Dining Services on a reliable real-time inventory sync, so last-minute 'sold out' alerts become rare, and refine the pickup notification and status system." }
          ] }
      ]
    }
  ],

  labels: { why: "Why", menu: "Case study sections", glance: "At a glance", tabs: "Final screens", improvement: "improvement", friction: "friction point" }
};
