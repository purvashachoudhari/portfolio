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
