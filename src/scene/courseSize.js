/* the loop's size, free of three.js so the pages' lap pill (src/ui/lapPill.js) can use it; src/scene/course.js builds the
   course from it. Two straights joined by two semicircles; s = metres along the centreline */
export const STRAIGHT = 40, RC = 18;                // straight length, curve radius of the centreline
export const L = 2 * STRAIGHT + 2 * Math.PI * RC;   // one lap ≈ 193 m (shown as 10 km)
