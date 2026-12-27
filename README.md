# EarthArt

[English](README.en.md) · 简体中文

基于 Three.js 和 Vite 的交互式 3D 地球展示，使用程序生成的地表、云层、星空以及大气辉光营造艺术化的太空视角。

## 操作

- 鼠标拖动或单指拖动旋转视角，滚轮或双指缩放。
- 操作停止后约 2.4 秒恢复自动旋转。
- 状态面板显示旋转模式和缩放倍率。

## 本地运行

推荐 Node.js 24，支持 WebGL 的现代浏览器。

```bash
npm install
npm run dev
```

构建和预览：

```bash
npm run build
npm run preview
```

## Cloudflare Pages

- Build command: `npm run build`
- Build output directory: `dist`
- Node.js version: `24`

[wrangler.toml](wrangler.toml) 已配置 Pages 输出目录。本项目是纯前端场景，无后端或数据库。

## 源码

- [src/main.js](src/main.js)：Three.js 场景、程序纹理、光照、云层、辉光与轨道交互。
- [index.html](index.html)：场景及状态面板。
- [src/styles.css](src/styles.css)：页面布局。

地表纹理和星野为艺术性展示，不代表实时地图或精确地理数据。GPU 或 WebGL 支持受设备影响。

## 许可

未发现独立 LICENSE；复用前请确认授权，Three.js 和 Vite 遵循自身许可证。
