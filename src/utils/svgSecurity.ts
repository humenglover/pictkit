import DOMPurify from 'dompurify'

/**
 * 安全地清理 SVG 代码，防止 XSS 攻击
 */
export const sanitizeSVG = (svgCode: string): string => {
  return DOMPurify.sanitize(svgCode, {
    USE_PROFILES: { svg: true, svgFilters: true },
    ADD_TAGS: ['use', 'symbol', 'defs', 'clipPath', 'mask', 'pattern', 'linearGradient', 'radialGradient'],
    ADD_ATTR: ['xmlns', 'xmlns:xlink', 'xlink:href', 'viewBox', 'preserveAspectRatio'],
    FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'foreignObject'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover']
  })
}

/**
 * 验证 URL 是否安全
 */
export const validateURL = (url: string): { valid: boolean; error?: string } => {
  try {
    const parsedURL = new URL(url)
    
    // 只允许 HTTPS（开发环境可以允许 HTTP localhost）
    if (parsedURL.protocol !== 'https:' && 
        !(parsedURL.protocol === 'http:' && parsedURL.hostname === 'localhost')) {
      return { valid: false, error: 'Only HTTPS URLs are allowed' }
    }
    
    // 检查是否是常见的不安全域名
    const hostname = parsedURL.hostname.toLowerCase()
    const blacklist = ['localhost', '127.0.0.1', '0.0.0.0', '::1']
    if (parsedURL.protocol === 'https:' && blacklist.includes(hostname)) {
      return { valid: false, error: 'Invalid hostname' }
    }
    
    return { valid: true }
  } catch (e) {
    return { valid: false, error: 'Invalid URL format' }
  }
}

/**
 * 检查 Content-Type 是否为 SVG
 */
export const checkSVGContentType = (contentType: string | null): boolean => {
  if (!contentType) return false
  return contentType.includes('image/svg+xml') || contentType.includes('text/xml')
}

/**
 * 安全地加载远程 SVG
 */
export const loadRemoteSVG = async (
  url: string,
  maxSize: number = 5 * 1024 * 1024 // 5MB
): Promise<{ success: boolean; data?: string; error?: string }> => {
  // 验证 URL
  const urlValidation = validateURL(url)
  if (!urlValidation.valid) {
    return { success: false, error: urlValidation.error }
  }

  try {
    // 首先 HEAD 请求检查
    const headResponse = await fetch(url, {
      method: 'HEAD',
      signal: AbortSignal.timeout(5000) // 5秒超时
    })

    if (!headResponse.ok) {
      return { success: false, error: `HTTP ${headResponse.status}: ${headResponse.statusText}` }
    }

    // 检查 Content-Type
    const contentType = headResponse.headers.get('content-type')
    if (!checkSVGContentType(contentType)) {
      return { success: false, error: `Invalid Content-Type: ${contentType || 'unknown'}. Expected image/svg+xml` }
    }

    // 检查文件大小
    const contentLength = headResponse.headers.get('content-length')
    if (contentLength && parseInt(contentLength) > maxSize) {
      return { success: false, error: `File too large: ${(parseInt(contentLength) / 1024 / 1024).toFixed(2)}MB (max ${maxSize / 1024 / 1024}MB)` }
    }

    // GET 请求获取内容
    const getResponse = await fetch(url, {
      signal: AbortSignal.timeout(10000) // 10秒超时
    })

    if (!getResponse.ok) {
      return { success: false, error: `Failed to fetch: ${getResponse.statusText}` }
    }

    const text = await getResponse.text()

    // 检查实际大小
    if (text.length > maxSize) {
      return { success: false, error: `File too large: ${(text.length / 1024 / 1024).toFixed(2)}MB` }
    }

    // 检查是否包含 SVG 标签
    if (!text.includes('<svg')) {
      return { success: false, error: 'Content does not appear to be a valid SVG' }
    }

    // 清理 SVG
    const cleanSVG = sanitizeSVG(text)
    
    return { success: true, data: cleanSVG }
  } catch (error: any) {
    if (error.name === 'TimeoutError') {
      return { success: false, error: 'Request timeout' }
    }
    if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
      return { success: false, error: 'CORS error: The remote server does not allow cross-origin requests' }
    }
    return { success: false, error: error.message || 'Unknown error' }
  }
}

/**
 * 解析 SVG 尺寸（支持 px、%、无单位等）
 */
export const parseSVGDimension = (value: string | null): number => {
  if (!value) return 0
  
  // 移除单位并解析
  const numericValue = parseFloat(value.replace(/[^\d.-]/g, ''))
  
  if (isNaN(numericValue)) return 0
  
  // 如果是百分比，返回 0（需要根据父容器计算）
  if (value.includes('%')) return 0
  
  return numericValue
}

/**
 * 获取 SVG 的实际尺寸
 */
export const getSVGDimensions = (svgElement: SVGSVGElement): { width: number; height: number } => {
  let width = parseSVGDimension(svgElement.getAttribute('width'))
  let height = parseSVGDimension(svgElement.getAttribute('height'))

  // 如果没有 width/height，尝试从 viewBox 获取
  if (!width || !height) {
    const viewBox = svgElement.getAttribute('viewBox')
    if (viewBox) {
      const parts = viewBox.trim().split(/[\s,]+/).map(parseFloat)
      if (parts.length === 4) {
        width = width || parts[2]
        height = height || parts[3]
      }
    }
  }

  // 默认值
  if (!width) width = 1024
  if (!height) height = 1024

  return { width, height }
}
