/* Site-wide bits — edit freely */

/* the blue ticker across the top of every inner page (not the island); it scrolls slowly on a loop */
export const TICKER = ["Product designer", "7× hackathon winner", "3 registered designs", "15 events hosted", "60+ students trained"];

/* the top-right nav, in order. icon = a file in public/icons/. Resume opens resume (below) in a new tab; Contact opens the pop-up. */
export const RESUME = "/resume.pdf";   // put the file at public/resume.pdf
export const NAV = [
  { key: "island", label: "Island", href: "/", icon: "/icons/island.svg" },
  { key: "work", label: "Work", href: "/work", icon: "/icons/work.svg" },
  { key: "ar", label: "AR", href: "/ar", icon: "/icons/ar.svg" },
  { key: "resume", label: "Resume", href: RESUME, icon: "/icons/resume.svg" },
  { key: "about", label: "About", href: "/about", icon: "/icons/about.svg" },
  { key: "contact", label: "Contact", icon: "/icons/contact.svg" }
];

/* the Contact pop-up */
export const CONTACT = {
  title: "Say hello",
  links: [
    { label: "Email", value: "[YOUR EMAIL]", href: "mailto:YOUR_EMAIL" },
    { label: "LinkedIn", value: "[linkedin.com/in/YOUR-PROFILE]", href: "https://www.linkedin.com/in/YOUR-PROFILE" },
    { label: "Medium", value: "[medium.com/@YOU]", href: "https://medium.com/@YOU" }
  ]
};

/* /ar, until the AR page is designed */
export const AR = { title: "AR", heading: "Coming soon", body: "I'm putting together my AR work: Snapchat Lenses, face effects and games. Check back soon." };

/* any address that isn't a page */
export const NOT_FOUND = { title: "Not found", heading: "This page doesn't exist", body: "The link may be old or mistyped." };

/* browser tab titles: "<page> — <name>" */
export const SITE_NAME = "Purvasha Choudhari";
