/* /playground — the gallery (src/ui/views/playground.js). Edit freely.
   Each item: title; category (one of the CATEGORIES keys); ratio = the tile's width:height ("3:4", "9:16", …);
   media (optional) = { type: "image" | "video", src, poster (videos, optional), alt (images) }, files in public/;
   href (optional) = where a click goes. Without media the tile shows the light-blue "Image / video" placeholder. */
export const PLAYGROUND_PAGE = { title: "Playground" };

/* the filter buttons, in order after "All": key → button label, and the short tag shown on the tiles */
export const CATEGORIES = {
  ar: { label: "Augmented Reality", tag: "AR" },
  diary: { label: "Build Diary", tag: "Build Diary" },
  designs: { label: "Designs", tag: "Designs" }
};

/* the 12 sample tiles from the Figma, in reading order */
export const PLAYGROUND = [
  { title: "Winner Takes All", category: "ar", ratio: "3:4" },
  { title: "Raas Mandal", category: "diary", ratio: "9:16" },
  { title: "Poster series", category: "designs", ratio: "4:5" },
  { title: "Halloween lens", category: "ar", ratio: "2:3" },
  { title: "Leaf Pile", category: "diary", ratio: "3:2" },
  { title: "App concept", category: "designs", ratio: "9:16" },
  { title: "FarmVille XR", category: "ar", ratio: "4:3" },
  { title: "Diwali · Build Diary 03", category: "diary", ratio: "3:4" },
  { title: "Brand identity", category: "designs", ratio: "3:2" },
  { title: "Web Lens game", category: "ar", ratio: "9:16" },
  { title: "Grateful letters", category: "diary", ratio: "4:5" },
  { title: "Arc 90 tracker", category: "designs", ratio: "2:3" }
];
