/* /playground — the gallery (src/ui/views/playground.js). Edit freely.
   SECTIONS: the section headings, in page order. A section with no items is hidden, so it appears once it has one.
   PLAYGROUND: one entry per card, shown in this order inside its section:
     section      one of SECTIONS (exactly as written there)
     title        the card's title
     description  one line under the title ("" for none)
     media        the file in public/ (.mp4 / .webm plays as a muted looping video; anything else shows as an image)
     poster       a video's still, shown until it plays ("" for images)
   Sources live in media-src/playground/ (not committed); the web copies are in public/assets/playground/<section>/. */
export const PLAYGROUND_PAGE = { title: "Playground" };

export const SECTIONS = ["Augmented Reality", "Build Diary", "Designs"];

const AR = "/assets/playground/augmented-reality", DIARY = "/assets/playground/build-diary";

export const PLAYGROUND = [
  { section: "Augmented Reality", title: "Asset shipped", description: "", media: `${AR}/asset-shipped.mp4`, poster: `${AR}/asset-shipped.jpg` },
  { section: "Augmented Reality", title: "Figma event", description: "", media: `${AR}/figma-event.mp4`, poster: `${AR}/figma-event.jpg` },
  { section: "Augmented Reality", title: "Google Dev Fest", description: "", media: `${AR}/google-dev-fest.mp4`, poster: `${AR}/google-dev-fest.jpg` },
  { section: "Augmented Reality", title: "Halloween game", description: "", media: `${AR}/halloween-game.mp4`, poster: `${AR}/halloween-game.jpg` },
  { section: "Augmented Reality", title: "Music AR", description: "", media: `${AR}/music-ar.mp4`, poster: `${AR}/music-ar.jpg` },
  { section: "Augmented Reality", title: "Penalty shootout", description: "", media: `${AR}/penalty-shootout.mp4`, poster: `${AR}/penalty-shootout.jpg` },
  { section: "Augmented Reality", title: "Shaam shaandar", description: "", media: `${AR}/shaam-shaandar.mp4`, poster: `${AR}/shaam-shaandar.jpg` },
  { section: "Build Diary", title: "Rass mandal", description: "", media: `${DIARY}/rass-mandal.mp4`, poster: `${DIARY}/rass-mandal.jpg` }
];
