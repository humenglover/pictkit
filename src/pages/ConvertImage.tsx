/**
 * 页面：图片格式转换 - Convert Image
 * 路由：/convert-image
 *
 * 需要实现的功能：
 * 1. 图片上传（react-dropzone），支持多文件批量
 * 2. 选择目标格式：JPEG / PNG / WebP / BMP / GIF / ICO / AVIF / HEIC（根据浏览器支持）
 * 3. 针对 JPEG/WebP 可调整输出质量
 * 4. 针对 ICO 支持多尺寸（16/32/48/64px）
 * 5. HEIC 格式检测（Safari 原生支持，其他浏览器给出提示）
 * 6. 批量转换 + ZIP 打包下载
 * 7. 每个文件独立状态显示（等待中 / 处理中 / 完成）
 * 8. 转换完成后展示新文件大小对比
 */

export default function ConvertImage() {
  return <div>ConvertImage - TODO</div>
}
