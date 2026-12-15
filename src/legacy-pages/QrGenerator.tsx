"use client";

import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { QRCodeSVG, QRCodeCanvas } from "qrcode.react";
import {
  FileText,
  Link as LinkIcon,
  Wifi,
  Contact,
  Mail,
  Phone,
  Download,
  QrCode,
  HelpCircle,
  Trash2,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { cn } from "@/utils";
import { ToolArticleDialog, ToolArticleBody } from "@/components/ToolArticleDialog";

type TabType = "text" | "url" | "wifi" | "vcard" | "email" | "phone";
type ErrorCorrectionLevel = "L" | "M" | "Q" | "H";

const SIZE_OPTIONS = [200, 300, 500, 800];
const LEVEL_OPTIONS: { id: ErrorCorrectionLevel; label: string }[] = [
  { id: "L", label: "L · 7%" },
  { id: "M", label: "M · 15%" },
  { id: "Q", label: "Q · 25%" },
  { id: "H", label: "H · 30%" },
];

export default function QrGenerator() {
  const { t } = useTranslation();
  const [showArticle, setShowArticle] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>("text");
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  // Form states
  const [textContent, setTextContent] = useState("");
  const [urlContent, setUrlContent] = useState("");
  const [wifi, setWifi] = useState({ ssid: "", password: "", encryption: "WPA" });
  const [vcard, setVcard] = useState({
    name: "",
    org: "",
    title: "",
    phone: "",
    email: "",
    address: "",
    url: "",
  });
  const [email, setEmail] = useState({ to: "", subject: "", body: "" });
  const [phone, setPhone] = useState("");

  // Style states
  const [fgColor, setFgColor] = useState("#1d1d1f");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [size, setSize] = useState(300);
  const [level, setLevel] = useState<ErrorCorrectionLevel>("M");

  // Real-time QR content — updates instantaneously as user types!
  const generatedContent = useMemo(() => {
    switch (activeTab) {
      case "text":
        return textContent.trim();
      case "url": {
        const u = urlContent.trim();
        if (!u) return "";
        return /^https?:\/\//i.test(u) ? u : `https://${u}`;
      }
      case "wifi":
        if (!wifi.ssid.trim()) return "";
        return `WIFI:S:${wifi.ssid};T:${wifi.encryption};P:${wifi.password};;`;
      case "vcard":
        if (!vcard.name.trim() && !vcard.phone.trim() && !vcard.email.trim()) return "";
        return `BEGIN:VCARD\nVERSION:3.0\nN:${vcard.name}\nORG:${vcard.org}\nTITLE:${vcard.title}\nTEL:${vcard.phone}\nEMAIL:${vcard.email}\nADR:${vcard.address}\nURL:${vcard.url}\nEND:VCARD`;
      case "email":
        if (!email.to.trim()) return "";
        return `mailto:${email.to}?subject=${encodeURIComponent(email.subject)}&body=${encodeURIComponent(email.body)}`;
      case "phone":
        return phone.trim() ? `tel:${phone.trim()}` : "";
    }
  }, [activeTab, textContent, urlContent, wifi, vcard, email, phone]);

  const handleClear = () => {
    setTextContent("");
    setUrlContent("");
    setWifi({ ssid: "", password: "", encryption: "WPA" });
    setVcard({ name: "", org: "", title: "", phone: "", email: "", address: "", url: "" });
    setEmail({ to: "", subject: "", body: "" });
    setPhone("");
  };

  const downloadQR = (format: "PNG" | "JPG" | "WEBP" | "SVG") => {
    if (!generatedContent) return;
    if (format === "SVG") {
      const svg = document.getElementById("qr-svg") as unknown as SVGSVGElement;
      if (!svg) return;
      const svgData = new XMLSerializer().serializeToString(svg);
      const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "qrcode.svg";
      a.click();
      URL.revokeObjectURL(url);
      return;
    }

    const canvas = document.getElementById("qr-canvas") as HTMLCanvasElement;
    if (!canvas) return;
    const mimeType =
      format === "JPG" ? "image/jpeg" : format === "WEBP" ? "image/webp" : "image/png";
    const dataUrl = canvas.toDataURL(mimeType, 1.0);
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `qrcode.${format.toLowerCase()}`;
    a.click();
  };

  const tabs: { id: TabType; icon: any; label: string }[] = [
    { id: "text", icon: FileText, label: t("pages.qrGenerator.tabs.text") },
    { id: "url", icon: LinkIcon, label: t("pages.qrGenerator.tabs.url") },
    { id: "wifi", icon: Wifi, label: t("pages.qrGenerator.tabs.wifi") },
    { id: "vcard", icon: Contact, label: t("pages.qrGenerator.tabs.vcard") },
    { id: "email", icon: Mail, label: t("pages.qrGenerator.tabs.email") },
    { id: "phone", icon: Phone, label: t("pages.qrGenerator.tabs.phone") },
  ];

  const inputCls =
    "w-full px-3 py-2.5 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06] text-[13px] text-[#1d1d1f] dark:text-white placeholder:text-secondary/60 outline-none focus:ring-2 focus:ring-[#1d1d1f]/20 dark:focus:ring-white/25 transition-all";

  const ContentForm = () => (
    <div className="space-y-2.5">
      {activeTab === "text" && (
        <div className="relative">
          <textarea
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
            placeholder={t("pages.qrGenerator.content.textPlaceholder")}
            className={cn(inputCls, "h-28 resize-none")}
          />
          <span className="absolute bottom-2.5 right-3 text-[11px] tabular-nums text-secondary">
            {textContent.length}/1000
          </span>
        </div>
      )}

      {activeTab === "url" && (
        <input
          type="text"
          value={urlContent}
          onChange={(e) => setUrlContent(e.target.value)}
          placeholder={t("pages.qrGenerator.content.urlPlaceholder")}
          className={inputCls}
        />
      )}

      {activeTab === "wifi" && (
        <div className="space-y-2.5">
          <input
            type="text"
            placeholder={t("pages.qrGenerator.content.wifiSsid")}
            value={wifi.ssid}
            onChange={(e) => setWifi({ ...wifi, ssid: e.target.value })}
            className={inputCls}
          />
          <input
            type="text"
            placeholder={t("pages.qrGenerator.content.wifiPassword")}
            value={wifi.password}
            onChange={(e) => setWifi({ ...wifi, password: e.target.value })}
            className={inputCls}
          />
          <select
            value={wifi.encryption}
            onChange={(e) => setWifi({ ...wifi, encryption: e.target.value })}
            className={inputCls}
          >
            <option value="WPA">WPA/WPA2</option>
            <option value="WEP">WEP</option>
            <option value="nopass">无密码</option>
          </select>
        </div>
      )}

      {activeTab === "vcard" && (
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            placeholder={t("pages.qrGenerator.content.vcardName")}
            value={vcard.name}
            onChange={(e) => setVcard({ ...vcard, name: e.target.value })}
            className={inputCls}
          />
          <input
            type="text"
            placeholder={t("pages.qrGenerator.content.vcardOrg")}
            value={vcard.org}
            onChange={(e) => setVcard({ ...vcard, org: e.target.value })}
            className={inputCls}
          />
          <input
            type="text"
            placeholder={t("pages.qrGenerator.content.vcardPhone")}
            value={vcard.phone}
            onChange={(e) => setVcard({ ...vcard, phone: e.target.value })}
            className={inputCls}
          />
          <input
            type="text"
            placeholder={t("pages.qrGenerator.content.vcardTitle")}
            value={vcard.title}
            onChange={(e) => setVcard({ ...vcard, title: e.target.value })}
            className={inputCls}
          />
          <input
            type="text"
            placeholder={t("pages.qrGenerator.content.vcardEmail")}
            value={vcard.email}
            onChange={(e) => setVcard({ ...vcard, email: e.target.value })}
            className={cn(inputCls, "col-span-2")}
          />
          <input
            type="text"
            placeholder={t("pages.qrGenerator.content.vcardUrl")}
            value={vcard.url}
            onChange={(e) => setVcard({ ...vcard, url: e.target.value })}
            className={cn(inputCls, "col-span-2")}
          />
        </div>
      )}

      {activeTab === "email" && (
        <div className="space-y-2.5">
          <input
            type="text"
            placeholder={t("pages.qrGenerator.content.emailTo")}
            value={email.to}
            onChange={(e) => setEmail({ ...email, to: e.target.value })}
            className={inputCls}
          />
          <input
            type="text"
            placeholder={t("pages.qrGenerator.content.emailSubject")}
            value={email.subject}
            onChange={(e) => setEmail({ ...email, subject: e.target.value })}
            className={inputCls}
          />
          <textarea
            placeholder={t("pages.qrGenerator.content.emailBody")}
            value={email.body}
            onChange={(e) => setEmail({ ...email, body: e.target.value })}
            className={cn(inputCls, "h-20 resize-none")}
          />
        </div>
      )}

      {activeTab === "phone" && (
        <input
          type="text"
          placeholder={t("pages.qrGenerator.content.phoneNum")}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className={inputCls}
        />
      )}
    </div>
  );

  const StylePanel = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5">
        <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06] cursor-pointer">
          <input
            type="color"
            value={fgColor}
            onChange={(e) => setFgColor(e.target.value)}
            className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
          />
          <div className="min-w-0">
            <div className="text-[10.5px] text-secondary">{t("pages.qrGenerator.styles.fgColor")}</div>
            <div className="text-[11.5px] font-mono font-medium uppercase">{fgColor}</div>
          </div>
        </label>
        <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06] cursor-pointer">
          <input
            type="color"
            value={bgColor}
            onChange={(e) => setBgColor(e.target.value)}
            className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
          />
          <div className="min-w-0">
            <div className="text-[10.5px] text-secondary">{t("pages.qrGenerator.styles.bgColor")}</div>
            <div className="text-[11.5px] font-mono font-medium uppercase">{bgColor}</div>
          </div>
        </label>
      </div>

      <div className="space-y-1.5">
        <span className="text-[11.5px] font-medium text-secondary">
          {t("pages.qrGenerator.styles.size")} ({size}px)
        </span>
        <div className="grid grid-cols-4 gap-1.5">
          {SIZE_OPTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSize(s)}
              className={cn(
                "h-8 rounded-xl text-[12px] font-medium tabular-nums transition-colors",
                size === s
                  ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                  : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary hover:text-primary"
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <span className="text-[11.5px] font-medium text-secondary">
          {t("pages.qrGenerator.styles.errorCorrection")}
        </span>
        <div className="grid grid-cols-4 gap-1.5">
          {LEVEL_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setLevel(opt.id)}
              className={cn(
                "h-8 rounded-xl text-[11.5px] font-medium transition-colors",
                level === opt.id
                  ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                  : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary hover:text-primary"
              )}
            >
              {opt.id}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden bg-bg-base w-full">
      {/* Hidden High-Res Canvas for PNG/JPG/WebP export */}
      {generatedContent && (
        <div className="hidden">
          <QRCodeCanvas
            id="qr-canvas"
            value={generatedContent}
            size={size}
            fgColor={fgColor}
            bgColor={bgColor}
            level={level}
            includeMargin
          />
        </div>
      )}

      {/* LEFT Desktop Apple macOS Inspector */}
      <aside className="hidden md:flex w-[296px] lg:w-[312px] shrink-0 flex-col border-r border-black/[0.06] dark:border-white/[0.08] bg-bg-base">
        <div className="h-12 px-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between shrink-0">
          <span className="text-[14px] font-semibold text-[#1d1d1f] dark:text-white truncate">
            {t("tools.qrGenerator", "二维码生成")}
          </span>
          <div className="flex items-center gap-0.5 shrink-0">
            {generatedContent && (
              <button
                type="button"
                onClick={handleClear}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-red hover:bg-black/5 dark:hover:bg-white/10"
                title={t("pages.qrGenerator.preview.clear")}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowArticle(true)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10"
              title="Help"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
          {/* Type Pills */}
          <div className="grid grid-cols-3 gap-1.5">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "h-8 px-2 rounded-xl text-[12px] font-medium flex items-center justify-center gap-1.5 transition-colors",
                    active
                      ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                      : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary hover:text-primary"
                  )}
                >
                  <Icon size={13} />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <ContentForm />

          <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-4">
            <StylePanel />
          </div>
        </div>

        {generatedContent && (
          <div className="p-4 border-t border-black/[0.06] dark:border-white/[0.08] space-y-2 shrink-0">
            <button
              type="button"
              onClick={() => downloadQR("PNG")}
              className="w-full h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13px] font-semibold flex items-center justify-center gap-2 hover:opacity-90"
            >
              <Download className="w-4 h-4" />
              <span>{t("pages.qrGenerator.preview.download")} (PNG)</span>
            </button>
            <div className="grid grid-cols-3 gap-1.5">
              {(["SVG", "JPG", "WEBP"] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => downloadQR(fmt)}
                  className="h-8 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[11.5px] font-medium text-[#1d1d1f] dark:text-white hover:bg-black/10"
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>
        )}
      </aside>

      {/* RIGHT Main Preview Stage + Mobile Responsive Flow */}
      <div className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden bg-bg-base">
        {/* Mobile Top Bar */}
        <div className="md:hidden h-11 shrink-0 px-3 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between bg-bg-base">
          <span className="text-[13px] font-semibold text-[#1d1d1f] dark:text-white">
            {t("tools.qrGenerator", "二维码生成")}
          </span>
          <div className="flex items-center gap-0.5">
            {generatedContent && (
              <button
                type="button"
                onClick={handleClear}
                className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-red"
                aria-label="Clear"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowArticle(true)}
              className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-primary"
              aria-label="Help"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pt-6 pb-16 sm:pt-10 bg-bg-base">
          <div className="w-full max-w-2xl mx-auto space-y-6">
            {/* Mobile Inline Type + Input Form */}
            <div className="md:hidden space-y-3">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "h-8 px-3 rounded-full text-[12px] font-medium shrink-0 flex items-center gap-1.5 transition-colors",
                        active
                          ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                          : "bg-[#f5f5f7] dark:bg-white/[0.08] text-secondary"
                      )}
                    >
                      <Icon size={13} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
              <ContentForm />
            </div>

            {/* Live QR Preview Card (Pixel-aligned max-w-2xl) */}
            {generatedContent ? (
              <div className="rounded-[24px] bg-[#f5f5f7] dark:bg-white/[0.05] p-6 sm:p-10 flex flex-col items-center justify-center text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.05)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
                <div
                  className="p-4 rounded-2xl shadow-sm ring-1 ring-black/[0.06]"
                  style={{ backgroundColor: bgColor }}
                >
                  <QRCodeSVG
                    id="qr-svg"
                    value={generatedContent}
                    size={220}
                    fgColor={fgColor}
                    bgColor={bgColor}
                    level={level}
                    includeMargin={false}
                    className="block"
                  />
                </div>
                <div className="mt-4 text-[12px] text-secondary tabular-nums">
                  {size} × {size} px · 容错 {level}
                </div>
              </div>
            ) : (
              <div className="rounded-[24px] bg-[#f5f5f7] dark:bg-white/[0.05] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.05)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] py-14 sm:py-16 px-6 flex flex-col items-center justify-center text-center">
                <div className="w-12 h-12 rounded-[14px] bg-[#1d1d1f]/8 dark:bg-white/10 text-primary flex items-center justify-center mb-4">
                  <QrCode size={22} strokeWidth={1.85} />
                </div>
                <div className="text-[16px] font-semibold text-primary tracking-[-0.015em] mb-1">
                  {t("pages.qrGenerator.empty.title", "输入内容实时生成二维码")}
                </div>
                <div className="text-[12.5px] text-secondary max-w-sm">
                  {t("pages.qrGenerator.empty.desc", "支持网址、文本、Wi-Fi 与电子名片，本地生成高清 PNG / SVG")}
                </div>
              </div>
            )}

            <ToolArticleBody toolKey="qrGenerator" />
          </div>
        </div>

        {/* Mobile Fixed-Height Bottom Dock */}
        <div className="md:hidden shrink-0 border-t border-black/[0.08] dark:border-white/[0.08] bg-bg-base px-3 pt-2.5 pb-[max(10px,env(safe-area-inset-bottom))]">
          <div className="flex items-center gap-2 h-11">
            <button
              type="button"
              onClick={() => setMobileSheetOpen(true)}
              className="h-10 px-3.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[13px] font-medium flex items-center gap-1.5 shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>样式</span>
            </button>
            <button
              type="button"
              disabled={!generatedContent}
              onClick={() => downloadQR("PNG")}
              className="flex-1 h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13.5px] font-semibold flex items-center justify-center gap-1.5 disabled:opacity-40"
            >
              <Download className="w-4 h-4" />
              <span>{t("pages.qrGenerator.preview.download")}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Solid Opaque Style & Format Sheet */}
      {mobileSheetOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/45 flex items-end"
          onClick={() => setMobileSheetOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-white dark:bg-[#1c1c1e] text-[#1d1d1f] dark:text-white shadow-[0_-8px_32px_rgba(0,0,0,0.2)] px-5 pt-4 pb-[max(20px,env(safe-area-inset-bottom))] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-[14px] font-semibold">样式与导出格式</span>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                className="w-8 h-8 rounded-full bg-[#f5f5f7] dark:bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <StylePanel />
            {generatedContent && (
              <div className="grid grid-cols-4 gap-2 pt-2 border-t border-black/[0.06] dark:border-white/[0.08]">
                {(["PNG", "SVG", "JPG", "WEBP"] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => {
                      downloadQR(fmt);
                      setMobileSheetOpen(false);
                    }}
                    className="h-9 rounded-full bg-[#f5f5f7] dark:bg-white/10 text-[12px] font-semibold"
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <ToolArticleDialog open={showArticle} onClose={() => setShowArticle(false)} toolKey="qrGenerator" />
    </div>
  );
}
