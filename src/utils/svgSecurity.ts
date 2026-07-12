import DOMPurify from 'dompurify'

/**
 * Safely sanitize SVG code to prevent XSS attacks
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
 * Validate URL safety
 */
export const validateURL = (url: string): { valid: boolean; error?: string } => {
  try {
    const parsedURL = new URL(url)
    
    // Only allow HTTPS (HTTP localhost allowed in dev)
    if (parsedURL.protocol !== 'https:' && 
        !(parsedURL.protocol === 'http:' && parsedURL.hostname === 'localhost')) {
      return { valid: false, error: 'Only HTTPS URLs are allowed' }
    }
    
    // Check for common unsafe domains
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
 * Check if Content-Type is SVG
 */
export const checkSVGContentType = (contentType: string | null): boolean => {
  if (!contentType) return false
  return contentType.includes('image/svg+xml') || contentType.includes('text/xml')
}

/**
 * Safely load remote SVG
 */
export const loadRemoteSVG = async (
  url: string,
  maxSize: number = 5 * 1024 * 1024 // 5MB
): Promise<{ success: boolean; data?: string; error?: string }> => {
  // Validate URL
  const urlValidation = validateURL(url)
  if (!urlValidation.valid) {
    return { success: false, error: urlValidation.error }
  }

  try {
    // First, HEAD request check
    const headResponse = await fetch(url, {
      method: 'HEAD',
      signal: AbortSignal.timeout(5000) // 5-second timeout
    })

    if (!headResponse.ok) {
      return { success: false, error: `HTTP ${headResponse.status}: ${headResponse.statusText}` }
    }

    // Check Content-Type
    const contentType = headResponse.headers.get('content-type')
    if (!checkSVGContentType(contentType)) {
      return { success: false, error: `Invalid Content-Type: ${contentType || 'unknown'}. Expected image/svg+xml` }
    }

    // Check file size
    const contentLength = headResponse.headers.get('content-length')
    if (contentLength && parseInt(contentLength) > maxSize) {
      return { success: false, error: `File too large: ${(parseInt(contentLength) / 1024 / 1024).toFixed(2)}MB (max ${maxSize / 1024 / 1024}MB)` }
    }

    // GET request to fetch content
    const getResponse = await fetch(url, {
      signal: AbortSignal.timeout(10000) // 10-second timeout
    })

    if (!getResponse.ok) {
      return { success: false, error: `Failed to fetch: ${getResponse.statusText}` }
    }

    const text = await getResponse.text()

    // Check actual size
    if (text.length > maxSize) {
      return { success: false, error: `File too large: ${(text.length / 1024 / 1024).toFixed(2)}MB` }
    }

    // Check for SVG tag
    if (!text.includes('<svg')) {
      return { success: false, error: 'Content does not appear to be a valid SVG' }
    }

    // Sanitize SVG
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
 * Parse SVG dimensions (supports px, %, unitless, etc.)
 */
export const parseSVGDimension = (value: string | null): number => {
  if (!value) return 0
  
  // Remove units and parse
  const numericValue = parseFloat(value.replace(/[^\d.-]/g, ''))
  
  if (isNaN(numericValue)) return 0
  
  // If percentage, return 0 (needs parent container to compute)
  if (value.includes('%')) return 0
  
  return numericValue
}

/**
 * Get actual SVG dimensions
 */
export const getSVGDimensions = (svgElement: SVGSVGElement): { width: number; height: number } => {
  let width = parseSVGDimension(svgElement.getAttribute('width'))
  let height = parseSVGDimension(svgElement.getAttribute('height'))

  // If no width/height, try to get from viewBox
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

  // Default value
  if (!width) width = 1024
  if (!height) height = 1024

  return { width, height }
}
