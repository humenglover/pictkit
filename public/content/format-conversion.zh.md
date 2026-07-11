## 主流图片格式对比

### PNG (Portable Network Graphics)

- ✅ 支持透明背景
- ✅ 无损压缩
- ✅ 广泛浏览器支持
- ❌ 文件较大
- **最佳用途**：Logo、图标、截图、需要透明的图片

### JPEG (Joint Photographic Experts Group)

- ✅ 文件小
- ✅ 照片效果好
- ✅ 所有浏览器支持
- ❌ 不支持透明
- ❌ 多次保存会累积损失
- **最佳用途**：照片、复杂彩色图像

### WebP (Google 开发)

- ✅ 同时支持有损和无损
- ✅ 支持透明
- ✅ 比 PNG 小 26%，比 JPEG 小 25-35%
- ❌ 旧浏览器不支持
- **最佳用途**：现代网站的几乎所有图片

### SVG (Scalable Vector Graphics)

- ✅ 矢量格式，无限缩放
- ✅ 代码可编辑
- ✅ 支持动画和交互
- ❌ 不适合照片
- **最佳用途**：图标、插画、Logo、数据图表

---

## 格式转换工具

使用本网站的 **格式转换工具** 可以轻松在以下格式间互转：

- PNG → JPEG / WebP / ICO
- JPEG → PNG / WebP
- WebP → PNG / JPEG
- 任意格式 → ICO（网站图标）

所有转换在浏览器本地完成，不会上传到任何服务器。

---

## 选择建议

```mermaid
graph TD
    A[需要透明?] -->|是| B[矢量图形?]
    A -->|否| C[照片?]
    B -->|是| D[SVG]
    B -->|否| E[PNG 或 WebP]
    C -->|是| F[WebP 或 JPEG]
    C -->|否| G[PNG]
```

> 🎯 **经验法则**：能用 WebP 就用 WebP，需要兼容老浏览器时用 JPEG/PNG 作为后备。
