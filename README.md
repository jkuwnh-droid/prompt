# 山西大学快剪宣传片（38.83s · 1080p Canvas 逐帧工程）

基于 HTML5 Canvas 确定性逐帧动画引擎制作的**山西大学（Shanxi University）** 38.83 秒综合快剪宣传片，包含可直接播放的 1080p 成片、完整可编辑源码、跨校复刻提示词、17 段分镜卡点表与全量官方素材出处清单。

| 参数 | 规格 |
| --- | --- |
| 成片时长 | `38.83` 秒（`1165` 帧，帧号 `0–1164`） |
| 分辨率与帧率 | `1920 × 1080`（16:9 横屏），`30 fps`，H.264 High (`yuv420p`) |
| 视觉主色 | 官方标准色 **山大青**（`#008e90` / `#008184`） |
| 渲染方式 | HTML5 Canvas 逻辑坐标 `1280 × 720`，`@napi-rs/canvas` + FFmpeg 离线逐帧导出 |

## 画面预览

| 2026 毕业典礼开场 | 《Science》2025 多光标研究页 |
| :---: | :---: |
| ![开场预览](docs/preview/01_opener.jpg) | ![研究页预览](docs/preview/02_research.jpg) |

| 1902 山西大学堂旧址钟楼线稿 | 晨曦校园与官方反白校名落版 |
| :---: | :---: |
| ![地标线稿预览](docs/preview/03_landmark.jpg) | ![落版预览](docs/preview/04_closing.jpg) |

## 目录结构

```text
.
├── README.md                    # 项目总览与使用说明
├── PROMPTS.md                   # 完整提示词、跨校复刻模板与山西大学创作规格
├── docs/
│   ├── 分镜与卡点.md             # 17 段分镜时间轴与十六闪逐帧校对表
│   ├── 高校快剪宣传片复刻手册.md  # 复刻方法论与逐帧验收清单
│   └── preview/                 # README 展示用关键帧预览图
├── film-v4/                     # 可编辑与可离线重导工程
│   ├── index.html               # 浏览器带声逐帧预览器
│   ├── content.js               # 17 段分镜边界、十六闪起始帧、1902–2026 八张校史卡
│   ├── film.js                  # 全片 Canvas 逐帧绘制与动效核心代码
│   ├── render.cjs               # Node 离线渲染与 FFmpeg 封装脚本
│   ├── package.json             # 依赖配置（@napi-rs/canvas、ffmpeg-static）
│   └── assets/                  # 官方照片、反白透明校徽/校名、音轨及 credits.json
└── output/
    └── 山西大学宣传片.mp4        # 1080p 30fps 带声成品视频（28.74 MB）
```

## 快速开始

### 1. 浏览器带声逐帧预览

进入 `film-v4` 目录，启动任意本地静态服务器并在浏览器访问 `http://localhost:8000/`：

```bash
cd film-v4
npx serve -l 8000
# 或使用 Python：python -m http.server 8000
```

点击“播放”即可按音轨时间驱动画面，拖动进度条可逐帧检查卡点与排版。

### 2. 重新导出 1080p MP4 或关键帧

环境要求：Node.js 20+（工程已内置 `ffmpeg-static`，若本机已安装系统 FFmpeg 会自动优先调用；Windows 下默认使用微软雅黑 / 华文中宋 / Cascadia Mono，Linux/macOS 自动回退至 Noto Sans/Serif CJK SC）。

```bash
cd film-v4
npm install

# 导出完整 1080p 30fps 带声成片（输出至 ../output/山西大学宣传片.mp4）
npm run render

# 导出 105 张关键帧用于逐镜核对（输出至 ../output/关键帧/）
npm run stills

# 导出指定帧区间的带声试剪（例如高潮段第 814–1032 帧）
node render.cjs --clip 814 1032 ../output/试剪_高潮段.mp4
```

## 提示词与分镜文档

- **提示词与跨校复用模板**：见 [PROMPTS.md](PROMPTS.md)
- **完整分镜与卡点表**：见 [docs/分镜与卡点.md](docs/分镜与卡点.md)
- **复刻方法与验收标准**：见 [docs/高校快剪宣传片复刻手册.md](docs/高校快剪宣传片复刻手册.md)
- **素材与事实出处**：见 [film-v4/assets/credits.json](film-v4/assets/credits.json)

## 版权与素材说明

- 本项目所用的校园照片、科研成果图、学校标识与新闻事实均来源于山西大学官方网站（`sxu.edu.cn`、`news.sxu.edu.cn`、`ioe.sxu.edu.cn`）及公开权威学术/排名发布，具体直链与说明见 [film-v4/assets/credits.json](film-v4/assets/credits.json)。
- 混音音轨沿用参考母版工程的 `assets/music.m4a`。
- 第三方照片、视觉标识及背景音轨版权归原权利人所有；本仓库仅用于动画工程技术分享、创意交流与非商业演示，如需公开发行请自行确认相关素材授权范围。
