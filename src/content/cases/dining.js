/* Case study: Dining at Karnavati (/work/dining), from Figma "Case Study — Dining at Karnavati" (3165:13339).
   Everything the page says lives here; src/ui/views/caseStudy.js renders it with the shared parts in src/ui/case/ (the
   same template as Mera Monitor: see src/content/cases/mera.js for the fields every case shares).

   theme:  "dining" — src/styles/cases/dining.css: the app's greens on a white page. bg repeats its --c-bg.
   opener: the "food dating app" cards (src/ui/case/opener.js), in place of a chat banner.
   Kinds used here beyond Mera's:
     text       { text }                                   a lead paragraph on its own
     counts     { image, items: [{ label, value }] }       a photo strip, then a name + count per column
     rings      { image, items: [{ value, before, bold, after }] }   a photo, then percentage rings over their meaning
     figures    { images: [...] }                          pictures / diagrams at the column's width, one under another;
                                                            an image with slot: true shows its label until the file exists
     priorities { image, intro?, items: [...] }            the priority diagram beside bullet points (and an optional intro)
     phones     { screens: [{ image, title, text? }] }     phone screens in a row (the frames are part of the images)
     tabs       { id, items: [{ label, panel? }] }         ARIA tabs (src/ui/case/tabs.js). A panel is { kind, ..., why? }:
                                                            phones { screens } or swatches { key, neutralsLabel, neutrals,
                                                            gradient }. A tab without a panel shows disabled: add its panel
                                                            here to switch it on.
     testing    { image, items: [{ type, text }] }         the testing picture, then improvement / friction boxes
     cards      size: "lg"                                 the bigger labelled cards
   tight: true puts a block's content 24 px under its title (Figma), instead of 28.
   Images: public/assets/cases/dining/ (webp, 2× the size they show at). The cover is the Work banner
   (public/assets/banners/dining-banner.webp). wireframes.webp isn't there yet: drop it in and it replaces the slot. */
const IMG = "/assets/cases/dining";
const phone = (file, title, text) => ({ image: { image: `${IMG}/${file}.webp`, alt: `Phone screen: ${title}`, width: 431, height: 900 }, title, text });

export default {
  slug: "dining",
  theme: "dining",
  bg: "#FFFFFF",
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

  opener: {
    label: "A food dating app: “It's a match!” with Aloo Paratha, then, two minutes later, Aloo Paratha has left the chat because it sold out.",
    first: { you: "🙋‍♀️", food: "🫓", title: "It's a match!", emoji: "💚", text: "You and Aloo Paratha both like each other.",
      buttons: [{ label: "Send a message", style: "dark" }, { label: "Keep swiping", style: "outline" }] },
    later: "2 minutes later…",
    second: { you: "🙋‍♀️", food: "🫓", title: "Aloo Paratha has left the chat", emoji: "💔", text: "Reason: sold out at 12:52 pm.",
      buttons: [{ label: "Try Gobhi Paratha?", style: "lime" }] },
    replay: "Replay ↻"
  },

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
          image: { image: `${IMG}/campus.webp`, alt: "The Karnavati University food court building", width: 700, height: 648 } },
        { kind: "counts", tight: true, title: "Daily customer count",
          image: { image: `${IMG}/customer-count.webp`, alt: "The four food outlets: Anticlock, Clockwise, Container 1 and Container 2", width: 1820, height: 335 },
          items: [
            { label: "Anticlock", value: "448" },
            { label: "Clockwise", value: "435" },
            { label: "Container 1", value: "180" },
            { label: "Container 2", value: "84" }
          ] },
        { kind: "rings", tight: true, title: "Research insights",
          image: { image: `${IMG}/research-photo.webp`, alt: "Students queueing at the Anticlock counter", width: 1820, height: 822 },
          items: [
            { value: 82, before: "of customers say that sometimes the ", bold: "food item is not available", after: ", so one has to buy an alternative within the same budget or not buy at all" },
            { value: 76, before: "of customers say that there is frequently ", bold: "confusion over whose order was prepared first", after: " when multiple people purchased the same item" },
            { value: 68, before: "of customers say that ", bold: "long wait times at the food dining service can be frustrating", after: ", especially if they are already short on time." }
          ],
          why: "We counted customers at each outlet and surveyed students to see what hurt most. Anticlock and Clockwise were the busiest, and waiting, order mix-ups and sold-out items all came up often, so the app had to solve all three." },
        { kind: "figures", tight: true, title: "Journey map",
          images: [
            { image: `${IMG}/storyboard.webp`, alt: "Storyboard: a hungry student walks to the food court, finds the item sold out, and waits", width: 1813, height: 335 },
            { image: `${IMG}/journey-map.webp`, alt: "Journey map: the phases, actions, feelings and opportunities from planning to eat to ordering and eating", width: 1820, height: 606 }
          ],
          why: "The low points were walking to the counter and finding the item sold out. Both happen before ordering, which pointed us to checking availability and ordering ahead in the app." }
      ]
    },
    {
      id: "task", menu: "Task", heading: "Fitting dining into the university app",
      blocks: [
        { kind: "text", attach: true, text: "We added a campus dining section to the existing university app." },
        { kind: "priorities", attach: true, tight: true, title: "Feature prioritisation",
          image: { image: `${IMG}/feature-priority.webp`, alt: "Feature priorities in rings: pre-ordering, tokens and food availability at the centre; pickup time, notifications and cooking instructions next; favourites, bestsellers, past orders, student ID payment and academia integration outside", width: 813, height: 768 },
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
        { kind: "tabs", attach: true, id: "system", title: "Design system",
          items: [
            { label: "Colour",
              panel: { kind: "swatches",
                key: [
                  { name: "Karnavati red", hex: "#CD181D", role: "University brand" },
                  { name: "Lime 50", hex: "#E5FFD8", role: "Dining surfaces" },
                  { name: "Orange", hex: "#FF6C01", role: "Being prepared" },
                  { name: "Leaf green", hex: "#51BE0F", role: "Ready to collect" },
                  { name: "Ink", hex: "#262626", role: "Text" },
                  { name: "Black", hex: "#000000", role: "Buttons" }
                ],
                neutralsLabel: "Neutrals",
                neutrals: [
                  { hex: "#262626", dark: true }, { hex: "#3F3F3F", dark: true }, { hex: "#5B5B5B", dark: true }, { hex: "#7C7C7C", dark: true },
                  { hex: "#DADADA" }, { hex: "#E8E8E8" }, { hex: "#FAFAFC" }, { hex: "#FFFFFF" }
                ],
                gradient: { from: "#C8FFAE", to: "#F5FFD9", label: "Lime header gradient, from #C8FFAE to #F5FFD9" } } },
            { label: "Type" },
            { label: "Shape" },
            { label: "Components" }
          ],
          why: "One typeface, one lime palette and a 12 px default radius kept four people's screens consistent in three weeks. Orange and green are kept for order status only, so students can tell at a glance where their food is." },
        { kind: "phones", attach: true, title: "Key features",
          screens: [
            phone("ios-categories", "Categories and reorder", "Browse by food type and reorder past items"),
            phone("ios-favourites", "Favourites and sold-out items", "Sold-out items turn grey instead of disappearing"),
            phone("ios-quantity", "Quantity on the card", "Change how many without leaving the list"),
            phone("ios-menu", "Pull-up menu", "The outlet's full menu, one swipe away")
          ],
          why: "Sold-out items stay on the menu as grey cards, so students know the item exists, just not today. Favourites and past orders sit on the outlet page, so a repeat order takes a couple of taps." },
        { kind: "tabs", attach: true, id: "final", title: "Final screens",
          items: [
            { label: "Onboarding and home",
              panel: { kind: "phones",
                screens: [
                  phone("ios-splash", "Splash"),
                  phone("ios-login", "Login"),
                  phone("ios-home", "University app home"),
                  phone("ios-dining-home", "Campus dining home")
                ],
                why: "Dining sits inside the university app students already use, one tap from the home screen. The campus dining home leads with search, outlets and fresh bakes." } },
            { label: "Ordering" },
            { label: "Tokens and notifications" },
            { label: "Profile and menu" }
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

  labels: { why: "Why", menu: "Case study sections", glance: "At a glance", improvement: "improvement", friction: "friction point" }
};
