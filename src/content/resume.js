/* /resume — every word on the page (src/ui/views/resume.js renders it; styles: .rs in src/styles/page.css). Edit freely.
   Figma: "Resume — Option B · Editorial" (3362:14592).
     pdf          the file the Download buttons fetch (RESUME in site.js); pdfMeta is the line under the top button
     experience   one row each, in order: date | location | role | company chip | lines (plain paragraphs, no bullets).
                  chip: the company's label and its colours (bg / text)
     education    one block each in the Education card; awards: the Awards & research card's list
     skills       grey chips; tools: outlined chips
     footer       the black block at the end (its email is the address shown, not a link) */
import { CONTACT_URLS, RESUME } from "./site.js";

const CHIP = {
  etc: { bg: "#E8F3FA", text: "#027DB8" },
  ginsberg: { bg: "#FFF9E0", text: "#9A7400" },
  dezy: { bg: "#F1EEFC", text: "#5B3FD9" },
  snapchat: { bg: "#FFFC00", text: "#111111" },
  xr: { bg: "#F2FBDC", text: "#4E7A00" },
  project: { bg: "#F2F2F2", text: "#111111" }
};

export const RESUME_PAGE = {
  title: "Resume",
  pdf: RESUME,
  download: "Download resume",
  pdfMeta: "PDF · 1 page · Dec 2026",

  experienceTitle: "Experience",
  experienceIntro: "Where I’ve designed, shipped and led.",
  experience: [
    {
      date: "May – Aug 2026", location: "Middleton, WI", role: "Product Design Intern",
      chip: { label: "Electronic Theatre Controls", ...CHIP.etc },
      lines: [
        "Spearheaded 3 UI themes for a software update, with high-fidelity Figma prototypes aligned to the brand.",
        "Improved readability on a 1.5-inch embedded display to WCAG standards by redesigning contrast, typography and icon legibility.",
        "Illustrated 40+ SVG system icons for a scalable design system, reducing clutter across complex lighting software."
      ]
    },
    {
      date: "Mar 2026 – Ongoing", location: "Ann Arbor, MI", role: "Creative Assistant",
      chip: { label: "UMich Ginsberg Center", ...CHIP.ginsberg },
      lines: [
        "Built a new brand identity (guidelines, logos and a visual system) for Instagram, Facebook, LinkedIn and email, increasing interactions by 72.8%."
      ]
    },
    {
      date: "Dec 2023 – Jun 2025", location: "Mumbai", role: "Product Designer",
      chip: { label: "Dezy IT", ...CHIP.dezy },
      lines: [
        "Improved activation by 26% by redesigning onboarding into sequential steps with progress indicators.",
        "Grew active users from 248 to 3.9K with a scalable design system of 80+ components across a B2B dashboard.",
        "Validated designs with 25+ customers through usability and A/B testing, then iterated.",
        "Sped up ideation with AI tools that turned research insights into high-fidelity prototypes for stakeholder testing.",
        "Streamlined delivery through cross-functional design-to-engineering handoffs and specs."
      ]
    },
    {
      date: "Jan 2021 – Feb 2022", location: "Mumbai", role: "AR Designer (Freelance)",
      chip: { label: "Snapchat", ...CHIP.snapchat },
      lines: [
        "118M views across 40+ AR experiences built with visual scripting and interactive logic.",
        "Researched regional festivals and events to find high-potential audience segments."
      ]
    },
    {
      date: "Jun 2023 – Jun 2025", location: "Mumbai", role: "Design Lead · Community",
      chip: { label: "XR Developer’s Group", ...CHIP.xr },
      lines: [
        "Grew the community through partnerships for monthly meetups, hackathons and workshops; built AR experiences and graphics for official Google and Figma events."
      ]
    },
    {
      date: "Project", location: "Ann Arbor, MI", role: "University of Michigan Football App",
      chip: { label: "AI-native workflow", ...CHIP.project },
      lines: [
        "Architected 4 core features through an AI-native workflow for research, PRD and rapid prototyping, using Claude, Gemini, Figma Make, Google Opal and AppSheet."
      ]
    }
  ],

  educationTitle: "Education",
  education: [
    { degree: "Master of Science in Human-Computer Interaction", school: "University of Michigan", place: "Ann Arbor, MI", when: "May 2027" },
    { degree: "Bachelor of Design in Product Design", school: "Karnavati University", place: "Gandhinagar, India", when: "2020 – 2024" }
  ],

  awardsTitle: "Awards & research",
  awards: [
    "Winner, Snapchat Opinion Leader Program (100+ campus leaders)",
    "Runner-up, Snapchat Asset Hackathon; asset shipped in Lens Studio",
    "Runner-up, Snapchat Hackathon for International Women’s Day",
    "Runner-up, Wix Design Challenge",
    "Finalist, Snapchat Music & Lyrics Hackathon",
    "Finalist, YouTube AR Sports Hackathon",
    "Meta School of AR 2.0, invite-only",
    "3 registered product designs",
    "Published research on the effects of natural surroundings on children"
  ],

  toolkitTitle: "Skills & tools",
  toolkitIntro: "What I reach for, from research to build.",
  skillsLabel: "Design",
  skills: ["Interaction design", "Design systems", "AR design", "AI-native design", "User flows", "Prototyping", "Wireframing",
    "Information architecture", "Responsive design", "Visual design", "Usability testing", "Data-driven design", "Accessibility (WCAG)"],
  toolsLabel: "Tools",
  tools: ["Figma", "Miro", "JavaScript", "HTML", "CSS", "Adobe Creative Suite", "UX Pilot", "Microsoft Clarity", "Google Analytics"],

  footer: { title: "Take it with you.", email: CONTACT_URLS.email.replace(/^mailto:/, "") }
};
