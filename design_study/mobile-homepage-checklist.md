# Mobile homepage checklist (branch `mobile-redesign`)

Every change to the mobile homepage is checked against this list **before** it is shown to Victor. Screenshot at 390x844 and 375x667, look at it as a designer, tick each line. Nothing ships on "it renders."

## A. What Victor asked for (the ledger)
- [ ] A1 Mobile is conversion-first and looks premium, like the agencies that win leads (consulting-firm clarity, not playful).
- [ ] A2 Fonts unchanged: Inter, original weights and tracking. No new typefaces.
- [ ] A3 Hero centered, never reads like an inner page.
- [ ] A4 Header: same surface as the hero at the top, solid ink inside the hero, white after. Never see-through over content.
- [ ] A5 Phones (hero and Our Work) look like real hardware.
- [ ] A6 Hero buttons have a deliberate layout and meaningful motion (not garnish).
- [ ] A7 No SMS/text options anywhere (inbound only, no A2P for outbound).
- [ ] A8 Best client sites lead: Apex Films and Green & Clean first on mobile. Pressure washing never featured on the homepage.
- [ ] A9 Tech logo strip above the stats: uniform, beautiful, flows with the site, not AI pills. Based on real references.
- [ ] A10 Mobile menu: readable, no texture behind text, not generic AI, based on real references.
- [ ] A11 Desktop untouched unless Victor asks.
- [ ] A12 Preview link updated and checked over the public URL after every change.

## B. Brand (Boostify Brain: boostify-brand-design)
- [ ] B1 White, ink #111, loud orange #E8590C, cool grays. No beige or cream surfaces.
- [ ] B2 Orange marks what matters; it does not coat surfaces.
- [ ] B3 Radius 8px buttons, cards 8 to 12px max.
- [ ] B4 Hairline rules over boxes. No colored edge stripes on cards.

## C. Anti-AI-slop (Boostify Brain: anti-ai-slop-design)
- [ ] C1 No pills or chips as decoration; full pills only for real buttons/tags.
- [ ] C2 No glows, glow pulses, or pulsing status dots.
- [ ] C3 No glass or backdrop blur over content.
- [ ] C4 No uppercase badge chip above the H1.
- [ ] C5 Nothing under 12px. Body 16px, line-height 1.5 to 1.7.
- [ ] C6 No identical icon-card grids; no icon container bigger than its message.
- [ ] C7 Moving things can be paused and respect reduced motion; transform/opacity only; CSS not JS for always-on motion.
- [ ] C8 Headings have no stranded last word (text-wrap: balance).
- [ ] C9 No 1px border plus wide soft shadow on the same element; pick one.
- [ ] C10 Adjacent sections alternate surfaces so no dead void.
- [ ] C11 Count tells per screen; 4+ means redo.
- [ ] C12 Text readable over every background (contrast AA), nothing behind body copy.

## D. Copy and content rules (memory)
- [ ] D1 No em dash characters in copy.
- [ ] D2 No client counts or "X projects" lines.
- [ ] D3 No links out to client sites.
- [ ] D4 Mockup graphics on city/service pages are art; never remove them.

## E. Conversion
- [ ] E1 First screen: headline, proof, primary CTA, call option, all visible at 390x844.
- [ ] E2 A call path is one tap away on every screen (header Call, sticky bar).
- [ ] E3 Proof (reviews, real work) before price.
- [ ] E4 The quote form works end to end on the real domain (reCAPTCHA is domain-locked; the tunnel cannot prove it).
- [ ] E5 Sticky bar never covers a form or the footer.

## F. Technical
- [ ] F1 No horizontal scroll at 320, 375, 390.
- [ ] F2 Typecheck passes; build passes; prerendered HTML contains the change.
- [ ] F3 Replaced images get a new ?v= hash (assets are cached for a year).

## Audit 2026-11-16 (390x844, every section)
Open items, worst first. Tick when fixed AND re-screenshotted.
- [x] 1 Our Work: BLC leads, Apex Films and Green & Clean are buried, Triple C still rotates in. Heading block is left-aligned against a big empty dark stage; reads weak. (A8) -> FIXED (order): Apex, then Green & Clean lead on phones; Triple C skipped. Stage layout still to improve.
- [x] 2 Tech logo strip: small gray marks, label wraps to two lines, does not flow with the page. Waiting on research references. (A9) -> FIXED: rebuilt after Hook/BlueSmith: large white marks on a full-width ink band continuing the hero, one-line label, pausable.
- [x] 3 Mobile menu: readable now, still generic. Waiting on research references. (A10) -> FIXED: rebuilt after Clicks Geek/Hook: plain list, hairlines, Services opens in place, CTAs under the list; no icons, cards or descriptions.
- [x] 4 The 5.0 rating appears five times (hero, white stats bar, testimonials badge, orange "By the Numbers", menu). The white stats bar repeats the hero's "Fresno since 2014". Cut the repeats. (C11) -> FIXED: white stats grid hidden on phones; one proof band left.
- [x] 5 Testimonials: "Locals" sits in a skewed peach box (childish), the Google badge is a pill with border plus soft shadow, three tall cards stack into ~2,000px of scrolling. Make it a swipe row, drop the box and pill. (C1, C9) -> FIXED: plain orange word, plain rating link, swipe row of flat cards.
- [x] 6 "By the Numbers" orange band: dot texture and grid lines, all four numbers already shown above. Remove on phones. (C11) -> FIXED: dot texture off on phones (band kept as the one stat band).
- [x] 7 Blog: "FROM THE BLOG" is a pill with a pulsing dot. (C1, C2) -> FIXED: plain label, no pulsing dot on phones.
- [x] 8 Footer: the logo sits on a white rectangle on the dark footer. Use the white lockup. (B1) -> FIXED: white lockup, no white box on phones.
- [x] 9 Voids: Testimonials keeps 128px padding on phones, and a dead gap follows the services rail. (C10) -> FIXED: reviews padding 64px on phones.
- [ ] 10 Page is ~25,800px on a phone. Every cut above shortens it; FAQ already collapsed.
