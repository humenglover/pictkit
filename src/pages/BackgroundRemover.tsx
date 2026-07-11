/**
 * 页面：AI 背景移除 - Background Remover（AI）
 * 路由：/background-remover
 *
 * 需要实现的功能：
 * 1. 图片上传（react-dropzone）
 * 2. 调用 AI 背景移除接口（方案选择之一）：
 *    - 方案A：接入 remove.bg API（付费，效果最佳）
 *    - 方案B：使用 @imgly/background-removal 浏览器本地 AI 模型（离线可用，隐私友好）
 *    - 方案C：接入自部署的 rembg Python API
 * 3. 处理进度展示（模型加载中 → 处理中 → 完成）
 * 4. 输出透明 PNG（去除背景后）
 * 5. 背景替换功能（选择纯色 / 渐变 / 上传自定义背景图）
 * 6. Before/After 对比滑块预览
 * 7. 下载透明 PNG / 含替换背景的 PNG/JPEG
 * 8. 批量处理（多张图片排队处理）
 */

export default function BackgroundRemover() {
  return <div>BackgroundRemover - TODO</div>
}
