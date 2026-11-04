/* Section content for the dialogs — edit freely */
const card = (c) => `<article class="card"><div class="thumb" style="background:${c.color}">${c.img ? `<img src="${c.img}" alt="" style="width:100%;height:100%;object-fit:cover">` : "[COVER IMAGE]"}</div><div class="body"><span class="yr">${c.yr}</span><strong>${c.title}</strong><span>${c.txt}</span></div></article>`;
export const SECTIONS = {
  work: { kick: "KM 2", title: "Work", html: `<div class="cards">${[
    { title: "ColorSource PAR display", yr: "ETC · 2026", txt: "Sole designer on a stage-light fixture's onboard display. 7 segments, 3 buttons, 2-week sprint.", color: "#FFD3C4" },
    { title: "Dezy IT", yr: "Product design · 2024–25", txt: "[ONE-LINE SUMMARY OF YOUR WORK]", color: "#D7DCFF" },
    { title: "Raas Mandal", yr: "Creative coding · 2026", txt: "A festival web experience with animated circles that move to the beat.", color: "#FFD9E4" },
    { title: "Leaf Pile", yr: "Phone-first web · 2026", txt: "A playful fall piece made for UMich students.", color: "#FFE3C2" },
    { title: "XR Developers Group", yr: "Design lead · 2023–25", txt: "Ran hackathons and design challenges for a non-profit XR community.", color: "#C9F0E2" }
  ].map(card).join("")}</div>` },
  lenses: { kick: "KM 4", title: "AR Work", html: `<p>I've been designing Snapchat Lenses since 2021, from face effects to games.</p><div class="cards">${[
    { title: "Snap Opinion Leader", yr: "Winner", txt: "Selected among 100+ campus leaders.", color: "#FFEFA8" },
    { title: "Hackathons", yr: "Snap · Wix · YouTube", txt: "Runner-up in the Snapchat Asset and Women's Day hackathons and the Wix Design Challenge.", color: "#FFD9E4" },
    { title: "Meta School of AR 2.0", yr: "Invite-only", txt: "Completed the program.", color: "#D3E3FF" },
    { title: "[YOUR BEST LENS]", yr: "Lens Studio", txt: "[Link or Snapcode]", color: "#C9F0E2" }
  ].map(card).join("")}</div>` },
  resume: { kick: "KM 6", title: "Resume", html: `<ul class="timeline">
    <li><span class="when">2026</span><span><strong>Product Designer</strong>, Electronic Theatre Controls</span></li>
    <li><span class="when">2026</span><span><strong>Marketing &amp; Creative</strong>, UMich Ginsberg Center</span></li>
    <li><span class="when">2024–25</span><span><strong>Product Designer</strong>, Dezy IT</span></li>
    <li><span class="when">2023–25</span><span><strong>Design Lead</strong>, XR Developers Group</span></li>
    <li><span class="when">2021–24</span><span><strong>AR Designer &amp; Opinion Leader</strong>, Snap</span></li>
  </ul>
  <p style="margin-top:16px">Also: 3 Indian design patent applications and an IAAR book chapter (2024).</p>
  <a class="btn" href="#" target="_blank" rel="noopener">Download resume</a>` },
  about: { kick: "KM 8", title: "About", html: `<p>I'm Purvasha, a product and AR/XR designer who also codes the things I design.</p>
  <p>I care about rhythm, pacing and how interfaces feel when they move, whether that's a three-button hardware display, a Snapchat Lens or a prototype in the browser.</p>
  <p>I'm a grad student at the University of Michigan School of Information. I've hosted Friends of Figma Mumbai and run hackathons with XR Developers Group. Outside of design, I'm training for my first 10K.</p>` },
  contact: { kick: "Finish line", title: "Contact", html: `<p>Open to full-time roles in product design, design engineering, AR/XR and product.</p>
  <a class="btn" href="mailto:YOUR_EMAIL">[YOUR EMAIL]</a><a class="btn alt" href="#" target="_blank" rel="noopener">LinkedIn</a><a class="btn alt" href="#" target="_blank" rel="noopener">Resume</a>` }
};
