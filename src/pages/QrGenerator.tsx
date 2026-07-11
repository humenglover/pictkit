import { useState, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { QRCodeSVG, QRCodeCanvas } from 'qrcode.react'
import { 
  FileText, Link as LinkIcon, Wifi, Contact, Mail, Phone,
  Download, Image as ImageIcon, Info, Trash2
} from 'lucide-react'
import { cn } from '@/utils'
import { ToolArticleDialog } from '@/components/ToolArticleDialog'

type TabType = 'text' | 'url' | 'wifi' | 'vcard' | 'email' | 'phone'
type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H'

export default function QrGenerator() {
  const { t } = useTranslation()
  const [showArticle, setShowArticle] = useState(false)
  const previewRef = useRef<HTMLDivElement>(null)
  const [activeTab, setActiveTab] = useState<TabType>('text')

  // Form states
  const [textContent, setTextContent] = useState('')
  const [urlContent, setUrlContent] = useState('')
  const [wifi, setWifi] = useState({ ssid: '', password: '', encryption: 'WPA' })
  const [vcard, setVcard] = useState({ name: '', org: '', title: '', phone: '', email: '', address: '', url: '' })
  const [email, setEmail] = useState({ to: '', subject: '', body: '' })
  const [phone, setPhone] = useState('')

  // Style states
  const [fgColor, setFgColor] = useState('#000000')
  const [bgColor, setBgColor] = useState('#FFFFFF')
  const [size, setSize] = useState(300)
  const [level, setLevel] = useState<ErrorCorrectionLevel>('M')

  // Result state
  const [generatedContent, setGeneratedContent] = useState('')

  const handleGenerate = () => {
    let content = ''
    switch (activeTab) {
      case 'text':
        content = textContent
        break
      case 'url':
        content = urlContent.startsWith('http') ? urlContent : `https://${urlContent}`
        break
      case 'wifi':
        content = `WIFI:S:${wifi.ssid};T:${wifi.encryption};P:${wifi.password};;`
        break
      case 'vcard':
        content = `BEGIN:VCARD\nVERSION:3.0\nN:${vcard.name}\nORG:${vcard.org}\nTITLE:${vcard.title}\nTEL:${vcard.phone}\nEMAIL:${vcard.email}\nADR:${vcard.address}\nURL:${vcard.url}\nEND:VCARD`
        break
      case 'email':
        content = `mailto:${email.to}?subject=${encodeURIComponent(email.subject)}&body=${encodeURIComponent(email.body)}`
        break
      case 'phone':
        content = `tel:${phone}`
        break
    }
    setGeneratedContent(content)
    
    // On mobile, auto-scroll to the preview section after generation
    if (window.innerWidth < 768 && previewRef.current) {
      setTimeout(() => {
        previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)
    }
  }

  const handleClear = () => {
    setGeneratedContent('')
    setTextContent('')
    setUrlContent('')
    setWifi({ ssid: '', password: '', encryption: 'WPA' })
    setVcard({ name: '', org: '', title: '', phone: '', email: '', address: '', url: '' })
    setEmail({ to: '', subject: '', body: '' })
    setPhone('')
  }

  const downloadQR = (format: 'PNG' | 'JPG' | 'WEBP' | 'SVG') => {
    if (!generatedContent) return
    const canvas = document.getElementById('qr-canvas') as HTMLCanvasElement
    if (!canvas) {
      if (format === 'SVG') {
        const svg = document.getElementById('qr-svg') as unknown as SVGSVGElement
        if (!svg) return
        const svgData = new XMLSerializer().serializeToString(svg)
        const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'qrcode.svg'
        a.click()
        URL.revokeObjectURL(url)
      }
      return
    }

    if (format === 'SVG') {
      // For SVG, we need the SVG element, not canvas
      const svg = document.getElementById('qr-svg') as unknown as SVGSVGElement
      if (!svg) return
      const svgData = new XMLSerializer().serializeToString(svg)
      const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'qrcode.svg'
      a.click()
      URL.revokeObjectURL(url)
      return
    }

    const mimeType = format === 'JPG' ? 'image/jpeg' : (format === 'WEBP' ? 'image/webp' : 'image/png')
    const dataUrl = canvas.toDataURL(mimeType, 1.0)
    const a = document.createElement('a')
    a.href = dataUrl
    a.download = `qrcode.${format.toLowerCase()}`
    a.click()
  }

  const tabs = [
    { id: 'text', icon: FileText, label: t('pages.qrGenerator.tabs.text') },
    { id: 'url', icon: LinkIcon, label: t('pages.qrGenerator.tabs.url') },
    { id: 'wifi', icon: Wifi, label: t('pages.qrGenerator.tabs.wifi') },
    { id: 'vcard', icon: Contact, label: t('pages.qrGenerator.tabs.vcard') },
    { id: 'email', icon: Mail, label: t('pages.qrGenerator.tabs.email') },
    { id: 'phone', icon: Phone, label: t('pages.qrGenerator.tabs.phone') }
  ]

  return (
    <div className="absolute inset-0 flex flex-col md:flex-row min-h-0 min-w-0 bg-bg-base overflow-y-auto md:overflow-hidden w-full custom-scrollbar">
      {/* Left Sidebar - Settings */}
      <div className="flex flex-col w-full md:w-[480px] lg:w-[560px] shrink-0 bg-white dark:bg-bg-surface md:border-r border-border-default z-10 h-auto md:h-full">
        {/* Tabs (Wrapped Pills) */}
        <div className="p-3 sm:p-4 border-b border-border-default bg-transparent shrink-0">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  className={cn(
                    "flex items-center gap-1.5 sm:gap-2 px-3 py-2 text-xs sm:text-sm font-medium transition-all duration-200 rounded-lg border",
                    isActive 
                      ? "border-blue/30 bg-blue/10 text-blue shadow-sm" 
                      : "border-transparent text-secondary hover:text-primary hover:bg-black/5 bg-transparent"
                  )}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Settings Form */}
        <div className="flex-1 overflow-visible md:overflow-y-auto p-4 sm:p-6 custom-scrollbar bg-bg-subtle/50">
          
          {/* Content Inputs */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-primary">{t('pages.qrGenerator.content.' + activeTab)}</h3>
            
            {activeTab === 'text' && (
              <div className="relative">
                <textarea 
                  value={textContent}
                  onChange={(e) => setTextContent(e.target.value)}
                  placeholder={t('pages.qrGenerator.content.textPlaceholder')}
                  className="w-full h-32 p-3 sm:p-4 bg-transparent border border-border-default hover:border-border-strong rounded-xl text-primary text-sm focus:border-blue outline-none resize-none transition-colors"
                />
                <div className="absolute bottom-3 right-3 text-xs text-secondary">{textContent.length} / 1000</div>
              </div>
            )}

            {activeTab === 'url' && (
              <input 
                type="text"
                value={urlContent}
                onChange={(e) => setUrlContent(e.target.value)}
                placeholder={t('pages.qrGenerator.content.urlPlaceholder')}
                className="w-full p-3 sm:p-4 bg-transparent border border-border-default hover:border-border-strong rounded-xl text-primary text-sm focus:border-blue outline-none transition-colors"
              />
            )}

            {activeTab === 'wifi' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-medium text-secondary">{t('pages.qrGenerator.content.wifiSsid')}</label>
                  <input type="text" value={wifi.ssid} onChange={(e) => setWifi({ ...wifi, ssid: e.target.value })} className="w-full p-3 bg-transparent border border-border-default hover:border-border-strong rounded-xl text-primary text-sm focus:border-blue outline-none transition-colors" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-secondary">{t('pages.qrGenerator.content.wifiPassword')}</label>
                  <input type="text" value={wifi.password} onChange={(e) => setWifi({ ...wifi, password: e.target.value })} className="w-full p-3 bg-transparent border border-border-default hover:border-border-strong rounded-xl text-primary text-sm focus:border-blue outline-none transition-colors" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-secondary">{t('pages.qrGenerator.content.wifiEncryption')}</label>
                  <select value={wifi.encryption} onChange={(e) => setWifi({ ...wifi, encryption: e.target.value })} className="w-full p-3 bg-transparent border border-border-default hover:border-border-strong rounded-xl text-primary text-sm focus:border-blue outline-none transition-colors">
                    <option value="WPA">WPA/WPA2</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">None</option>
                  </select>
                </div>
              </div>
            )}

            {activeTab === 'vcard' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input type="text" placeholder={t('pages.qrGenerator.content.vcardName')} value={vcard.name} onChange={(e) => setVcard({ ...vcard, name: e.target.value })} className="w-full p-3 bg-transparent border border-border-default hover:border-border-strong rounded-xl text-primary text-sm focus:border-blue outline-none" />
                <input type="text" placeholder={t('pages.qrGenerator.content.vcardOrg')} value={vcard.org} onChange={(e) => setVcard({ ...vcard, org: e.target.value })} className="w-full p-3 bg-transparent border border-border-default hover:border-border-strong rounded-xl text-primary text-sm focus:border-blue outline-none" />
                <input type="text" placeholder={t('pages.qrGenerator.content.vcardTitle')} value={vcard.title} onChange={(e) => setVcard({ ...vcard, title: e.target.value })} className="w-full p-3 bg-transparent border border-border-default hover:border-border-strong rounded-xl text-primary text-sm focus:border-blue outline-none" />
                <input type="text" placeholder={t('pages.qrGenerator.content.vcardPhone')} value={vcard.phone} onChange={(e) => setVcard({ ...vcard, phone: e.target.value })} className="w-full p-3 bg-transparent border border-border-default hover:border-border-strong rounded-xl text-primary text-sm focus:border-blue outline-none" />
                <input type="text" placeholder={t('pages.qrGenerator.content.vcardEmail')} value={vcard.email} onChange={(e) => setVcard({ ...vcard, email: e.target.value })} className="w-full p-3 bg-transparent border border-border-default hover:border-border-strong rounded-xl text-primary text-sm focus:border-blue outline-none sm:col-span-2" />
                <input type="text" placeholder={t('pages.qrGenerator.content.vcardAddress')} value={vcard.address} onChange={(e) => setVcard({ ...vcard, address: e.target.value })} className="w-full p-3 bg-transparent border border-border-default hover:border-border-strong rounded-xl text-primary text-sm focus:border-blue outline-none sm:col-span-2" />
                <input type="text" placeholder={t('pages.qrGenerator.content.vcardUrl')} value={vcard.url} onChange={(e) => setVcard({ ...vcard, url: e.target.value })} className="w-full p-3 bg-transparent border border-border-default hover:border-border-strong rounded-xl text-primary text-sm focus:border-blue outline-none sm:col-span-2" />
              </div>
            )}

            {activeTab === 'email' && (
              <div className="space-y-4">
                <input type="text" placeholder={t('pages.qrGenerator.content.emailTo')} value={email.to} onChange={(e) => setEmail({ ...email, to: e.target.value })} className="w-full p-3 bg-transparent border border-border-default hover:border-border-strong rounded-xl text-primary text-sm focus:border-blue outline-none" />
                <input type="text" placeholder={t('pages.qrGenerator.content.emailSubject')} value={email.subject} onChange={(e) => setEmail({ ...email, subject: e.target.value })} className="w-full p-3 bg-transparent border border-border-default hover:border-border-strong rounded-xl text-primary text-sm focus:border-blue outline-none" />
                <textarea placeholder={t('pages.qrGenerator.content.emailBody')} value={email.body} onChange={(e) => setEmail({ ...email, body: e.target.value })} className="w-full h-24 p-3 bg-transparent border border-border-default hover:border-border-strong rounded-xl text-primary text-sm focus:border-blue outline-none resize-none" />
              </div>
            )}

            {activeTab === 'phone' && (
              <input type="text" placeholder={t('pages.qrGenerator.content.phoneNum')} value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full p-3 sm:p-4 bg-transparent border border-border-default hover:border-border-strong rounded-xl text-primary text-sm focus:border-blue outline-none transition-colors" />
            )}

          </div>

          <hr className="border-border-default" />

          {/* Style Settings */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-primary">{t('pages.qrGenerator.styles.title')}</h3>
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-secondary">{t('pages.qrGenerator.styles.fgColor')}</label>
                <div className="flex items-center gap-2 p-2 bg-transparent border border-border-default hover:border-border-strong rounded-lg">
                  <input type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)} className="w-6 h-6 rounded cursor-pointer border-none p-0 bg-transparent" />
                  <span className="text-xs font-mono uppercase">{fgColor}</span>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-secondary">{t('pages.qrGenerator.styles.bgColor')}</label>
                <div className="flex items-center gap-2 p-2 bg-transparent border border-border-default hover:border-border-strong rounded-lg">
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-6 h-6 rounded cursor-pointer border-none p-0 bg-transparent" />
                  <span className="text-xs font-mono uppercase">{bgColor}</span>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-secondary">{t('pages.qrGenerator.styles.size')}</label>
                <select value={size} onChange={(e) => setSize(Number(e.target.value))} className="w-full p-2 bg-transparent border border-border-default hover:border-border-strong rounded-lg text-primary text-sm focus:border-blue outline-none h-[42px]">
                  <option value={200}>200 x 200</option>
                  <option value={300}>300 x 300</option>
                  <option value={400}>400 x 400</option>
                  <option value={500}>500 x 500</option>
                  <option value={800}>800 x 800</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-secondary">{t('pages.qrGenerator.styles.errorCorrection')}</label>
                <select value={level} onChange={(e) => setLevel(e.target.value as ErrorCorrectionLevel)} className="w-full p-2 bg-bg-subtle border border-border-strong rounded-lg text-primary text-sm focus:border-blue outline-none h-[42px]">
                  <option value="L">L (7%)</option>
                  <option value="M">M (15%)</option>
                  <option value="Q">Q (25%)</option>
                  <option value="H">H (30%)</option>
                </select>
              </div>
            </div>
          </div>
        </div>
        
        <div className="p-4 sm:p-6 border-t border-border-default bg-white dark:bg-bg-surface shrink-0">
          <button 
            onClick={handleGenerate}
            className="w-full py-3.5 sm:py-4 bg-blue hover:bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue/20 transition-all active:scale-[0.98] flex justify-center items-center gap-2"
          >
            <ImageIcon size={18} />
            {t('pages.qrGenerator.generate')}
          </button>
        </div>
      </div>

      {/* Right Content - Preview */}
      <div 
        ref={previewRef}
        className="flex-none md:flex-1 overflow-visible md:overflow-y-auto p-4 sm:p-6 lg:p-8 custom-scrollbar bg-bg-base flex justify-center items-start pb-20 md:pb-8"
      >
        
        <div className="w-full max-w-xl space-y-4">
          <div className="bg-white dark:bg-bg-surface p-4 sm:p-6 lg:p-8 rounded-2xl border border-border-default shadow-sm space-y-6">
            
            <div className="flex items-center justify-between border-b border-border-default pb-3">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-primary">{t('pages.qrGenerator.preview.title')}</h2>
                <button onClick={() => setShowArticle(true)} className="text-secondary hover:text-blue transition-colors rounded-full hover:bg-blue/10 p-1">
                  <Info size={16} />
                </button>
              </div>
              {generatedContent && (
                <button onClick={handleClear} className="text-sm text-secondary hover:text-red-500 transition-colors flex items-center gap-1">
                  <Trash2 size={14} /> {t('pages.qrGenerator.preview.clear')}
                </button>
              )}
            </div>

            <div className="flex justify-center items-center min-h-[300px] bg-transparent rounded-xl border-2 border-dashed border-border-default p-4 sm:p-8 relative">
              {generatedContent ? (
                <div className="bg-white p-4 rounded-xl shadow-sm border border-border-strong inline-block relative group">
                  {/* We render both SVG and Canvas. Canvas is for JPG/PNG/WEBP downloads, SVG is for SVG download */}
                  <div className="hidden">
                    <QRCodeCanvas 
                      id="qr-canvas"
                      value={generatedContent}
                      size={size}
                      fgColor={fgColor}
                      bgColor={bgColor}
                      level={level}
                      includeMargin={false}
                    />
                  </div>
                  <QRCodeSVG
                    id="qr-svg"
                    value={generatedContent}
                    size={Math.min(size, 250)} // Preview size constrained visually
                    fgColor={fgColor}
                    bgColor={bgColor}
                    level={level}
                    includeMargin={false}
                    className="block transition-transform duration-300"
                  />
                </div>
              ) : (
                <div className="text-center text-secondary flex flex-col items-center opacity-50">
                  <ImageIcon size={48} className="mb-2" />
                  <p className="text-sm font-medium">Wait for generation</p>
                </div>
              )}
            </div>

            {generatedContent && (
              <div className="space-y-3 pt-2">
                <button onClick={() => downloadQR('PNG')} className="w-full py-3 bg-blue hover:bg-blue-600 text-white rounded-xl font-bold shadow-md shadow-blue/20 transition-all flex justify-center items-center gap-2">
                  <Download size={18} />
                  {t('pages.qrGenerator.preview.download')}
                </button>
                <div className="grid grid-cols-4 gap-2">
                  <button onClick={() => downloadQR('PNG')} className="py-2 bg-bg-subtle hover:bg-bg-muted border border-border-strong rounded-lg text-sm font-medium text-primary transition-colors flex justify-center items-center gap-1">
                    PNG <Download size={12} />
                  </button>
                  <button onClick={() => downloadQR('SVG')} className="py-2 bg-bg-subtle hover:bg-bg-muted border border-border-strong rounded-lg text-sm font-medium text-primary transition-colors flex justify-center items-center gap-1">
                    SVG <Download size={12} />
                  </button>
                  <button onClick={() => downloadQR('JPG')} className="py-2 bg-bg-subtle hover:bg-bg-muted border border-border-strong rounded-lg text-sm font-medium text-primary transition-colors flex justify-center items-center gap-1">
                    JPG <Download size={12} />
                  </button>
                  <button onClick={() => downloadQR('WEBP')} className="py-2 bg-bg-subtle hover:bg-bg-muted border border-border-strong rounded-lg text-sm font-medium text-primary transition-colors flex justify-center items-center gap-1">
                    WEBP <Download size={12} />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="bg-blue/5 border border-blue/20 rounded-xl p-4 flex gap-3 text-blue">
            <Info size={18} className="shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold">{t('pages.qrGenerator.preview.tipsTitle')}</h4>
              <p className="text-xs text-blue/80 mt-1">{t('pages.qrGenerator.preview.tipsContent')}</p>
            </div>
          </div>

        </div>

      </div>

      <ToolArticleDialog 
        open={showArticle} 
        onClose={() => setShowArticle(false)} 
        toolKey="qrGenerator" 
      />
    </div>
  )
}
