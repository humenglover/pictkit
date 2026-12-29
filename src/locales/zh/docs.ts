import { SITE_NAME } from '@/constants/site';

export default {
  seo: {
    manual: {
      title: "使用指南 - PictKit 本地图片工具操作说明 | PictKit",
      description:
        "PictKit 详细使用指南，介绍全部 19 款浏览器本地图片处理工具的使用方式、支持格式、大尺寸照片性能建议以及隐私保护机制，帮助你快速上手日常图片处理。",
      keywords: ["PictKit使用指南", "在线图片工具教程", "本地图片处理说明", "帮助文档"],
    },
    privacy: {
      title: "隐私政策 | PictKit",
      description:
        "PictKit 隐私政策与广告数据说明：所有图片均在你的浏览器本地处理，绝不上传服务器；同时完整披露 Cookie、Google AdSense 个性化广告选择权及 GDPR/CCPA 隐私条款。",
      keywords: ["PictKit隐私政策", "本地图片隐私保护", "GDPR", "CCPA", "Google AdSense 隐私"],
    },
    terms: {
      title: "用户服务条款 | PictKit",
      description:
        "PictKit 用户服务条款与免责声明，明确说明纯浏览器本地处理的权利归属、用户原创图片版权保护、合理使用规范以及第三方广告服务说明。",
      keywords: ["PictKit服务条款", "使用协议", "版权声明", "免责条款"],
    },
    about: {
      title: "关于 PictKit - 纯浏览器本地图片处理工具箱 | PictKit",
      description:
        "了解 PictKit 的开发初衷、纯前端本地隐私架构与技术选型。我们坚持无需上传、零服务器存储与克制设计，为创作者、设计师和开发者提供 19 款免费图片工具。",
      keywords: ["关于PictKit", SITE_NAME, "纯前端图片工具", "浏览器本地修图", "隐私优先设计"],
    },
  },
  manual: {
    title: "工具手册",
    lastUpdated: "最后更新时间：2026-12-15",
    sections: [
      {
        title: "1. 简介",
        content:
          "欢迎使用 PictKit（pictkit.com）。PictKit 是一套完全运行在浏览器本地的免费在线图片处理工具集，目前收录 19 款高频实用工具。\n\n所有图片的读取、运算、预览与导出均在你的本地设备内存中完成，不会上传至远程服务器，也不会留存任何图片副本，从架构源头保障个人隐私与素材安全。",
      },
      {
        title: "2. 全部 19 款工具一览",
        content:
          "PictKit 按使用场景划分为四大类别，每个工具均可独立打开、即用即走：\n\n**基础操作（4 款）**\n- [图片压缩](/zh/compress-image)（JPG / PNG / WebP 批量瘦身与指定目标大小压缩）\n- [图片缩放](/zh/resize-image)（精确像素、百分比、限制长边或短边调整尺寸）\n- [裁剪与旋转](/zh/transform-image)（自由裁剪、常用比例锁定、90° 旋转与镜像翻转）\n- [圆角边框](/zh/rounded-border)（圆角半径、圆形头像、自定义边框、外留白与阴影卡片）\n\n**滤镜与调色（4 款）**\n- [图片模糊打码](/zh/blur-image)（高斯模糊、马赛克像素化、移轴、运动与径向模糊）\n- [图片调色](/zh/color-adjust)（亮度、对比度、曝光、高光阴影、饱和度与色温实时调节）\n- [在线取色器](/zh/color-picker)（11×11 像素放大镜吸管、HEX/RGB/HSL/CMYK 与 WCAG 对比度）\n- [调色板生成](/zh/palette-generator)（提取 3–12 个主色调、Tailwind/CSS 色阶与色盲模拟）\n\n**标记与信息（5 款）**\n- [图片标注工具](/zh/annotate-image)（箭头、矩形、圆形、直线、画笔与文字批注，支持图层与撤销重做）\n- [EXIF 信息查看器](/zh/exif-viewer)（读取相机机身、镜头、光圈快门 ISO 与 GPS 坐标）\n- [删除图片元数据](/zh/remove-metadata)（一键批量剥离 EXIF 与 GPS 定位信息）\n- [图片加水印](/zh/watermark)（自定义文字、Logo 与全屏斜向防盗平铺水印）\n- [图片对比工具](/zh/image-compare)（滑块卷帘与双图并排细节差异对比）\n\n**拼接与转换（6 款）**\n- [二维码解析](/zh/qr-decoder)（上传或粘贴截图离线解码，支持多图批量与本地历史记录）\n- [二维码生成](/zh/qr-generator)（文本、网址、Wi-Fi、名片、邮箱、电话实时生成与 PNG/SVG 导出）\n- [照片拼图](/zh/collage-maker)（2–25 张网格模板与竖向/横向长图拼接）\n- [图片切割](/zh/split-image)（九宫格预设、自定义行列与可拖拽分割线）\n- [SVG 编辑器](/zh/svg-converter)（源码分屏预览、路径旋转压缩优化与多倍率 PNG 导出）\n- [Favicon 生成器](/zh/favicon-generator)（正方形裁剪、浏览器标签页预览与全尺寸 ICO/PNG/manifest 打包）",
      },
      {
        title: "3. 使用步骤",
        content:
          "**第一步：选择工具**\n从顶部「工具」菜单、首页工具索引或站内搜索（Ctrl/Cmd + K）进入所需工具。\n\n**第二步：导入图片**\n支持点击上传、直接拖拽图片到工作区，或使用 Ctrl+V 粘贴剪贴板截图；批量工具支持一次选中多张图片。\n\n**第三步：实时调整与导出**\n在桌面端左侧检视栏或移动端底部控制栏调整参数，画布会即时更新预览；满意后点击导出即可将处理结果直接保存到本地。",
      },
      {
        title: "4. 数据安全与隐私",
        content:
          "PictKit 采用纯前端本地计算模式：\n- 你的图片与 EXIF 元数据不会上传到任何服务器\n- 我们无法访问、留存或分析你处理的任何图像\n- 刷新或关闭标签页后，图片数据会自动从浏览器内存中释放（请记得在关闭前保存导出结果）",
      },
      {
        title: "5. 支持格式与性能建议",
        content:
          "- 常见导入格式：JPG / JPEG、PNG、WebP、SVG 等（视具体工具而定）\n- 常见导出格式：JPG、PNG、WebP、SVG、ICO、ZIP 打包\n- 建议单张照片不超过 30–50 MB，批量操作控制在 20–50 张以内\n- 使用最新版 Chrome、Edge、Safari 或 Firefox 可获得更流畅的 Canvas 与 Web Worker 运算表现",
      },
      {
        title: "6. 联系与反馈",
        content:
          "如果你在使用过程中发现问题或有功能建议，欢迎发送邮件联系我们：\n\n联系邮箱：shengqiangwang666@gmail.com",
      },
    ],
  },
  privacy: {
    title: "隐私政策",
    lastUpdated: "最后更新时间：2026-12-15",
    sections: [
      {
        title: "1. 简介",
        content:
          "欢迎访问 PictKit（https://pictkit.com，以下简称“我们”或“本服务”）。\n\n我们坚持“本地优先、隐私至上”的产品架构：**你上传到任意工具中的图片与文件永远不会发送到我们的服务器**，所有图像处理均在你的浏览器本地完成。\n\n为维持网站的免费开放与持续维护，本网站可能接入第三方广告服务（如 Google AdSense）及基础访问统计。本隐私政策详细说明我们对 Cookie、非个人访问数据以及个性化广告的处理方式与你的选择权。",
      },
      {
        title: "2. 适用范围与法规遵循",
        content:
          "本隐私政策适用于全球访问 PictKit（pictkit.com）的所有用户，并遵循适用的数据保护与隐私规范，包括：\n- 欧盟《通用数据保护条例》(GDPR) 及英国 UK GDPR\n- 美国加州《消费者隐私法案》(CCPA) 及《加州隐私权法案》(CPRA)\n- 加拿大《个人信息保护和电子文档法案》(PIPEDA)\n- Google AdSense 发布商政策与广告隐私披露要求",
      },
      {
        title: "3. 图像与文件零上传承诺",
        content:
          "- **不上传**：所有图片、截图、二维码与 EXIF 元数据仅在你的浏览器内存中读取与运算，绝不向任何云端服务器传输。\n- **不存储**：我们不保存、不备份、不分析、也不向第三方共享你的图片内容。\n- **不可见**：无论是网站运营方还是第三方服务商，在技术上均无法看到你在工具内处理的任何画面。",
      },
      {
        title: "4. Cookie 与浏览器本地存储",
        content:
          "我们会在你的浏览器中使用必要的 Cookie 与本地存储（LocalStorage）：\n- **必要与偏好存储**：保存你的界面语言（中文/英文）、深浅色主题、Cookie 同意状态，以及仅保存在你本机设备上的二维码解码历史记录。\n- **广告与统计 Cookie**：第三方供应商（包括 Google）可能使用 Cookie 根据你先前访问本网站或其他网站的情况投放相关广告或汇总匿名流量统计。",
      },
      {
        title: "5. Google AdSense 与第三方广告披露",
        content:
          "本网站可能展示由 **Google AdSense** 及其认证广告合作伙伴提供的广告服务：\n\n- **第三方 Cookie 投放**：包括 Google 在内的第三方供应商会使用 Cookie，根据用户先前访问本网站或互联网上其他网站的情况投放广告。\n- **Google 广告 Cookie**：Google 使用广告 Cookie（如 DoubleClick / DART Cookie），使其及其合作伙伴能够根据用户对本网站和/或互联网上其他网站的访问情况投放相关广告。\n- **退出个性化广告**：\n  - 你可以随时访问 [Google 广告设置 (Google Ads Settings)](https://adssettings.google.com/) 关闭个性化广告。\n  - 你也可以通过 [www.aboutads.info](https://www.aboutads.info) 或欧洲地区的 [Your Online Choices](https://www.youronlinechoices.com/) 退出第三方供应商的个性化广告 Cookie。\n- 了解 Google 如何使用来自合作网站的数据，请访问 [Google 隐私权与条款](https://policies.google.com/technologies/ads)。",
      },
      {
        title: "6. 访问日志与分析服务",
        content:
          "当访问静态页面时，边缘托管服务商（Cloudflare Pages）或网站分析工具可能会记录基础的匿名技术信息（如浏览器类型、设备尺寸、来源页面、响应时间及汇总访问量），仅用于排查故障、防止恶意攻击与改善页面加载速度，不会与你的个人身份关联。",
      },
      {
        title: "7. 欧盟 / 英国用户权利 (GDPR)",
        content:
          "如果你位于欧洲经济区 (EEA) 或英国，你对个人数据享有知情权、访问权、更正权、删除权、限制处理权以及随时撤回广告 Cookie 同意的权利。你可通过网站底部的 Cookie 提示条、浏览器隐私设置或 Google 广告设置随时管理偏好。",
      },
      {
        title: "8. 加州居民隐私权 (CCPA / CPRA)",
        content:
          "- PictKit **不会**向任何第三方出售你的个人信息或图像数据。\n- 对于可能构成跨站点定向广告的第三方广告 Cookie，加州居民可随时通过 [Google 广告设置](https://adssettings.google.com/) 或在浏览器中开启 Global Privacy Control (GPC) 信号选择退出。",
      },
      {
        title: "9. 儿童隐私保护",
        content:
          "本服务不面向 13 周岁（或所在司法管辖区规定的最低数字同意年龄）以下的儿童，我们不会故意收集儿童的任何个人信息。",
      },
      {
        title: "10. 政策变更与联系方式",
        content:
          "我们可能随法规或功能调整更新本隐私政策，更新后的版本将在本页生效并注明最新日期。\n\n如对本隐私政策、广告 Cookie 或数据合规有任何疑问，请联系：\n电子邮件：shengqiangwang666@gmail.com",
      },
    ],
  },
  terms: {
    title: "用户服务条款",
    lastUpdated: "最后更新时间：2026-12-15",
    sections: [
      {
        title: "1. 条款接受",
        content:
          "欢迎使用 PictKit（https://pictkit.com）。访问或使用本网站提供的图片处理工具与教程内容，即表示你已阅读并同意遵守本服务条款及《隐私政策》。若你不同意其中任何条款，请停止使用本服务。",
      },
      {
        title: "2. 服务说明",
        content:
          "PictKit 提供 19 款基于浏览器本地运行的免费图片处理工具（涵盖压缩、缩放、裁剪旋转、圆角边框、模糊打码、调色、取色与调色板、标注、EXIF 查看与清除、水印、对比、二维码解析生成、拼图、切割、SVG 编辑与 Favicon 生成）以及相关实用文章。\n\n由于全部图像处理均依赖你的设备本地算力执行，处理速度与可承载的最大分辨率取决于你的浏览器与硬件性能。",
      },
      {
        title: "3. 知识产权与用户内容归属",
        content:
          "- **网站版权**：PictKit 的界面设计、源代码、商标标识及原创文章受适用知识产权法律保护，未经书面许可不得用于商业复制或镜像分发。\n- **用户文件所有权**：你对自己通过 PictKit 处理的所有图片、照片与设计稿保留 100% 完整版权与所有权。因文件绝不上传至服务器，PictKit 不会获取、存储或主张你内容的任何权利。",
      },
      {
        title: "4. 合理使用规范",
        content:
          "你同意仅在遵守适用法律法规的前提下使用本服务，不得利用本服务处理侵犯他人合法版权、肖像权或包含违法违规内容的文件，亦不得通过自动化爬虫或恶意攻击手段破坏网站正常运行。",
      },
      {
        title: "5. 免责声明与第三方广告",
        content:
          "- **按现状提供**：本服务按“现状”免费提供，我们尽力确保工具稳定准确，但不对无中断、零误差或特定商业用途的适用性作明示或暗示保证。\n- **本地数据备份**：因处理在浏览器内存中进行，页面意外关闭或刷新会导致未导出的编辑状态丢失，请务必自行保留原图并及时下载结果。\n- **第三方广告与外链**：本网站可能展示 Google AdSense 等第三方广告或引用外部参考资料，第三方网站的内容与隐私政策由其各自独立负责。",
      },
      {
        title: "6. 条款修订与联系方式",
        content:
          "我们保留根据产品与法规变化更新本条款的权利，修订后将在本页公布并生效。\n\n如有任何疑问，请通过电子邮件联系我们：shengqiangwang666@gmail.com",
      },
    ],
  },
};
