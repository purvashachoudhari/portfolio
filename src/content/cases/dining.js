/* Case study: Dining at Karnavati (/work/dining), from Figma "Case Study — Dining at Karnavati (v1)" (3165:13339).
   Everything the page says lives here; src/ui/views/caseStudy.js renders it with the shared parts in src/ui/case/ (the
   same template as Mera Monitor: see src/content/cases/mera.js for the fields every case shares).

   theme:  "dining" — src/styles/cases/dining.css: the app's greens on a white page. bg repeats its --c-bg.
   hero:   the notification cover (src/components/case/NotifyCover.js): the exported cover frame (the phones on the
           tint) and notify, the "food dating app" cards (src/ui/case/opener.js) the bell opens into. The Work card
           shows the same cover (src/ui/views/work.js).
   Mera's kinds used here: lead, insights (with image: a photo between the subheading and the cards; items with stat:
   the lime-band research cards, InsightCards.js), cards. Kinds used here beyond Mera's:
     counts     { image, items: [{ label, value }] }       a photo strip, then a name + count per column
     figures    { images: [...] }                          pictures / diagrams at the column's width, one under another
     priorities { image, lead?, items: [...] }             the priority diagram beside bullet points
     tabs       { id, items: [{ label, panel? }] }         ARIA tabs (src/ui/case/tabs.js). A panel is { kind, ..., why? }
                                                            (src/ui/case/panels.js): phones { screens }, swatches (Colour),
                                                            type (the type specimen), image { image } (a slot: true image
                                                            shows its label until the file exists) or icons. scroll: true pins the tabs and steps through them as the page
                                                            scrolls (tabs.js). A tab without
                                                            a panel shows disabled: add its panel here to switch it on.
     testing    { image, items: [{ type, text }] }         the testing picture, then improvement / friction boxes
     cards      size: "lg"                                 the bigger labelled cards
   Images: public/assets/cases/dining/ (webp, 2× the size they show at; the icons are the Figma SVGs). */
const IMG = "/assets/cases/dining";
/* a final screen: the Figma export (the phone and its bezel, transparent outside it), 2× its 215.5 × 450 slot */
const screen = (file, title) => ({ image: { image: `${IMG}/screen-${file}.png`, alt: `Phone screen: ${title}`, width: 431, height: 900 }, title });

export default {
  slug: "dining",
  theme: "dining",
  bg: "#FFFFFF",
  title: "Dining at Karnavati",
  /* the notification cover, also on its Work card */
  hero: { image: `${IMG}/cover-phones.png`, alt: "Karnavati campus dining ordering app on three phones", width: 1440, height: 900,
    notify: {
      label: "Three phones with the dining app and a notification bell that opens into a food dating app: “It's a match!” with Aloo Paratha, then Aloo Paratha has left the chat because it sold out.",
      first: { you: "🙋‍♀️", food: "🫓", title: "It's a match!", emoji: "💚", text: "You and Aloo Paratha both like each other." },
      second: { you: "🙋‍♀️", food: "🫓", title: "Aloo Paratha has left the chat", emoji: "💔", text: "Reason: sold out at 12:52 pm." }
    } },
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
          image: { image: `${IMG}/campus.webp`, alt: "The Karnavati University food court building", width: 700, height: 648 } },
        { kind: "counts", title: "Daily customer count",
          image: { image: `${IMG}/customer-count.webp`, alt: "The four food outlets: Anticlock, Clockwise, Container 1 and Container 2", width: 1820, height: 335 },
          items: [
            { label: "Anticlock", value: "448" },
            { label: "Clockwise", value: "435" },
            { label: "Container 1", value: "180" },
            { label: "Container 2", value: "84" }
          ] },
        { kind: "insights", title: "Research insights", arrival: "sequential", pinAt: "top", hold: 0.5,
          image: { image: `${IMG}/research-photo.webp`, alt: "Students queueing at the Anticlock counter", width: 1820, height: 822 },
          items: [
            { source: "Survey", stat: "82%", title: "Sold out", text: "Said their item is often unavailable, so they buy something else or skip the meal." },
            { source: "Survey", stat: "76%", title: "Whose order?", text: "Said orders get mixed up when several people buy the same item." },
            { source: "Survey", stat: "68%", title: "Long waits", text: "Said long waits are frustrating, especially between classes." }
          ],
          why: "We counted customers at each outlet and surveyed students to see what hurt most. Anticlock and Clockwise were the busiest, and waiting, order mix-ups and sold-out items all came up often, so the app had to solve all three." },
        { kind: "figures", title: "Journey map",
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
        { kind: "priorities", attach: true, title: "Feature prioritisation", lead: "We added a campus dining section to the existing university app.",
          image: { image: `${IMG}/feature-priority.webp`, alt: "Feature priorities in rings: pre-ordering, tokens and food availability at the centre; pickup time, notifications and cooking instructions next; favourites, bestsellers, past orders, student ID payment and academia integration outside", width: 813, height: 768 },
          items: [
            "Pre-ordering, so students skip the queue",
            "A token number for every order, so pickup is quick and clear",
            "Daily food availability, so nobody walks over for a sold-out item",
            "Alerts for freshly baked items and new menu additions"
          ] },
        { kind: "figures", title: "Site map",
          images: [
            { image: `${IMG}/site-map.webp`, alt: "Site map: Campus Dining Service sits inside the Academia app's home screen, with dining services, freshly baked, bestsellers and cart", width: 1820, height: 794 }
          ],
          why: "Pre-ordering and tokens came first because they fix the two biggest problems: waiting and order mix-ups. We put dining inside the existing university app so students didn't need a new download and could pay with their student ID." }
      ]
    },
    {
      id: "action", menu: "Action", heading: "Designing the pre-order experience",
      blocks: [
        { kind: "tabs", attach: true, id: "system", title: "Design system",
          items: [
            { label: "Colour",
              panel: { kind: "swatches",
                keyLabel: "Key colours",
                key: [
                  { name: "Karnavati red", hex: "#CD181D", role: "University brand", dark: true },
                  { name: "Leaf green", hex: "#51BE0F", role: "Ready to collect" },
                  { name: "Orange", hex: "#FF6C01", role: "Being prepared", dark: true },
                  { name: "Lime 50", hex: "#E5FFD8", role: "Dining surfaces" },
                  { name: "Ink", hex: "#262626", role: "Text", dark: true },
                  { name: "Black", hex: "#000000", role: "Buttons", dark: true }
                ],
                neutralsLabel: "Neutrals",
                neutrals: [
                  { hex: "#262626", dark: true }, { hex: "#3F3F3F", dark: true }, { hex: "#5B5B5B", dark: true }, { hex: "#7C7C7C", dark: true },
                  { hex: "#DADADA" }, { hex: "#E8E8E8" }, { hex: "#FAFAFC" }, { hex: "#FFFFFF" }
                ],
                gradientLabel: "Header gradient",
                gradient: { from: "#C8FFAE", to: "#F5FFD9", label: "Lime header gradient, from #C8FFAE to #F5FFD9" } } },
            { label: "Type",
              panel: { kind: "type",
                face: { label: "Typeface", sample: "Aa", name: "Poppins", weights: "Regular · Medium · SemiBold · Bold" },
                head: ["Style", "Sample", "Weight · size"],
                rows: [
                  { style: "Heading", sample: "Anticlock", weight: 600, size: 26, spec: "SemiBold · 26" },
                  { style: "Token", sample: "124", weight: 700, size: 24, spec: "Bold · 24" },
                  { style: "Title", sample: "Bestsellers", weight: 600, size: 17, spec: "SemiBold · 17" },
                  { style: "Label", sample: "Add to cart", weight: 600, size: 14, spec: "SemiBold · 14" },
                  { style: "Body", sample: "Previously ordered", weight: 500, size: 14, spec: "Medium · 14" },
                  { style: "Caption", sample: "Choco Bar · ₹ 20", weight: 500, size: 12, spec: "Medium · 12" },
                  { style: "Micro", sample: "Container", weight: 500, size: 10, spec: "Medium · 10" }
                ] } },
            { label: "Components",
              panel: { kind: "image",
                image: { image: `${IMG}/components.png`, width: 910, height: 440,
                  alt: "The app's components: a menu item card, the Reorder button, an order card, the token banner “Your food is ready! Collect from ANTICLOCK” with 124, the checkout bar, and a cart item with a quantity stepper" } } },
            { label: "Icons",
              panel: { kind: "icons",
                label: "Icons", text: "Outline icons on a 24px grid, in ink. The active tab sits in a black pill with a white icon and label.",
                icons: ["Home", "Cart", "Notifications", "Profile", "Settings", "Menu", "Back"].map((name) => ({ name, image: `${IMG}/icon-${name.toLowerCase()}.svg` })),
                statesLabel: "States",
                active: { name: "Home", image: `${IMG}/icon-home-active.svg` },
                states: ["Cart", "Notifications", "Profile"].map((name) => ({ name, image: `${IMG}/icon-${name.toLowerCase()}.svg` })) } }
          ] },
        { kind: "tabs", id: "final", title: "Final screens", scroll: true,
          items: [
            { label: "Onboarding and home",
              panel: { kind: "phones",
                screens: [screen("splash", "Splash"), screen("login", "Login"), screen("home", "University app home"), screen("dining-home", "Campus dining home")],
                why: "Dining sits inside the university app students already use, one tap from the home screen. The campus dining home leads with search, outlets and fresh bakes." } },
            { label: "Ordering",
              panel: { kind: "phones",
                screens: [screen("outlet", "Outlet"), screen("menu-category", "Menu by category"), screen("your-order", "Your order"), screen("payment", "Payment")],
                why: "Students pick the outlet first, then the food. Checkout is one page, and payment options open in a sheet, including paying with a student ID." } },
            { label: "Tokens and notifications",
              panel: { kind: "phones",
                screens: [screen("order-confirmed", "Order confirmed"), screen("being-prepared", "Being prepared"), screen("ready-to-collect", "Ready to collect"), screen("notifications", "Notifications")],
                why: "Every order gets a token number that stays on the home screen. It turns from orange to green when the food is ready, which ends the 'whose order is this?' confusion." } },
            { label: "Profile and menu",
              panel: { kind: "phones",
                screens: [screen("profile", "Profile"), screen("full-menu", "Full menu")],
                why: "Order history and settings live in the profile, so the main screens stay focused on ordering." } }
          ] }
      ]
    },
    {
      id: "result", menu: "Result", heading: "Faster orders in testing",
      blocks: [
        { kind: "testing", attach: true, title: "User testing",
          lead: "The redesign brought the average order time down to 43.1 seconds, and user testing recorded a 93.6% task success rate. A simpler menu and a single-page checkout did most of the work.",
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
