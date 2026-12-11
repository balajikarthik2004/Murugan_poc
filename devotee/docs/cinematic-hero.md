# Murugan homepage hero

The temple homepage uses a Framer Motion sequence that follows scrolling in both directions during the first viewing. The Vel makes one full turn during ascent, settles on the hillside ledge, and lifts behind the center of Murugan's raised fingers. At contact, two gold ripples spread across the ledge and the landscape opens from the same point. The animation follows the scroll position at a capped rate, with a slower pace through the landing and dawn reveal. Fast scrolling stops at the end of the animation range while the scene catches up. Once visitors scroll past the completed scene, scrolling back shows the final frame for the rest of that homepage visit. Direct section links can still jump past the hero.

The title and both actions are live HTML throughout the sequence. A prompt at the bottom asks visitors to scroll down to begin. The animation takes 864 px of scrolling at 1440 × 900 and about 608 px at 390 × 844. Murugan fades in as the Vel moves into his hand, then the peacock flies in and settles. These two phases have a lower speed cap so each stays visible after a fast scroll. The completed scene then holds for another 144 px or 110 px respectively, with a prompt to keep scrolling. The narrower layout places the artwork above the copy and shortens the bird's approach. The approved final artwork serves as the still while animated images decode and on short viewports or with reduced motion. Reduced motion has no added scroll distance and requests only the poster for the hero scene.

## Scroll timeline and browser previews

| Stage | Scroll position | Desktop (1440 × 900) | Phone (390 × 844) |
| --- | --- | --- | --- |
| Predawn | Start | [Opening](hero-preview/opening.webp) | [Opening](hero-preview/mobile-opening.webp) |
| Vel ascent | 18% | [Ascent](hero-preview/ascent.webp) | [Ascent](hero-preview/mobile-ascent.webp) |
| Full rotation complete | 31% | [After the turn](hero-preview/turn.webp) | [After the turn](hero-preview/mobile-turn.webp) |
| Hillside contact and first ripples | 40% | [Landing](hero-preview/landing.webp) | [Landing](hero-preview/mobile-landing.webp) |
| Continuous radial reveal | 49% | [Landscape opening](hero-preview/landscape.webp) | [Landscape opening](hero-preview/mobile-landscape.webp) |
| Vel held by Murugan and peacock in flight | 89% | [Flight](hero-preview/flight.webp) | [Flight](hero-preview/mobile-flight.webp) |
| Final resting composition | 100% | [Final desktop](hero-preview/desktop.webp) | [Final phone](hero-preview/mobile.webp) |

[Reduced-motion still at 320 × 720](hero-preview/reduced.webp)

## Artwork and delivery

The original keyframes are in `murugan_hero_keyframes/`. The illustrated background and distant gopuram are scenic artwork. The route renders its own navbar, translations, title and links using `TempleHero.tsx`, `TempleHero.css`, and `i18n/landing.ts` in the devotee app.

| Asset in `public/assets/temple/hero/cinematic/` | Source and use |
| --- | --- |
| `approved-final.webp` | Optimized copy of the supplied `05_final_art.png`, used for loading and reduced motion. |
| `dawn-plate.webp` | ImageGen clean plate edited from the approved final. The predawn and radial reveal share this URL. |
| `murugan-standing.webp` | ImageGen full-standing transparent cutout based on the approved final with the spear separated from the pose. |
| `vel-landing.webp` | Transparent ImageGen Vel based on `03_landscape_expansion.png`, with a pointed brass blade and uninterrupted gold shaft. |
| `peacock-flight.webp`, `peacock-rest.webp` | Existing optimized peacock poses. |

The six files total about 696 KiB. The poster accounts for about 215 KiB and loads at high priority. The gold ripples and contact glow use CSS. The six large reference keyframes and the UI mockup stay outside the app's public assets. The moving scene uses the reference-derived cutouts and the existing bird poses, so its composition follows the approved final while the still shows the supplied art directly. No additional layer is required for this implementation.

### ImageGen prompts

- **Landscape plate** · Edit the approved illustration. Remove only Murugan, the Vel, the peacock and their shadows. Continue adjacent sky, misty hills and sunlit stone. Preserve the columns, hanging lamp, flowers, distant architecture, sunrise, and panoramic composition. Keep the ledge empty and the artwork free of typography.
- **Murugan** · Extract only the standing traditional youthful Murugan. Preserve the crown, attire, jewelry, garlands, pose and both bare feet. Remove the Vel and reconstruct a closed grip in the same place. Remove scenery, rock, peacock and cast shadow. Keep true alpha in the silhouette and elbow gaps.
- **Vel** · Isolate the golden Vel from the landscape expansion reference. Preserve the elongated pointed leaf, raised gold bevels, curls at the foot of the blade, three pale sacred lines, red dot, and thin gold shaft. Straighten the silhouette and keep the full object on a transparent background free of effects.

## Checks

- `npm run build`, `npm run lint` and `git diff --check`.
- Chromium checks covered both viewport sizes, reversal, reduced motion, the single animated Vel element, Tamil switching, keyboard access to poojas, and the visit link. Blocking the standing Murugan image kept the approved poster and both actions visible.
