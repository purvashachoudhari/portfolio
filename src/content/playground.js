/* /playground — the gallery (src/ui/views/playground.js). Edit freely.
   CATEGORIES: the filter pills, in order after "All": key → pill label, the short tag under each card's title, and the
   slug used in the address (/playground#build-diary). A category with no items gets no pill, so it appears once it has one.
   PLAYGROUND: one entry per card, in reading order:
     category     one of the CATEGORIES keys
     title        the card's title (under the media)
     description  one line under the title ("" for none)
     media        the file in public/ (.mp4 / .webm plays as a muted looping video; anything else shows as an image)
     poster       a video's still, same shape as the video, shown until it plays ("" for images)
     images       (instead of media) a list of image files that play one after the other inside the card: each shows for 1.5s,
                  then crossfades to the next (0.4s), looping, only while on screen; the first one alone with reduced motion.
                  All of them must share one shape (width/height below)
     width/height the file's real pixel size: the card takes exactly this shape, and its space is held before it loads
   Sources live in media-src/playground/ (not committed); the web copies are in public/assets/playground/<section>/. */
export const PLAYGROUND_PAGE = { title: "Playground" };

export const CATEGORIES = {
  ar: { label: "Augmented Reality", tag: "AR", slug: "augmented-reality" },
  diary: { label: "Build Diary", tag: "Build Diary", slug: "build-diary" },
  designs: { label: "Designs", tag: "Design", slug: "designs" }
};

const AR = "/assets/playground/augmented-reality", DIARY = "/assets/playground/build-diary", DESIGNS = "/assets/playground/designs";

export const PLAYGROUND = [
  { category: "ar", title: "Asset shipped", description: "", media: `${AR}/asset-shipped.mp4`, poster: `${AR}/asset-shipped.jpg`, width: 1080, height: 702 },
  { category: "ar", title: "Figma event", description: "", media: `${AR}/figma-event.mp4`, poster: `${AR}/figma-event.jpg`, width: 608, height: 1080 },
  { category: "designs", title: "Google Dev Fest", description: "", media: `${DESIGNS}/google-dev-fest.mp4`, poster: `${DESIGNS}/google-dev-fest.jpg`, width: 608, height: 1080 },
  { category: "ar", title: "Halloween game", description: "", media: `${AR}/halloween-game.mp4`, poster: `${AR}/halloween-game.jpg`, width: 608, height: 1080 },
  { category: "ar", title: "Music AR", description: "", media: `${AR}/music-ar.mp4`, poster: `${AR}/music-ar.jpg`, width: 608, height: 1080 },
  { category: "ar", title: "Shaam shaandar", description: "", media: `${AR}/shaam-shaandar.mp4`, poster: `${AR}/shaam-shaandar.jpg`, width: 608, height: 1080 },
  { category: "ar", title: "Penalty shootout", description: "", media: `${AR}/penalty-shootout.mp4`, poster: `${AR}/penalty-shootout.jpg`, width: 608, height: 1080 },
  { category: "diary", title: "Rass mandal", description: "", media: `${DIARY}/rass-mandal.mp4`, poster: `${DIARY}/rass-mandal.jpg`, width: 1080, height: 616 },
  { category: "designs", title: "Stericleanze", description: "", images: [7, 1, 2, 3, 4, 5, 6].map((n) => `${DESIGNS}/stericleanze/0${n}.webp`), width: 450, height: 496 },
  { category: "designs", title: "UMich Parking", description: "", media: `${DESIGNS}/umich-parking.webp`, poster: "", width: 1920, height: 1080 }
];
