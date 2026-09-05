# 使用 HTML5 Canvas 构建图片滤镜：实用教程

HTML5 Canvas 可以直接在浏览器中实现灰度、亮度、对比度和模糊等滤镜。这适合图片编辑器、预览工具和需要避免上传图片的纯前端工作流。这篇教程会介绍核心概念，并展示如何构建可靠的滤镜。

## Canvas 图片滤镜的工作原理

Canvas 通过 `getImageData()` 提供像素数据。每个像素由红、绿、蓝和透明度四个值表示。滤镜会按照公式修改这些值，然后通过 `putImageData()` 写回结果。

## 基础灰度滤镜

```js
function grayscale(imageData) {
  const data = imageData.data
  for (let i = 0; i < data.length; i += 4) {
    const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
    data[i] = data[i + 1] = data[i + 2] = gray
  }
  return imageData
}
```

## 常用滤镜

| 滤镜 | 基本方法 |
|---|---|
| 灰度 | 对 RGB 通道做加权平均 |
| 亮度 | 加上或减去一个常量 |
| 对比度 | 围绕中点缩放像素值 |
| 反色 | 用 255 减去每个通道值 |
| 模糊 | 对相邻像素取平均 |

## 性能建议

- 使用降低分辨率后的预览进行实时处理。
- 把繁重计算移到 Web Workers 中。
- 避免频繁调用 `getImageData()`。
- 缓存原始像素数据，避免重复应用滤镜导致误差累积。

## 保持图片质量

导出时按目标分辨率渲染，避免重复有损编码。截图和带文字的图形建议使用 PNG 或无损 WebP 保持锐利边缘。

## 实用建议

构建滤镜时，把预览流程和导出流程分开。预览时使用降采样副本，只更新可见的画布；导出时再对全分辨率图片执行一次完整处理。这样既能保持界面响应，也能避免质量损失不断累积。

如果滤镜属于大型编辑器，请把当前设置保存在一个小的状态对象中，并在设置变化时从原始像素数据重新运行滤镜。这样可以防止滤镜相互叠加，也让撤销行为更可预测。

## 常见问题

**Canvas 处理需要上传图片吗？**
不需要。使用 File API 可以在浏览器中直接读取图片。

**为什么滤镜越用越差？**
如果对已处理的数据反复应用滤镜，误差会累积。请始终从原始像素数据开始。

**可以处理超大图片吗？**
可以，但性能和内存取决于设备。请使用降采样预览和 Web Workers。

**导出什么格式最好？**
图形和截图使用 PNG 或无损 WebP。照片在体积重要时使用 JPEG 或 WebP。

## 延伸阅读

- [MDN：CanvasRenderingContext2D](https://developer.mozilla.org/zh-CN/docs/Web/API/CanvasRenderingContext2D)
- [MDN：ImageData](https://developer.mozilla.org/zh-CN/docs/Web/API/ImageData)
- [MDN：Web Workers](https://developer.mozilla.org/zh-CN/docs/Web/API/Web_Workers_API)
