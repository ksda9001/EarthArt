# EarthArt

English · [简体中文](README.md)

An interactive 3D Earth made with Three.js and Vite. Procedurally generated terrain, clouds, star field and atmospheric glow create an artistic view from space.

## Controls

- Drag with the mouse or one finger to orbit; use the wheel or pinch to zoom.
- Automatic rotation resumes about 2.4 seconds after interaction stops.
- The status panel displays rotation mode and zoom level.

## Local development

Node.js 24 is recommended, with a modern WebGL-capable browser.

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Cloudflare Pages

- Build command: `npm run build`
- Build output directory: `dist`
- Node.js version: `24`

[wrangler.toml](wrangler.toml) declares the Pages output folder. This is a client-side scene with no backend or database.

## Source

- [src/main.js](src/main.js): Three.js scene, procedural textures, lighting, clouds, glow and orbital interaction.
- [index.html](index.html): scene and status panel.
- [src/styles.css](src/styles.css): page layout.

Terrain and star visuals are artistic, not live mapping or precise geographic data. Rendering depends on device GPU and WebGL support.

## License

No standalone LICENSE was found; confirm permission before reuse. Three.js and Vite retain their own licenses.
