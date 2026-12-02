import { CAROUSEL } from "../../content/about.js";
import { carouselHTML, mountCarousel } from "../carousel.js";
import { stripHTML, mountStrip } from "../aboutStrip.js";

/* /about: the carousel, centred below the header: on laptops and tablets the iPad carousel (carousel.js), on phones the
   full-bleed media + strip (aboutStrip.js). Crossing 768 px swaps one for the other.
   The rest of ABOUT in content/about.js (intro, interests, events) is kept but not shown. */
const PHONE = matchMedia("(max-width: 768px)");
export default () => ({
  title: "About",
  bg: "#FFFFFF",
  html: `<div class="about-cc"></div>`,
  mount: (page) => {
    const box = page.querySelector(".about-cc");
    let off = null;
    const put = () => {
      off?.();
      box.innerHTML = PHONE.matches ? stripHTML(CAROUSEL) : carouselHTML(CAROUSEL);
      off = (PHONE.matches ? mountStrip : mountCarousel)(box.firstElementChild, CAROUSEL);
    };
    put();
    PHONE.addEventListener("change", put);
    return () => { PHONE.removeEventListener("change", put); off?.(); };
  }
});
