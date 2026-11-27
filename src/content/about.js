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

/* the phone-stack carousel, just below the intro (src/ui/carousel.js). In this order, starting on the first.
   type "image": src = the picture; alt = what it shows. type "video": src = an H.264 MP4 (muted, so no audio needed),
   poster = a still from it (shown on the side cards and before it plays); label = what it shows (read out instead of alt).
   Files live in public/assets/about-me/. Images stay 5 s; videos play to their end (10 s at most), then the next slide. */
const AM = "/assets/about-me";
/* Keep titles under ~30 characters and notes under ~70 so they stay on one line. */
export const CAROUSEL = [
  { type: "image", src: `${AM}/image-1.jpg`, title: "Hi, I'm Purvasha", note: "Product designer and community builder, always up for a challenge.", alt: "Hi, I'm Purvasha" },
  { type: "video", src: `${AM}/video-1.mp4`, poster: `${AM}/video-1.jpg`, title: "Training for my 10K", note: "A little further every week, one lap at a time.", label: "Training for my 10K" },
  { type: "video", src: `${AM}/video-2.mp4`, poster: `${AM}/video-2.jpg`, title: "Out in nature", note: "Hikes and fresh air are where my best ideas show up.", label: "Out in nature" },
  { type: "video", src: `${AM}/video-3.mp4`, poster: `${AM}/video-3.jpg`, title: "Building with community", note: "Workshops, hackathons, and lots of people to learn from.", label: "Building with community" },
  { type: "video", src: `${AM}/video-4.mp4`, poster: `${AM}/video-4.jpg`, title: "Making things by hand", note: "Gifts, notes and small projects for the people I love.", label: "Making things by hand" }
];
