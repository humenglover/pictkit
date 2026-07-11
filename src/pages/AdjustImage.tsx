/**
 * 页面：亮度对比度调整 - Brightness & Contrast
 * 路由：/adjust-image
 *
 * 需要实现的功能：
 * 1. 图片上传（react-dropzone）
 * 2. 以下参数均通过滑块实时调整（Canvas 像素操作 / Fabric.js filters）：
 *    - 亮度（Brightness）：-100 ~ +100
 *    - 对比度（Contrast）：-100 ~ +100
 *    - 饱和度（Saturation）：-100 ~ +100
 *    - 曝光（Exposure / Gamma）：0.1 ~ 3.0
 *    - 色温（Temperature）：冷色 -100 ~ 暖色 +100（调整 R/B 通道比例）
 *    - 清晰度（Sharpness）：0 ~ 100
 *    - 色调（Hue）：-180 ~ +180
 * 3. 直方图显示（RGB 通道分布）
 * 4. 一键重置所有参数
 * 5. Before/After 对比滑块
 * 6. 下载调整后的图片
 */

export default function AdjustImage() {
  return <div>AdjustImage - TODO</div>
}
