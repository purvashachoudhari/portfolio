/* About page (/about) — edit freely.
   Photos: image: null shows the light-blue placeholder with its label; set a path to use a picture (put files in public/about/).
   Quote cards: color is "green", "purple", "blue" or "peach"; stat is the big number (leave it out for none);
   text can span several lines with \n. height is the card's height in px on desktop (matches the Figma). */
export const ABOUT = {
  title: "About",
  intro: {
    heading: "Sneak peek into my life",
    body: [
      "I'm a product designer pursuing a Master's in Information Science at the University of Michigan. I've worked across physical products, digital products and AR experiences, and I believe good design is always built on one core feature: user experience — where empathy for users meets business goals.",
      "I'm passionate about building communities. I run the XR Developers community in Mumbai and have collaborated with Figma, Google, Snapchat and Flutter. Community work is how I keep learning, share skills and grow with others."
    ],
    portrait: { image: null, label: "Portrait photo", alt: "" }
  },
  /* four columns, top to bottom */
  interests: [
    [
      { quote: { color: "green", stat: "4x", text: "happier when I am hiking or wandering amidst nature" }, height: 380 },
      { photo: { image: null, label: "Photo", alt: "" }, height: 330 }
    ],
    [
      { photo: { image: null, label: "Photo", alt: "" }, height: 330 },
      { quote: { color: "purple", text: "Forever learner\nFitness enthusiast\nAmateur chef" }, height: 380 }
    ],
    [
      { quote: { color: "blue", text: "I love creating personalized gifts for friends and family" }, height: 380 },
      { photo: { image: null, label: "Photo", alt: "" }, height: 330 }
    ],
    [
      { photo: { image: null, label: "Photo", alt: "" }, height: 310 },
      { quote: { color: "peach", stat: "6x", text: "more productive when my breaks involve music and movement" }, height: 400 }
    ]
  ],
  events: {
    heading: "Catch me yapping at the events :)",
    stats: [
      { color: "purple", stat: "60+", text: "students trained" },
      { color: "green", stat: "15", text: "events hosted" },
      { color: "blue", stat: "4", text: "workshops conducted" }
    ],
    photos: Array.from({ length: 9 }, () => ({ image: null, label: "Photo", alt: "" }))
  }
};

/* the Achievements slide's bento (carousel slide 2): edit freely. Two winners (stacked wide tiles on the left), four
   runner-ups (a 2×2 block on the right) and two honorable mentions (wide tiles along the bottom) fill the grid exactly;
   other counts still render, but the tiles won't line up as neatly */
export const ACHIEVEMENTS = {
  winner: ["Snapchat Opinion Leader Program", "Converge 2026, UMich Designathon"],
  runnerUp: ["Snapchat Software Asset Hackathon", "Snapchat Women's Day Hackathon", "Wix Ecommerce Design Challenge", "YouTube Halloween AR Hackathon"],
  mention: ["Snapchat Music AR Hackathon", "YouTube AR Sports Hackathon"]
};

/* the iPad carousel, the whole About page (src/ui/carousel.js). In this order, starting on the first.
   type "image": src = the picture (shown with object-fit: cover); alt = what it shows. Stays 5 s.
   type "wall": a video wall, videos side by side in the iPad (one column each; 4 videos become a 2×2 grid on phones,
     3 stay in 3 columns), all muted and looping, each on its own timing,
     playing together while it's the current slide. videos = [{ src: H.264 MP4, poster: a still from it }];
     poster = the still for the side cards; label = what it shows (read out instead of alt). Stays 12 s.
   type "bento": the Achievements grid (ACHIEVEMENTS above), drawn live in the screen and, static, on its side cards;
     static, no entrance animation. Stays 8 s.
   type "plates": the food rows (Figma 3122:12404): rows = three { photos, dir "left" | "right", dur s per loop }, each
     filling a third of the screen and scrolling while the slide is in the iPad; label = what they show. Static on its
     side cards and with reduced motion. Stays 6 s.
   type "placeholder": the light-blue dashed box with label in it. Stays 4 s. Swap one for an "image" when it's ready.
   Files live in public/assets/about-me/ (the full-size originals in media-src/about-me/).
   Phones (≤ 768 px) show the slides in an iPhone, and use these per slide (each one optional; leave one out and the
   phone uses the desktop media). Only one set is ever downloaded: the phone's on phones, the desktop's elsewhere.
     phoneMedia: replaces fields of the slide on phones, e.g. { src } for an image, { poster } for a wall's side card.
     phoneLayout: "portrait" for the bento and the plates (Figma 3119:12384: winners full width, runner-ups 2 × 2,
       mentions full width); for a wall, its grid as CSS grid-template-areas, naming video n "vn" (e.g. '"v1 v3" "v2 v2"':
       1 and 3 on top, 2 across the bottom).
   tag and phone: the full-bleed phone version (src/ui/aboutStrip.js), not shown at the moment.
   tag: the category chip on phones (one or two words).
   Full-bleed phones (≤ 768 px, Figma "About — Full-bleed video + thin strip (phone 393)", 3382:14505) show one slide at a time,
   filling the media area exactly (between the black header and the strip: tag + title, note, dots). phone.layout picks
   how (src/ui/aboutStrip.js):
     "single":   one picture ({ image }, or the desktop src) for 5 s, or one clip ({ video, poster }) played once, muted
                 until the visitor unmutes; the next slide follows when it ends.
     "awards":   the hackathon cards (ACHIEVEMENTS): winners full width, runner-ups 2 × 2, mentions full width. 8 s.
     "grid-2x2": the slide's videos (the first 4) in a 2 × 2 grid, edge to edge, touching (no gaps).
     "grid-2-1": the slide's videos (the first 3): two side by side on top, one full width below.
                 Grid clips play together, muted and looping, while the slide is on screen; the sound button unmutes the
                 first (top-left) clip only. The slide stays as long as its longest clip, or 8 s if they're all shorter.
     "plates":   the food rows in their phone layout. 6 s.
     focus (single only): the CSS object-position of the crop, e.g. "50% 30%" (default centred).
   Only one set is ever downloaded: the phone's on phones, the desktop's elsewhere. */
const AM = "/assets/about-me", BM = `${AM}/body-movement`, FD = `${AM}/food`;
/* Keep titles under ~30 characters so they stay on one line; notes may wrap to a second line. */
export const CAROUSEL = [
  { type: "image", src: `${AM}/me-landscape.jpg`, title: "Hi, I'm Purvasha", note: "Product designer and MS HCI student at the University of Michigan.", alt: "Purvasha",
    phoneMedia: { src: `${AM}/image-1-phone.jpg` },
    tag: "Intro", phone: { layout: "single", image: `${AM}/image-1-phone.jpg` } },
  { type: "bento", items: ACHIEVEMENTS, title: "8 hackathons, and counting", note: "A few laps I'm proud of.",
    phoneLayout: "portrait",
    tag: "Hackathons", phone: { layout: "awards" } },
  { type: "wall", poster: `${AM}/video-wall.jpg`, title: "Catch me yapping at events", note: "15+ events hosted, 60+ students trained.",
    label: "Four clips from my week: running, nature, community and making things by hand",
    videos: [1, 2, 3, 4].map((n) => ({ src: `${AM}/video-${n}.mp4`, poster: `${AM}/video-${n}.jpg` })),
    phoneLayout: '"v1 v2" "v3 v4"', phoneMedia: { poster: `${AM}/video-wall-phone.jpg` },
    tag: "Community", phone: { layout: "grid-2x2" } },
  { type: "wall", poster: `${BM}/poster.jpg`, title: "Happiest when I'm moving", note: "Running, cycling, dancing. 10× happier outside.",
    label: "Three clips of me moving: running, dancing on stage and cycling",
    videos: [1, 2, 3].map((n) => ({ src: `${BM}/video-${n}.mp4`, poster: `${BM}/video-${n}.jpg` })),   // video-1.mp4 is already cut to start at 0:02
    phoneLayout: '"v1 v3" "v2 v2"', phoneMedia: { poster: `${BM}/poster-phone.jpg` },
    tag: "Movement", phone: { layout: "grid-2-1" } },
  { type: "plates", title: "I live for food", note: "I love to plate my food aesthetically. That's UX too.", label: "Dishes I plated",
    /* three scrolling rows (Figma 3122:12404), each a different order of the 11 photos (600×600 crops; originals in
       media-src/about-me/food/). Row 1 and 3 run right to left, row 2 left to right; dur = seconds per loop */
    rows: [
      { photos: [1, 2, 3, 4, 5, 6], dir: "left", dur: 45 },
      { photos: [7, 8, 9, 10, 11, 1], dir: "right", dur: 52 },
      { photos: [3, 4, 5, 6, 7, 8], dir: "left", dur: 48 }
    ].map((r) => ({ ...r, photos: r.photos.map((n) => `${FD}/food-${String(n).padStart(2, "0")}.jpg`) })),
    phoneLayout: "portrait",
    tag: "Food", phone: { layout: "plates" } }
];
