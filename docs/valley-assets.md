# Valley scene asset

- Model: **Valley Of The End**, supplied by the user as `C:/Users/funhousepc/Downloads/valley_of_the_end.glb`.
- Creator in the embedded metadata: **jmartinez20592 / JMARTZ504**.
- Source: [Sketchfab model](https://sketchfab.com/3d-models/valley-of-the-end-cba6fe75daf641a3810ec8b95544327c).
- License in the embedded metadata: **CC-BY-4.0**. Visible credit appears below the hero; the public attribution is in `public/models/valley/ATTRIBUTION.md`.
- Original size: 9,205,084 bytes. Deployed size: 3,217,248 bytes.
- Deployed SHA-256: `9a90db55460fcde6b94d9b5cd8f6d737cdcedf2426ca546948d15172092069f2`.
- Optimization: glTF Transform 4.5.1; texture resize to maximum 1024×1024, followed by WebP quality 88. Geometry remains intact. The original download is unchanged.
- Contents: 16 meshes, 26,815 triangles, eight embedded color textures, no animation clips.
- Animation targets: material `Material.010` is the river; `Material.016` is the waterfall. The waterfall has split UV patches, so flow is derived from world-space coordinates instead of a continuous UV assumption.
- Material ownership: cloned scene instances own replacement materials; cached source geometry and textures remain shared. Day/dusk changes recolor the replacements without mutating the loader cache.
- Loading and reduced-motion artwork use desktop and portrait WebP stills rendered from the same adapted model.

The former procedural guardians and unused Kenney rock model were removed when this model replaced them. Earlier asset research included [Three.js Assets](https://threejsassets.com/) and Poly Pizza; those assets are not dependencies of the current valley.
