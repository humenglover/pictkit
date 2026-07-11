---

## 为什么响应式图片很重要

平均网页超过 2MB，其中图片占一半以上。为不同设备提供合适尺寸的图片能大幅改善加载速度和用户体验。

---

## 核心技术

### `srcset` 属性

```html
<img src="photo-800.jpg"
     srcset="photo-400.jpg 400w,
             photo-800.jpg 800w,
             photo-1200.jpg 1200w"
     sizes="(max-width: 600px) 100vw, 50vw"
     alt="响应式图片">
```

浏览器根据设备宽度和像素密度自动选择最佳图片。

### `<picture>` 元素

```html
<picture>
  <source srcset="photo.webp" type="image/webp">
  <source srcset="photo.jpg" type="image/jpeg">
  <img src="photo.jpg" alt="备用图片">
</picture>
```

为支持现代格式的浏览器提供更优格式，同时保留可靠的后备。

---

## 选择合适的格式

| 格式 | 最适合 | 浏览器支持 |
|---|---|---|
| WebP | 通用、照片 | 97%+ |
| AVIF | 最小文件、HDR | 93%+ |
| JPEG | 最大兼容性 | 100% |
| PNG | 透明、图形 | 100% |

---

## 快速见效的方法

1. **始终提供多个尺寸**：至少 2x 适配视网膜屏
2. **优先使用 WebP**：以 JPEG/PNG 作为后备
3. **懒加载**：为屏幕外图片添加 `loading="lazy"`
4. **设置明确尺寸**：防止加载时布局偏移

> 实施得当的响应式图片策略可将页面体积减少 50% 以上。
