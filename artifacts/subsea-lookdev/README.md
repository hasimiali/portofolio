# Subsea look development — review checkpoint

This is a Blender art-direction study, not a website release. The application is unchanged.

- `AHA-Subsea-Lookdev.blend`: editable source; the original Blender scene is retained alongside the new scene.
- `desktop-refined.png`: revised desktop composition, with negative space reserved for HTML copy.
- `desktop.png0001.png`: initial lighting pass, retained for comparison.
- `mobile.png`: alternate portrait camera.
- `rov-detail.png`: closer view of the original ROV concept.

The underwater station uses sealed instrument housings instead of exposed desktop electronics. The ROV is an illustrative original, not a competition replica. Materials, lighting, and volume are Blender look-development assets; the volume and procedural textures will need a separate web-compatible implementation if this direction is approved.

Review the silhouette, focal hierarchy, lighting, and material contrast before considering animation or integration. Text remains HTML in the eventual website, not baked into the image. The final web model must be optimized and tested separately; these renders are not evidence of real-time performance.

Open `review.html` through a local server for a simple desktop/mobile composition test. This is a separate static review page, not a change to the Next.js application. The current session serves it at http://localhost:3001/review.html.

Regenerate the scene with `scripts/blender-lookdev.py` in Blender. Render alternate cameras with `scripts/blender-render-variants.py` against the saved blend file.
