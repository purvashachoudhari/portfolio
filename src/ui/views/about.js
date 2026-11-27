import { CAROUSEL } from "../../content/about.js";
import { carouselHTML, mountCarousel } from "../carousel.js";

/* /about: just the phone-stack carousel (carousel.js) with its caption and dots, centred below the header.
   The rest of ABOUT in content/about.js (intro, interests, events) is kept but not shown. */
export default () => ({
  title: "About",
  bg: "#F4F7FB",
  html: carouselHTML(CAROUSEL),
  mount: (page) => mountCarousel(page.querySelector(".cc"), CAROUSEL)
});
