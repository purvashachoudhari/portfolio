import { CAROUSEL } from "../../content/about.js";
import { carouselHTML, mountCarousel } from "../carousel.js";

/* /about: the device carousel (carousel.js) with its caption and dots, centred below the header: an iPad on laptops and
   tablets, an iPhone on phones (it switches itself at 768 px). The full-bleed phone version (aboutStrip.js) is kept
   but not used: to bring it back, mount stripHTML / mountStrip on phones here (git: 345f580).
   The rest of ABOUT in content/about.js (intro, interests, events) is kept but not shown. */
export default () => ({
  title: "About",
  bg: "#FFFFFF",
  html: carouselHTML(CAROUSEL),
  mount: (page) => mountCarousel(page.querySelector(".cc"), CAROUSEL)
});
