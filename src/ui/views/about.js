import { CAROUSEL } from "../../content/about.js";
import { carouselHTML, mountCarousel } from "../carousel.js";

/* /about: just the iPad carousel (carousel.js) with its caption and dots, centred below the header.
   The rest of ABOUT in content/about.js (intro, interests, events) is kept but not shown. */
export default () => ({
  title: "About",
  bg: "#FFFFFF",
  html: carouselHTML(CAROUSEL),
  mount: (page) => mountCarousel(page.querySelector(".cc"), CAROUSEL)
});
