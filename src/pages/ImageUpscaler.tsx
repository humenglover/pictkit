/**
 * 页面：AI 图片超分辨率 - Image Upscaler（AI）
 * 路由：/image-upscaler
 *
 * 需要实现的功能：
 * 1. 图片上传（react-dropzone），限制输入图片最大尺寸（如 1024x1024）
 * 2. 放大倍数选择：2x / 4x
 * 3. 实现方案（选一）：
 *    - 方案A：使用 upscalerjs + 浏览器内 TensorFlow.js 模型（ESRGAN）
 *    - 方案B：接入 Replicate API 或 Stability AI 超分 API
 * 4. 处理进度条展示（加载模型 → 推理中 → 输出）
 * 5. Before/After 对比滑块（原始 vs 超分后）
 * 6. 展示原始分辨率 → 输出分辨率（如 200×200 → 800×800）
 * 7. 高清增强模式（降噪 + 锐化后处理）
 * 8. 下载超分后的高清图片
 */

export default function ImageUpscaler() {
  return <div>ImageUpscaler - TODO</div>
}
