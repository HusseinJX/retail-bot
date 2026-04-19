# RetailBot Landing Page

## Original Prompt
> make 3d visual on scroll landing page for retail bot that is made of roomba styl cleaner at its base, can do stocking, inventory shelving, etc. and has a human firenly comfy, spft cushiony and inflated cute look, with helpful pos and screen for helping customers, and can work at night to take delivery orders and run your shop 24/7

---

## Checkpoint 1 — Initial Build

Built a fully scroll-driven 3D landing page with Three.js + GSAP ScrollTrigger.

**Files:**
- `index.html` — full landing page with nav, 6 sections (hero, stocking, inventory, customer, night, stats, CTA)
- `robot.js` — Three.js robot built from inflatable geometry: Roomba disc base with glow rim, puffy cream torso, big round head with glowing eyes, soft inflatable arms with finger grippers, POS chest screen, back shelf basket, coral orange antenna with glowing ball, blush cheek patches, curved smile
- `app.js` — scroll-triggered camera moves, robot pose changes per section, mouse parallax, floating particles, night mode fog/color shift, smooth GSAP interpolation

**Scroll journey:**
1. Hero — robot floats in with spring animation
2. Stocking — robot tilts, left arm raises to shelf
3. Inventory — robot spins to show basket, arms scan
4. Customer — robot faces camera, POS screen glows bright
5. Night — background shifts to deep purple, fog, antenna + rim glow intensify
6. Stats/CTA — camera pulls back, robot does full spin

**Stack:** Three.js r128, GSAP 3.12.5 ScrollTrigger, pure CSS with CSS custom properties, no bundler needed.
