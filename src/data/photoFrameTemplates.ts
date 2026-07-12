export interface TemplateElement {
  type: "image" | "text"
  slot: string
  x: number; y: number; width: number; height: number
  default?: string
  style?: { fontSize: number; fontFamily: string; color: string; align?: string }
  editable?: boolean
}
export interface PhotoCardTemplate {
  id: string; name: string
  category: "minimal" | "blur" | "wedding" | "travel" | "vintage" | "bw" | "baby" | "holiday"
  width: number; height: number
  previewBg: string // CSS color or gradient
  elements: TemplateElement[]
  frame: { color: string; width: number; radius: number; shadow: boolean; shadowBlur: number }
  /** For blur templates: use uploaded photo as bg */
  blurBackground?: boolean
}
export const photoCardTemplates: PhotoCardTemplate[] = [
  // ═══ 极简摄影 (6) ═══
  { id: 'min-01', name: '苹果相册风', category: 'minimal', width: 1080, height: 1440, previewBg: '#f8f8f8', blurBackground: false, elements: [
    { type: 'text', slot: 'title', x: 540, y: 120, width: 800, height: 60, default: 'MEMORIES', style: { fontSize: 36, fontFamily: 'Inter', color: '#333', align: 'center' }, editable: true },
    { type: 'image', slot: 'main', x: 100, y: 220, width: 880, height: 880 },
    { type: 'text', slot: 'date', x: 540, y: 1200, width: 800, height: 40, default: '2024 · A Beautiful Day', style: { fontSize: 22, fontFamily: 'Inter', color: '#999', align: 'center' }, editable: true },
  ], frame: { color: '#ffffff', width: 60, radius: 0, shadow: true, shadowBlur: 20 } },
  { id: 'min-02', name: '留白大师', category: 'minimal', width: 1080, height: 1440, previewBg: '#fafafa', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 140, y: 300, width: 800, height: 800 },
    { type: 'text', slot: 'title', x: 540, y: 1260, width: 800, height: 40, default: 'MINIMAL', style: { fontSize: 28, fontFamily: 'Inter', color: '#222', align: 'center' }, editable: true },
  ], frame: { color: '#ffffff', width: 80, radius: 4, shadow: true, shadowBlur: 24 } },
  { id: 'min-03', name: '杂志排版', category: 'minimal', width: 1080, height: 1440, previewBg: '#f5f5f0', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 80, y: 80, width: 920, height: 1100 },
    { type: 'text', slot: 'title', x: 540, y: 1300, width: 800, height: 50, default: 'PORTRAIT MAGAZINE', style: { fontSize: 32, fontFamily: 'Georgia', color: '#2a2a2a', align: 'center' }, editable: true },
    { type: 'text', slot: 'sub', x: 540, y: 1370, width: 600, height: 30, default: 'Issue 01 · 2024', style: { fontSize: 16, fontFamily: 'Inter', color: '#888', align: 'center' }, editable: true },
  ], frame: { color: '#fafaf5', width: 40, radius: 0, shadow: true, shadowBlur: 28 } },
  { id: 'min-04', name: '细白Border', category: 'minimal', width: 1080, height: 1440, previewBg: '#e8e8e8', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 120, y: 160, width: 840, height: 1000 },
    { type: 'text', slot: 'title', x: 540, y: 1300, width: 800, height: 40, default: 'A MOMENT OF PEACE', style: { fontSize: 24, fontFamily: 'Inter', color: '#444', align: 'center' }, editable: true },
  ], frame: { color: '#ffffff', width: 36, radius: 0, shadow: true, shadowBlur: 16 } },
  { id: 'min-05', name: '宽幅黑Border', category: 'minimal', width: 1080, height: 1440, previewBg: '#d0d0d0', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 160, y: 200, width: 760, height: 900 },
    { type: 'text', slot: 'title', x: 540, y: 1280, width: 700, height: 40, default: 'DARKROOM', style: { fontSize: 26, fontFamily: 'Courier New', color: '#eee', align: 'center' }, editable: true },
  ], frame: { color: '#1a1a1a', width: 48, radius: 0, shadow: true, shadowBlur: 22 } },
  { id: 'min-06', name: '圆角卡片', category: 'minimal', width: 1080, height: 1080, previewBg: '#f0f0f0', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 60, y: 60, width: 960, height: 960 },
  ], frame: { color: '#ffffff', width: 24, radius: 32, shadow: true, shadowBlur: 10 } },

  // ═══ 模糊背景 (5) ═══
  { id: 'blur-01', name: '朦胧时光', category: 'blur', width: 1080, height: 1440, previewBg: '#e0d8d0', blurBackground: true, elements: [
    { type: 'image', slot: 'main', x: 160, y: 380, width: 760, height: 680 },
    { type: 'text', slot: 'title', x: 540, y: 120, width: 800, height: 50, default: 'DREAMY', style: { fontSize: 40, fontFamily: 'Inter', color: '#fff', align: 'center' }, editable: true },
    { type: 'text', slot: 'date', x: 540, y: 1200, width: 600, height: 30, default: 'June 2024', style: { fontSize: 18, fontFamily: 'Inter', color: 'rgba(255,255,255,0.8)', align: 'center' }, editable: true },
  ], frame: { color: '#ffffff', width: 20, radius: 20, shadow: true, shadowBlur: 30 } },
  { id: 'blur-02', name: '镜中倒影', category: 'blur', width: 1080, height: 1440, previewBg: '#c8c0b8', blurBackground: true, elements: [
    { type: 'image', slot: 'main', x: 120, y: 300, width: 840, height: 840 },
    { type: 'text', slot: 'title', x: 540, y: 180, width: 800, height: 50, default: 'REFLECTION', style: { fontSize: 44, fontFamily: 'Georgia', color: '#fff', align: 'center' }, editable: true },
  ], frame: { color: '#ffffff', width: 16, radius: 24, shadow: true, shadowBlur: 26 } },
  { id: 'blur-03', name: '柔焦写真', category: 'blur', width: 1080, height: 1440, previewBg: '#d8c8c0', blurBackground: true, elements: [
    { type: 'image', slot: 'main', x: 200, y: 350, width: 680, height: 740 },
    { type: 'text', slot: 'title', x: 540, y: 100, width: 800, height: 40, default: 'SOFT FOCUS', style: { fontSize: 32, fontFamily: 'Inter', color: '#fff', align: 'center' }, editable: true },
    { type: 'text', slot: 'sub', x: 540, y: 1260, width: 600, height: 30, default: 'A gentle perspective', style: { fontSize: 16, fontFamily: 'Inter', color: 'rgba(255,255,255,0.7)', align: 'center' }, editable: true },
  ], frame: { color: '#ffffff', width: 12, radius: 28, shadow: true, shadowBlur: 20 } },
  { id: 'blur-04', name: '光晕特效', category: 'blur', width: 1080, height: 1440, previewBg: '#d0c0b0', blurBackground: true, elements: [
    { type: 'image', slot: 'main', x: 100, y: 280, width: 880, height: 880 },
    { type: 'text', slot: 'title', x: 540, y: 140, width: 800, height: 50, default: 'GOLDEN HOUR', style: { fontSize: 38, fontFamily: 'Georgia', color: '#fff', align: 'center' }, editable: true },
  ], frame: { color: '#ffffff', width: 8, radius: 16, shadow: true, shadowBlur: 24 } },
  { id: 'blur-05', name: '雾气玻璃', category: 'blur', width: 1080, height: 1440, previewBg: '#b8c0c8', blurBackground: true, elements: [
    { type: 'image', slot: 'main', x: 80, y: 340, width: 920, height: 760 },
    { type: 'text', slot: 'title', x: 540, y: 200, width: 800, height: 60, default: 'MIST', style: { fontSize: 48, fontFamily: 'Dancing Script', color: '#fff', align: 'center' }, editable: true },
    { type: 'text', slot: 'date', x: 540, y: 1280, width: 600, height: 30, default: '', style: { fontSize: 14, fontFamily: 'Inter', color: 'rgba(255,255,255,0.6)', align: 'center' }, editable: true },
  ], frame: { color: '#ffffff', width: 10, radius: 20, shadow: true, shadowBlur: 18 } },

  // ═══ 婚礼情侣 (5) ═══
  { id: 'wed-01', name: '金色婚礼', category: 'wedding', width: 1080, height: 1440, previewBg: '#faf8f0', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 120, y: 280, width: 840, height: 840 },
    { type: 'text', slot: 'title', x: 540, y: 140, width: 800, height: 60, default: 'Forever Love', style: { fontSize: 52, fontFamily: 'Dancing Script', color: '#C9A96E', align: 'center' }, editable: true },
    { type: 'text', slot: 'date', x: 540, y: 1260, width: 600, height: 40, default: '2024.06.15', style: { fontSize: 22, fontFamily: 'Georgia', color: '#B8935A', align: 'center' }, editable: true },
  ], frame: { color: '#FFF8E7', width: 48, radius: 12, shadow: true, shadowBlur: 22 } },
  { id: 'wed-02', name: '玫瑰婚礼', category: 'wedding', width: 1080, height: 1440, previewBg: '#fdf5f3', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 100, y: 250, width: 880, height: 700 },
    { type: 'text', slot: 'title', x: 540, y: 1080, width: 800, height: 60, default: 'Together', style: { fontSize: 48, fontFamily: 'Georgia', color: '#C97B7B', align: 'center' }, editable: true },
    { type: 'text', slot: 'sub', x: 540, y: 1160, width: 700, height: 40, default: 'Happily ever after', style: { fontSize: 18, fontFamily: 'Georgia', color: '#D4A0A0', align: 'center' }, editable: true },
  ], frame: { color: '#FFF0F0', width: 44, radius: 16, shadow: true, shadowBlur: 18 } },
  { id: 'wed-03', name: '奶油婚礼', category: 'wedding', width: 1080, height: 1440, previewBg: '#fdfaf5', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 140, y: 300, width: 800, height: 800 },
    { type: 'text', slot: 'title', x: 540, y: 140, width: 800, height: 50, default: 'Our Special Day', style: { fontSize: 40, fontFamily: 'Georgia', color: '#8B7355', align: 'center' }, editable: true },
    { type: 'text', slot: 'date', x: 540, y: 1240, width: 600, height: 30, default: '', style: { fontSize: 20, fontFamily: 'Inter', color: '#A0927D', align: 'center' }, editable: true },
  ], frame: { color: '#fefefe', width: 56, radius: 8, shadow: true, shadowBlur: 26 } },
  { id: 'wed-04', name: '黑金奢华', category: 'wedding', width: 1080, height: 1440, previewBg: '#111', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 100, y: 220, width: 880, height: 880 },
    { type: 'text', slot: 'title', x: 540, y: 100, width: 800, height: 60, default: 'ETERNAL', style: { fontSize: 56, fontFamily: 'Georgia', color: '#D4AF37', align: 'center' }, editable: true },
    { type: 'text', slot: 'date', x: 540, y: 1260, width: 600, height: 30, default: '2024', style: { fontSize: 20, fontFamily: 'Inter', color: 'rgba(255,255,255,0.5)', align: 'center' }, editable: true },
  ], frame: { color: '#0a0a0a', width: 40, radius: 0, shadow: true, shadowBlur: 30 } },
  { id: 'wed-05', name: '白纱梦幻', category: 'wedding', width: 1080, height: 1440, previewBg: '#faf5f5', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 80, y: 200, width: 920, height: 920 },
    { type: 'text', slot: 'title', x: 540, y: 120, width: 800, height: 50, default: 'Love Story', style: { fontSize: 44, fontFamily: 'Dancing Script', color: '#D4A0A0', align: 'center' }, editable: true },
  ], frame: { color: '#ffffff', width: 60, radius: 20, shadow: true, shadowBlur: 20 } },

  // ═══ 旅行记录 (5) ═══
  { id: 'trv-01', name: '旅行地图', category: 'travel', width: 1080, height: 1440, previewBg: '#f5f0e8', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 140, y: 220, width: 800, height: 800 },
    { type: 'text', slot: 'title', x: 540, y: 100, width: 800, height: 50, default: 'WANDERLUST', style: { fontSize: 44, fontFamily: 'Inter', color: '#5C4033', align: 'center' }, editable: true },
    { type: 'text', slot: 'location', x: 540, y: 1160, width: 800, height: 40, default: '📍 Paris, France', style: { fontSize: 22, fontFamily: 'Inter', color: '#8B7355', align: 'center' }, editable: true },
    { type: 'text', slot: 'date', x: 540, y: 1220, width: 600, height: 30, default: '2024', style: { fontSize: 16, fontFamily: 'Inter', color: '#A0927D', align: 'center' }, editable: true },
  ], frame: { color: '#faf5ed', width: 36, radius: 4, shadow: true, shadowBlur: 18 } },
  { id: 'trv-02', name: '城市打卡', category: 'travel', width: 1080, height: 1440, previewBg: '#e8e8e8', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 80, y: 180, width: 920, height: 920 },
    { type: 'text', slot: 'title', x: 540, y: 80, width: 800, height: 50, default: 'CITY EXPLORER', style: { fontSize: 38, fontFamily: 'Inter', color: '#222', align: 'center' }, editable: true },
    { type: 'text', slot: 'location', x: 540, y: 1240, width: 800, height: 30, default: 'Tokyo · Shibuya', style: { fontSize: 20, fontFamily: 'Inter', color: '#666', align: 'center' }, editable: true },
  ], frame: { color: '#ffffff', width: 32, radius: 0, shadow: true, shadowBlur: 16 } },
  { id: 'trv-03', name: '海边日记', category: 'travel', width: 1080, height: 1440, previewBg: '#e8f0f8', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 160, y: 280, width: 760, height: 760 },
    { type: 'text', slot: 'title', x: 540, y: 140, width: 800, height: 50, default: 'BEACH DAYS', style: { fontSize: 40, fontFamily: 'Inter', color: '#2a5885', align: 'center' }, editable: true },
    { type: 'text', slot: 'location', x: 540, y: 1220, width: 600, height: 30, default: 'Malibu, CA', style: { fontSize: 20, fontFamily: 'Inter', color: '#4a80b0', align: 'center' }, editable: true },
  ], frame: { color: '#ffffff', width: 28, radius: 8, shadow: true, shadowBlur: 14 } },
  { id: 'trv-04', name: '探索者', category: 'travel', width: 1080, height: 1440, previewBg: '#e0ddd5', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 100, y: 200, width: 880, height: 820 },
    { type: 'text', slot: 'title', x: 540, y: 80, width: 800, height: 50, default: 'EXPLORE', style: { fontSize: 48, fontFamily: 'Georgia', color: '#2a2a2a', align: 'center' }, editable: true },
    { type: 'text', slot: 'sub', x: 540, y: 1200, width: 800, height: 30, default: 'Beyond the horizon', style: { fontSize: 18, fontFamily: 'Georgia', color: '#666', align: 'center' }, editable: true },
  ], frame: { color: '#f8f8f0', width: 44, radius: 2, shadow: true, shadowBlur: 22 } },
  { id: 'trv-05', name: '公路旅行', category: 'travel', width: 1080, height: 1440, previewBg: '#ede4d3', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 120, y: 240, width: 840, height: 840 },
    { type: 'text', slot: 'title', x: 540, y: 120, width: 800, height: 50, default: 'ROAD TRIP', style: { fontSize: 42, fontFamily: 'Courier New', color: '#4a3728', align: 'center' }, editable: true },
    { type: 'text', slot: 'date', x: 540, y: 1260, width: 600, height: 30, default: 'Summer 2024', style: { fontSize: 20, fontFamily: 'Courier New', color: '#6a5748', align: 'center' }, editable: true },
  ], frame: { color: '#f5f0e8', width: 34, radius: 4, shadow: true, shadowBlur: 16 } },

  // ═══ 胶片复古 (5) ═══
  { id: 'ret-01', name: 'Kodak 回忆', category: 'vintage', width: 1080, height: 1440, previewBg: '#d4c5a9', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 140, y: 280, width: 800, height: 720 },
    { type: 'text', slot: 'title', x: 540, y: 100, width: 800, height: 50, default: 'ANALOG MEMORIES', style: { fontSize: 36, fontFamily: 'Courier New', color: '#5C4033', align: 'center' }, editable: true },
    { type: 'text', slot: 'date', x: 540, y: 1200, width: 600, height: 40, default: 'FILM NO. 042', style: { fontSize: 20, fontFamily: 'Courier New', color: '#7a5a4a', align: 'center' }, editable: true },
    { type: 'text', slot: 'note', x: 540, y: 1260, width: 600, height: 30, default: '', style: { fontSize: 14, fontFamily: 'Courier New', color: '#8a6a5a', align: 'center' }, editable: true },
  ], frame: { color: '#C4A882', width: 38, radius: 4, shadow: true, shadowBlur: 14 } },
  { id: 'ret-02', name: '胶片日记', category: 'vintage', width: 1080, height: 1440, previewBg: '#ddd', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 80, y: 160, width: 920, height: 920 },
    { type: 'text', slot: 'title', x: 540, y: 80, width: 800, height: 50, default: 'FILM DIARY', style: { fontSize: 32, fontFamily: 'Courier New', color: '#2a2a2a', align: 'center' }, editable: true },
    { type: 'text', slot: 'frame', x: 540, y: 1260, width: 600, height: 30, default: '#0032 // Summer 2024', style: { fontSize: 16, fontFamily: 'Courier New', color: '#666', align: 'center' }, editable: true },
  ], frame: { color: '#d0d0d0', width: 24, radius: 0, shadow: true, shadowBlur: 10 } },
  { id: 'ret-03', name: '暗房冲印', category: 'vintage', width: 1080, height: 1440, previewBg: '#222', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 120, y: 220, width: 840, height: 840 },
    { type: 'text', slot: 'title', x: 540, y: 100, width: 800, height: 50, default: 'DARKROOM', style: { fontSize: 30, fontFamily: 'Courier New', color: '#ddd', align: 'center' }, editable: true },
    { type: 'text', slot: 'date', x: 540, y: 1260, width: 600, height: 30, default: 'Print #042', style: { fontSize: 18, fontFamily: 'Courier New', color: '#999', align: 'center' }, editable: true },
  ], frame: { color: '#1a1a1a', width: 36, radius: 0, shadow: true, shadowBlur: 20 } },
  { id: 'ret-04', name: '旧时光', category: 'vintage', width: 1080, height: 1440, previewBg: '#ede4d3', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 100, y: 240, width: 880, height: 860 },
    { type: 'text', slot: 'title', x: 540, y: 120, width: 800, height: 50, default: 'OLD DAYS', style: { fontSize: 38, fontFamily: 'Georgia', color: '#5C4033', align: 'center' }, editable: true },
  ], frame: { color: '#f5f0e8', width: 44, radius: 6, shadow: true, shadowBlur: 18 } },
  { id: 'ret-05', name: '宝丽来', category: 'vintage', width: 1080, height: 1440, previewBg: '#ddd', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 160, y: 100, width: 760, height: 760 },
    { type: 'text', slot: 'note', x: 540, y: 1000, width: 600, height: 50, default: 'A lovely day ✨', style: { fontSize: 22, fontFamily: 'Dancing Script', color: '#555', align: 'center' }, editable: true },
  ], frame: { color: '#fafafa', width: 48, radius: 2, shadow: true, shadowBlur: 24 } },

  // ═══ 高级黑白 (3) ═══
  { id: 'bw-01', name: 'Leica 风格', category: 'bw', width: 1080, height: 1440, previewBg: '#111', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 80, y: 180, width: 920, height: 920 },
    { type: 'text', slot: 'title', x: 540, y: 80, width: 800, height: 40, default: 'MONOCHROME', style: { fontSize: 28, fontFamily: 'Inter', color: '#fff', align: 'center' }, editable: true },
    { type: 'text', slot: 'exif', x: 540, y: 1260, width: 600, height: 30, default: '50mm f/1.4 1/250 ISO100', style: { fontSize: 14, fontFamily: 'Courier New', color: '#888', align: 'center' }, editable: true },
  ], frame: { color: '#0a0a0a', width: 40, radius: 0, shadow: true, shadowBlur: 28 } },
  { id: 'bw-02', name: '摄影画廊', category: 'bw', width: 1080, height: 1440, previewBg: '#1a1a1a', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 140, y: 280, width: 800, height: 800 },
    { type: 'text', slot: 'title', x: 540, y: 130, width: 800, height: 50, default: 'GALLERY 01', style: { fontSize: 36, fontFamily: 'Inter', color: '#fff', align: 'center' }, editable: true },
    { type: 'text', slot: 'artist', x: 540, y: 1260, width: 600, height: 30, default: 'Photographer Name', style: { fontSize: 16, fontFamily: 'Inter', color: '#888', align: 'center' }, editable: true },
  ], frame: { color: '#111', width: 56, radius: 0, shadow: true, shadowBlur: 32 } },
  { id: 'bw-03', name: '白底黑白', category: 'bw', width: 1080, height: 1440, previewBg: '#f5f5f5', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 120, y: 240, width: 840, height: 840 },
    { type: 'text', slot: 'title', x: 540, y: 100, width: 800, height: 50, default: 'BLACK & WHITE', style: { fontSize: 34, fontFamily: 'Georgia', color: '#1a1a1a', align: 'center' }, editable: true },
  ], frame: { color: '#ffffff', width: 64, radius: 0, shadow: true, shadowBlur: 26 } },

  // ═══ 宝宝成长 (3) ═══
  { id: 'bb-01', name: '成长记录', category: 'baby', width: 1080, height: 1440, previewBg: '#fdf8f5', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 140, y: 260, width: 800, height: 800 },
    { type: 'text', slot: 'title', x: 540, y: 120, width: 800, height: 50, default: 'My First Year', style: { fontSize: 42, fontFamily: 'Georgia', color: '#C9A96E', align: 'center' }, editable: true },
    { type: 'text', slot: 'date', x: 540, y: 1260, width: 600, height: 30, default: '2024', style: { fontSize: 22, fontFamily: 'Georgia', color: '#D4B896', align: 'center' }, editable: true },
  ], frame: { color: '#ffffff', width: 48, radius: 20, shadow: true, shadowBlur: 16 } },
  { id: 'bb-02', name: '小小脚印', category: 'baby', width: 1080, height: 1440, previewBg: '#f0f4f8', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 160, y: 320, width: 760, height: 760 },
    { type: 'text', slot: 'title', x: 540, y: 140, width: 800, height: 50, default: 'Little Star', style: { fontSize: 38, fontFamily: 'Inter', color: '#4a8090', align: 'center' }, editable: true },
    { type: 'text', slot: 'date', x: 540, y: 1280, width: 600, height: 30, default: 'Born June 2024', style: { fontSize: 18, fontFamily: 'Inter', color: '#6a9aa8', align: 'center' }, editable: true },
  ], frame: { color: '#f8fafc', width: 36, radius: 24, shadow: true, shadowBlur: 12 } },
  { id: 'bb-03', name: '可爱宝贝', category: 'baby', width: 1080, height: 1080, previewBg: '#fff5f5', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 100, y: 100, width: 880, height: 880 },
  ], frame: { color: '#ffffff', width: 32, radius: 40, shadow: true, shadowBlur: 12 } },

  // ═══ 节日活动 (5) ═══
  { id: 'hol-01', name: '浪漫情人节', category: 'holiday', width: 1080, height: 1440, previewBg: '#fff0f0', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 140, y: 300, width: 800, height: 700 },
    { type: 'text', slot: 'title', x: 540, y: 120, width: 800, height: 60, default: 'Happy Valentine', style: { fontSize: 48, fontFamily: 'Dancing Script', color: '#E85D75', align: 'center' }, editable: true },
    { type: 'text', slot: 'date', x: 540, y: 1200, width: 600, height: 30, default: 'February 14, 2024', style: { fontSize: 18, fontFamily: 'Georgia', color: '#F08090', align: 'center' }, editable: true },
  ], frame: { color: '#fff5f5', width: 36, radius: 20, shadow: true, shadowBlur: 16 } },
  { id: 'hol-02', name: '圣诞祝福', category: 'holiday', width: 1080, height: 1440, previewBg: '#f0f4f0', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 120, y: 260, width: 840, height: 840 },
    { type: 'text', slot: 'title', x: 540, y: 100, width: 800, height: 50, default: 'Merry Christmas', style: { fontSize: 46, fontFamily: 'Georgia', color: '#C41E3A', align: 'center' }, editable: true },
    { type: 'text', slot: 'date', x: 540, y: 1260, width: 600, height: 30, default: 'Dec 25, 2024', style: { fontSize: 20, fontFamily: 'Georgia', color: '#a04040', align: 'center' }, editable: true },
  ], frame: { color: '#ffffff', width: 40, radius: 8, shadow: true, shadowBlur: 18 } },
  { id: 'hol-03', name: '新年快乐', category: 'holiday', width: 1080, height: 1440, previewBg: '#faf8f2', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 140, y: 280, width: 800, height: 800 },
    { type: 'text', slot: 'title', x: 540, y: 120, width: 800, height: 50, default: 'Happy New Year', style: { fontSize: 44, fontFamily: 'Georgia', color: '#C9A96E', align: 'center' }, editable: true },
    { type: 'text', slot: 'date', x: 540, y: 1260, width: 600, height: 30, default: '2025', style: { fontSize: 24, fontFamily: 'Georgia', color: '#D4B896', align: 'center' }, editable: true },
  ], frame: { color: '#fefefe', width: 44, radius: 12, shadow: true, shadowBlur: 20 } },
  { id: 'hol-04', name: '母亲节', category: 'holiday', width: 1080, height: 1440, previewBg: '#fdf5f5', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 120, y: 280, width: 840, height: 840 },
    { type: 'text', slot: 'title', x: 540, y: 120, width: 800, height: 50, default: "Mom's Day", style: { fontSize: 40, fontFamily: 'Georgia', color: '#D4849A', align: 'center' }, editable: true },
    { type: 'text', slot: 'date', x: 540, y: 1260, width: 600, height: 30, default: 'May 12, 2024', style: { fontSize: 20, fontFamily: 'Georgia', color: '#D4A0B0', align: 'center' }, editable: true },
  ], frame: { color: '#fff5f8', width: 38, radius: 16, shadow: true, shadowBlur: 16 } },
  { id: 'hol-05', name: '生日派对', category: 'holiday', width: 1080, height: 1440, previewBg: '#fff8e7', blurBackground: false, elements: [
    { type: 'image', slot: 'main', x: 160, y: 320, width: 760, height: 700 },
    { type: 'text', slot: 'title', x: 540, y: 100, width: 800, height: 50, default: 'HAPPY BIRTHDAY', style: { fontSize: 42, fontFamily: 'Inter', color: '#D4842A', align: 'center' }, editable: true },
    { type: 'text', slot: 'date', x: 540, y: 1200, width: 600, height: 30, default: 'Celebrate!', style: { fontSize: 20, fontFamily: 'Dancing Script', color: '#E0A040', align: 'center' }, editable: true },
  ], frame: { color: '#ffffff', width: 32, radius: 20, shadow: true, shadowBlur: 14 } },
]

export const frameCategories = [
  { id: 'all' as const, key: 'category_all' },
  { id: 'minimal' as const, key: 'category_minimal' },
  { id: 'blur' as const, key: 'category_blur' },
  { id: 'wedding' as const, key: 'category_wedding' },
  { id: 'travel' as const, key: 'category_travel' },
  { id: 'vintage' as const, key: 'category_vintage' },
  { id: 'bw' as const, key: 'category_bw' },
  { id: 'baby' as const, key: 'category_baby' },
  { id: 'holiday' as const, key: 'category_holiday' },
] as const
