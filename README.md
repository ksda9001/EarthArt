# EarthArt

EarthArt 是一个可部署到 Cloudflare Pages 的 Three.js 交互地球项目。页面打开后会显示一颗带云层、星空和大气辉光的 3D 地球。

## 交互

- 鼠标拖动或单指拖动旋转地球视角
- 鼠标滚轮或双指缩放
- 停止操作后自动恢复轻微自转

## 本地运行

```bash
npm install
npm run dev
```

## 构建

```bash
npm run build
```

Cloudflare Pages 设置：

- Build command: `npm run build`
- Build output directory: `dist`
- Node.js version: `24`
