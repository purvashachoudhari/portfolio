/* Station names, colours and the line shown under the bib — edit freely.
   style: "gantry" = the pole banner across the path; "standee" = a tall race standee on the runner's left with a screen
          that cycles the Work project covers (src/content/work.js) */
export const STATIONS = [
  { key: "work",    km: 2, label: "Work",    color: "#FF6B57", line: "Product designer who prototypes in code.", style: "standee" },
  { key: "lenses",  km: 4, label: "AR Work", color: "#F5B83D", line: "Designing Snapchat Lenses since 2021. Meta School of AR alum.", style: "gantry" },
  { key: "resume",  km: 6, label: "Resume",  color: "#3FB59A", line: "Previously at Electronic Theatre Controls, Dezy IT and XR Developers Group.", style: "gantry" },
  { key: "about",   km: 8, label: "About",   color: "#7C8CF8", line: "Grad student at the University of Michigan School of Information.", style: "gantry" },
  { key: "contact", km: 10, label: "Contact", color: "#1C2230", line: "Open to full-time roles in product design, design engineering and AR/XR.", style: "gantry" }
];
export const START_LINE = "Product designer, AR/XR designer and design engineer. Currently training for my first 10K.";
