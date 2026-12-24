# Asset and source credits

- **Four personal photographs**, supplied by the user on 24 December 2026, copied unchanged into `public/photos/photo-1.jpg` through `photo-4.jpg` in attachment order. Displayed in the two photo spreads of the card and prepared in small frames on the main tree as soon as the card opens. The scene creates 192 × 288 preview textures from the supplied images; the full-size viewer uses the original local files.

- **Christmas village instrumental**, generated specifically for this project with the Sound plugin on 24 December 2026. Original 60-second instrumental requested with soft piano, celesta, glockenspiel, strings and light sleigh bells; no named song or artist reference. `public/audio/christmas-village.mp3` is encoded from the generated WAV with brief edge fades to soften repeats. Original WAV and matching continuation are retained locally outside the website distribution.

- **Kenney — Holiday Kit**, CC0-1.0. Creator: https://kenney.nl/assets/holiday-kit. Selected GLB models and `Textures/colormap.png` obtained from https://github.com/shorepine/kenney. The source snapshot and individual hashes are recorded in `../references/sources.json`. Model geometry is reused as provided; the site adds lighting and animated lid transforms. `public/images/kenney-scene.png` is the creator's full-pack preview used only for the WebGL fallback.
- The bright outdoor revision adds Kenney's authored log cabin modules, snowy pines, bench, wreath and sled from the same CC0 pack and pinned mirror commit. Per-file URLs and hashes are in `public/models/OUTDOOR-ASSETS.json`. The cabin is assembled from the original modular models; recognizable objects are not redrawn as HTML or SVG.
- The village composition follows the Kenney sample image supplied by the user. It reuses the original modular assets for two cabins, green/snow roofs, rocks, snow patches, street lamps, locomotive, wagons and four quarter-turn track segments. Additional model URLs and checksums are recorded in the same `OUTDOOR-ASSETS.json` manifest. The sample image itself is not used as a rendered scene background.
- **ScratchCard / Masth0**, MIT. https://github.com/Masth0/ScratchCard. Included browser runtime: `public/vendor/scratchcard.min.js`; license: `public/vendor/LICENSE-scratchcard`. Integration adapts input coordinates, bounds pixel sampling, and preserves the erased surface through resize.
- **StPageFlip / Nodlik**, MIT, version 2.0.7. https://github.com/Nodlik/StPageFlip. Included runtime: `public/vendor/page-flip.browser.js`; license: `public/vendor/LICENSE-pageflip`.
- **Three.js**, MIT, version 0.160.0. https://github.com/mrdoob/three.js. GLTFLoader and RoomEnvironment are from Three.js examples. Original winter scene reference: https://nerddis.co/nd-xmas-001. Photo/Christmas scene reference: https://github.com/gracetyy/christmas-tree. This application does not bundle those reference apps, their music, or third-party tree textures.
- **Lucide**, ISC. https://lucide.dev. Existing interface icons, not custom-drawn scene assets.
- **GSAP**, standard license in its npm distribution. https://gsap.com/standard-license/.
- **Be Vietnam Pro** and **Cormorant Garamond**, SIL Open Font License. Bundled locally through Fontsource. https://fontsource.org/fonts/be-vietnam-pro and https://fontsource.org/fonts/cormorant-garamond.

## Generated frost bitmap

The current opening layer is `public/images/snow-lowpoly.png`, generated with the built-in ImageGen tool on 24 December 2026. It uses broad low-poly snow facets and pale blue-gray shadows to match the Kenney village models. The exact prompt is saved in `public/images/snow-lowpoly.prompt.txt`. The photographic powder-snow draft was discarded and is not used by the website.

`public/images/frost.png` is the earlier ImageGen frost texture, retained as an unused previous version.

Final prompt:

> Use case: photorealistic-natural. Asset type: full-screen frost texture for a Christmas website's interactive wipe-to-reveal canvas. Generate a landscape 1536x1024 macro photograph of a flat sheet of window glass COMPLETELY covered in dense milky white snow frost and feathered ice crystals. Extremely delicate fern-like crystalline formations, soft powdery frost, tactile subtle grain, faint cold blue and silver undertones, softly lit even exposure. Near-white center with very subtle crystals so dark navy headline can be legibly placed over it by code, more intricate feathered frost at edges. Flat front view, no perspective or depth, evenly filled frame. This is only the opaque frost layer, NOT a complete scene: NO window frame, no trees, no landscape, no ornaments, no people, no text, no lettering, no interface, no illustration, no dark patches or transparency. Polished delicate winter editorial photography.
