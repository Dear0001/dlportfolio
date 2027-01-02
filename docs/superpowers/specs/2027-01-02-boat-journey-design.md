# The boat as the journey: design and plan

Approved 2027-01-02. Not committed: commits need explicit approval.

**Why:** visitors find the boat, step aboard and meet Phea Dalen there, so the 3D
world has a personal meaning.

**Approach:** the figure is sculpted in code (distance fields meshed at start-up)
and lit by the world's own shaders. Rejected: an artist or photo-to-3D GLB (needs an
outside asset and a bigger download) and a photo cutout (flat once the camera turns).

## Decisions
- Likeness: centre-parted black hair over the brows, ears, jaw, brows, eyes, skin
  tone, the mole on the left cheek. From `profile/phea-dalen.webp`; clothing from
  `journey/image-1.jpeg`: black hoodie, grey forearms, no printed text.
- Seated at the bow facing the horizon; breathes, blinks, glances at the visitor.
  A child of the boat, so the two always rock together.
- The canvas stays behind the page. A real `<button>` follows the boat's place on
  screen (44px or larger). Offered on open water only, not in chamber or gallery.
- Camera: about 3s in, three-quarter side view, never a cut. The boat turns broadside
  instead of the camera, so the sunrise stays behind him and the water's mirror and
  the level horizon need no change.
- Exit: button, Esc or scrolling. Scrolling is never locked.
- Copy: "PHEA DALEN" / "Building, learning and exploring beyond the code." /
  "Every journey begins somewhere. Mine continues through learning, engineering and
  creating meaningful digital products."
- Reduced motion or no WebGL: a still picture with the same words.
- No new dependencies, no second canvas, no change to existing chapters.

## Changed after review (2027-01-02)
- The sculpted figure was not liked. He is now the drawing in
  `journey/image-4.jpeg`, cut out to `journey/traveller.webp` (figure, oar and rope)
  and bent by a vertex shader so that he breathes, blinks and works the rope.
  `world/sculpt.ts` is gone; notes above and below about sculpting are history.
- At the last landing the panel lists everything he knows, from `data/skills.ts`
  and `data/education.ts`.

## Stages
All built 2027-01-02.

1. `world/sculpt.ts` (mesher), `world/traveller.ts` (figure), shader.
   **Gate: the likeness is approved from screenshots before stage 2.**
2. Seat in the boat; lamp, reflection, contact shadow, idle; cloth edge on canopy.
3. Camera, button, words, return.
4. Lite figure for phones; still version.
5. Browser checks: desktop, phone size, keyboard, scroll exit, reduced motion,
   lint, typecheck, build.
