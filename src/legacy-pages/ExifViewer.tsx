"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  Upload,
  Trash2,
  Plus,
  HelpCircle,
  Download,
  Copy,
  Check,
  MapPin,
  ShieldAlert,
  X,
} from "lucide-react";
import exifr from "exifr";
import { cn } from "@/utils";
import { saveAs } from "file-saver";
import { ToolArticleDialog, ToolArticleBody } from "@/components/ToolArticleDialog";

type ExifData = Record<string, unknown>;
type TabKey = "all" | "camera" | "gps" | "params" | "time" | "lens" | "image";

interface ExifFile {
  id: string;
  file: File;
  url: string;
  data: ExifData | null;
  status: "pending" | "success" | "error";
}

const TABS: { key: TabKey; labelKey: string; zh: string; en: string }[] = [
  { key: "all", labelKey: "pages.exif.tabAll", zh: "全部", en: "All" },
  { key: "camera", labelKey: "pages.exif.tabCamera", zh: "相机", en: "Camera" },
  { key: "gps", labelKey: "pages.exif.tabGps", zh: "GPS 位置", en: "GPS" },
  { key: "params", labelKey: "pages.exif.tabParams", zh: "拍摄参数", en: "Params" },
  { key: "time", labelKey: "pages.exif.tabTime", zh: "时间", en: "Time" },
  { key: "lens", labelKey: "pages.exif.tabLens", zh: "镜头", en: "Lens" },
  { key: "image", labelKey: "pages.exif.tabImage", zh: "图像", en: "Image" },
];

const fmtBytes = (b: number) =>
  b >= 1e6 ? `${(b / 1e6).toFixed(2)} MB` : b >= 1e3 ? `${(b / 1e3).toFixed(1)} KB` : `${b} B`;

export default function ExifViewer() {
  const { t, i18n } = useTranslation();
  const isZh = i18n.language.startsWith("zh");

  const [files, setFiles] = useState<ExifFile[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>("all");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const taskUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    return () => {
      taskUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const addFiles = async (fileList: FileList | File[]) => {
    const selectedFiles = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (!selectedFiles.length) return;

    const newFiles: ExifFile[] = selectedFiles.map((f) => {
      const url = URL.createObjectURL(f);
      taskUrlsRef.current.add(url);
      return {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file: f,
        url,
        data: null,
        status: "pending",
      };
    });

    setFiles((prev) => [...prev, ...newFiles]);
    const currentActiveId = activeId || newFiles[0].id;
    if (!activeId) setActiveId(currentActiveId);

    for (const item of newFiles) {
      try {
        const parsed = await exifr.parse(item.file, {
          tiff: true,
          xmp: true,
          icc: true,
          iptc: true,
          exif: true,
          gps: true,
        });
        setFiles((prev) =>
          prev.map((f) => (f.id === item.id ? { ...f, data: parsed || {}, status: "success" } : f))
        );
        if (currentActiveId === item.id) {
          if (parsed?.latitude) setActiveTab("gps");
          else if (parsed?.Make || parsed?.Model) setActiveTab("camera");
          else setActiveTab("all");
        }
      } catch {
        setFiles((prev) =>
          prev.map((f) => (f.id === item.id ? { ...f, data: {}, status: "error" } : f))
        );
      }
    }
  };

  const removeFile = (id: string) => {
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target) {
        URL.revokeObjectURL(target.url);
        taskUrlsRef.current.delete(target.url);
      }
      const next = prev.filter((f) => f.id !== id);
      if (activeId === id) setActiveId(next[0]?.id || null);
      return next;
    });
  };

  const handleClear = () => {
    taskUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    taskUrlsRef.current.clear();
    setFiles([]);
    setActiveId(null);
  };

  const activeFile = useMemo(
    () => files.find((f) => f.id === activeId) || files[0] || null,
    [files, activeId]
  );

  const exportJSON = () => {
    if (!activeFile?.data) return;
    const blob = new Blob([JSON.stringify(activeFile.data, null, 2)], {
      type: "application/json",
    });
    const fileName = activeFile.file.name.replace(/\.[^.]+$/, "") || "image";
    saveAs(blob, `${fileName}_exif.json`);
  };

  const exportCSV = () => {
    if (!activeFile?.data) return;
    let csv = "Key,Value\n";
    Object.entries(activeFile.data).forEach(([k, v]) => {
      const val = v instanceof Date ? v.toISOString() : String(v);
      csv += `"${k}","${val.replace(/"/g, '""')}"\n`;
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const fileName = activeFile.file.name.replace(/\.[^.]+$/, "") || "image";
    saveAs(blob, `${fileName}_exif.csv`);
  };

  const copyValue = async (val: string, key: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // ignore
    }
  };

  const getTabKeys = (tab: TabKey): string[] => {
    switch (tab) {
      case "camera":
        return [
          "Make",
          "Model",
          "Software",
          "HostComputer",
          "SerialNumber",
          "CameraSerialNumber",
          "DroneModel",
          "DroneSerialNumber",
          "LensInfo",
        ];
      case "lens":
        return ["Lens", "LensModel", "LensMake", "FocalLengthIn35mmFormat", "MaxApertureValue"];
      case "params":
        return [
          "FNumber",
          "ExposureTime",
          "ISO",
          "FocalLength",
          "Flash",
          "WhiteBalance",
          "ExposureProgram",
          "MeteringMode",
          "ColorSpace",
          "ExposureCompensation",
          "ShutterSpeedValue",
          "ApertureValue",
          "LightSource",
          "ExposureMode",
          "DigitalZoomRatio",
          "SceneCaptureType",
          "GainControl",
          "Contrast",
          "Saturation",
          "Sharpness",
        ];
      case "time":
        return ["DateTimeOriginal", "CreateDate", "ModifyDate", "OffsetTime"];
      case "gps":
        return [
          "latitude",
          "longitude",
          "GPSLatitude",
          "GPSLongitude",
          "GPSAltitude",
          "GPSDateStamp",
          "GPSStatus",
          "AbsoluteAltitude",
          "RelativeAltitude",
          "GPSLatitudeRef",
          "GPSLongitudeRef",
        ];
      case "image":
        return [
          "ImageWidth",
          "ImageHeight",
          "ExifImageWidth",
          "ExifImageHeight",
          "Orientation",
          "ResolutionUnit",
          "XResolution",
          "YResolution",
          "format",
          "ImageDescription",
        ];
      case "all":
      default:
        return Object.keys(activeFile?.data || {});
    }
  };

  const totalTags = activeFile?.data ? Object.keys(activeFile.data).length : 0;
  const hasGps = Boolean(
    activeFile?.data &&
      (activeFile.data.latitude !== undefined || activeFile.data.GPSLatitude !== undefined)
  );
  const visibleKeys = activeFile?.data
    ? getTabKeys(activeTab).filter((k) => activeFile.data![k] !== undefined)
    : [];

  const emptyStage = (
    <div className="flex flex-col flex-1 w-full min-h-0 overflow-y-auto bg-bg-base">
      <div className="w-full max-w-2xl mx-auto px-4 pt-8 pb-6 sm:pt-12">
        <div
          role="button"
          tabIndex={0}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files) addFiles(e.dataTransfer.files);
          }}
          className={cn(
            "w-full min-h-[240px] sm:min-h-[280px] rounded-3xl flex flex-col items-center justify-center p-8 text-center cursor-pointer transition-all select-none border",
            isDragging
              ? "border-[#1d1d1f] dark:border-white bg-neutral-100/90 dark:bg-white/10 scale-[1.005]"
              : "border-black/10 dark:border-white/10 bg-[#f5f5f7]/80 dark:bg-white/[0.04] hover:bg-[#f5f5f7] dark:hover:bg-white/[0.06]"
          )}
        >
          <div className="w-12 h-12 rounded-2xl bg-white dark:bg-white/10 shadow-sm ring-1 ring-black/5 dark:ring-white/10 flex items-center justify-center mb-4">
            <Upload className="w-5 h-5 text-[#1d1d1f] dark:text-white" />
          </div>
          <p className="text-[17px] font-semibold tracking-tight text-[#1d1d1f] dark:text-white">
            {isZh ? "选择或拖入照片查看 EXIF" : "Select or drop photos to inspect EXIF"}
          </p>
          <p className="text-[13px] text-secondary mt-1.5">
            {isZh
              ? "JPG · PNG · WebP · HEIC · TIFF · 读取相机、镜头、快门与 GPS"
              : "JPG · PNG · WebP · HEIC · TIFF · Camera, lens, shutter & GPS"}
          </p>
        </div>
      </div>

      <div className="w-full max-w-2xl mx-auto px-4 pb-16">
        <ToolArticleBody toolKey="exif" />
      </div>
    </div>
  );

  return (
    <div className="flex flex-col flex-1 w-full min-h-0 overflow-hidden bg-bg-base">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.heic,.heif,.tiff,.tif"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files) addFiles(e.target.files);
          e.target.value = "";
        }}
      />

      {/* Mobile Top Strip (h-11, only when file loaded) */}
      {activeFile && (
        <div className="md:hidden h-11 shrink-0 px-3 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-2 bg-bg-base">
          <div className="flex items-center gap-2 min-w-0 text-[12px]">
            <span className="font-semibold text-[#1d1d1f] dark:text-white truncate">
              {activeFile.file.name}
            </span>
            <span className="text-secondary shrink-0 tabular-nums">{totalTags} 项</span>
          </div>
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-primary"
              aria-label={isZh ? "添加图片" : "Add"}
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-red"
              aria-label={isZh ? "清空" : "Clear"}
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-primary"
              aria-label={t("pages.convert.help")}
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main 2-Column Layout (LEFT Inspector always visible on md+) */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
        {/* LEFT Desktop Inspector */}
        <aside className="hidden md:flex w-[296px] lg:w-[312px] shrink-0 flex-col border-r border-black/[0.06] dark:border-white/[0.08] bg-bg-base">
          <div className="h-12 px-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between shrink-0">
            <span className="text-[14px] font-semibold text-[#1d1d1f] dark:text-white truncate">
              {activeFile?.file.name || t("tools.exifViewer", isZh ? "EXIF 查看器" : "EXIF Viewer")}
            </span>
            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10"
                title={isZh ? "添加图片" : "Add photos"}
              >
                <Plus className="w-4 h-4" />
              </button>
              {files.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-red hover:bg-black/5 dark:hover:bg-white/10"
                  title={isZh ? "清空" : "Clear"}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setHelpOpen(true)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10"
                title={t("pages.convert.help")}
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
            {activeFile && (
              <div className="rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.05] p-3 space-y-3">
                <div className="aspect-video rounded-xl overflow-hidden bg-black/5 dark:bg-black/30 flex items-center justify-center">
                  <img
                    src={activeFile.url}
                    alt={activeFile.file.name}
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
                <div className="flex items-center justify-between text-[11.5px] tabular-nums">
                  <span className="text-secondary">{fmtBytes(activeFile.file.size)}</span>
                  <span className="font-semibold text-[#1d1d1f] dark:text-white">
                    {totalTags} {isZh ? "项元数据" : "tags"}
                  </span>
                </div>
              </div>
            )}

            {/* Category Filter */}
            <div className="space-y-2">
              <span className="text-[12px] font-medium text-secondary">
                {isZh ? "信息分类" : "Categories"}
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {TABS.map((tb) => {
                  const active = activeTab === tb.key;
                  const count = activeFile?.data
                    ? getTabKeys(tb.key).filter((k) => activeFile.data![k] !== undefined).length
                    : 0;
                  return (
                    <button
                      key={tb.key}
                      type="button"
                      onClick={() => setActiveTab(tb.key)}
                      className={cn(
                        "h-8 px-2.5 rounded-xl text-[12px] font-medium flex items-center justify-between transition-colors",
                        active
                          ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                          : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary hover:text-primary"
                      )}
                    >
                      <span className="truncate">{isZh ? tb.zh : tb.en}</span>
                      {activeFile && (
                        <span className={cn("text-[10.5px] tabular-nums", active ? "opacity-75" : "opacity-60")}>
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* GPS Privacy Warning */}
            {hasGps && (
              <div className="rounded-2xl bg-amber-500/10 text-amber-800 dark:text-amber-300 px-3.5 py-3 text-[11.5px] leading-relaxed flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  {isZh
                    ? "检测到 GPS 拍摄坐标！公开分享前建议使用「清除元数据」去除定位信息。"
                    : "GPS coordinates detected! Consider stripping metadata before sharing publicly."}
                </span>
              </div>
            )}

            {/* Multi-file Thumbnails */}
            {files.length > 1 && (
              <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-3 space-y-2">
                <div className="text-[11.5px] text-secondary">
                  {isZh ? `共 ${files.length} 张` : `${files.length} files`}
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {files.map((f) => (
                    <div
                      key={f.id}
                      onClick={() => setActiveId(f.id)}
                      className={cn(
                        "relative aspect-square rounded-lg overflow-hidden cursor-pointer border-2 group",
                        f.id === activeFile?.id
                          ? "border-[#1d1d1f] dark:border-white"
                          : "border-transparent opacity-75 hover:opacity-100"
                      )}
                    >
                      <img src={f.url} alt={f.file.name} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFile(f.id);
                        }}
                        className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {activeFile && (
            <div className="p-4 border-t border-black/[0.06] dark:border-white/[0.08] space-y-2 shrink-0">
              <button
                type="button"
                disabled={!totalTags}
                onClick={exportJSON}
                className="w-full h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13px] font-semibold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-40"
              >
                <Download className="w-4 h-4" />
                <span>{t("pages.exif.exportJson")}</span>
              </button>
              <button
                type="button"
                disabled={!totalTags}
                onClick={exportCSV}
                className="w-full h-9 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[12px] font-medium flex items-center justify-center gap-1.5 hover:bg-black/10 disabled:opacity-40"
              >
                <span>{t("pages.exif.exportCsv")}</span>
              </button>
            </div>
          )}
        </aside>

        {/* RIGHT Main Stage */}
        {!activeFile ? (
          emptyStage
        ) : (
          <div className="flex-1 min-h-0 overflow-y-auto bg-[#f5f5f7] dark:bg-[#121214] p-4 md:p-6">
            <div className="max-w-3xl mx-auto space-y-4">
              {/* Mobile Image Preview Card */}
              <div className="md:hidden rounded-2xl bg-white dark:bg-[#1c1c1e] p-3 flex items-center gap-3 ring-1 ring-black/[0.06] dark:ring-white/[0.08]">
                <img
                  src={activeFile.url}
                  alt={activeFile.file.name}
                  className="w-14 h-14 rounded-xl object-cover shrink-0 bg-black/5"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-semibold text-[#1d1d1f] dark:text-white truncate">
                    {activeFile.file.name}
                  </div>
                  <div className="text-[11.5px] text-secondary tabular-nums mt-0.5">
                    {fmtBytes(activeFile.file.size)} · {totalTags} {isZh ? "项元数据" : "tags"}
                  </div>
                </div>
              </div>

              {visibleKeys.length === 0 ? (
                <div className="rounded-3xl bg-white dark:bg-[#1c1c1e] p-10 text-center ring-1 ring-black/[0.06] dark:ring-white/[0.08]">
                  <p className="text-[14px] font-medium text-[#1d1d1f] dark:text-white">
                    {t("pages.exif.noData")}
                  </p>
                  <p className="text-[12px] text-secondary mt-1.5">
                    {isZh
                      ? "该图片当前分类下未包含 EXIF 字段，或原图已被社交媒体/截图工具清除元数据。"
                      : "No EXIF tags found in this category, or metadata was stripped before upload."}
                  </p>
                </div>
              ) : (
                <div className="rounded-3xl bg-white dark:bg-[#1c1c1e] ring-1 ring-black/[0.06] dark:ring-white/[0.08] overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                  {visibleKeys.map((k) => {
                    const raw = activeFile.data![k];
                    const val =
                      raw instanceof Date
                        ? raw.toLocaleString()
                        : typeof raw === "object"
                          ? JSON.stringify(raw)
                          : String(raw);
                    return (
                      <div
                        key={k}
                        className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-black/[0.015] dark:hover:bg-white/[0.02]"
                      >
                        <div className="min-w-0 w-[140px] sm:w-[190px] shrink-0">
                          <div className="text-[12.5px] font-medium text-[#1d1d1f] dark:text-white truncate">
                            {t(`pages.exif.tags.${k}`, k)}
                          </div>
                          <div className="text-[10.5px] font-mono text-secondary/75 truncate">{k}</div>
                        </div>
                        <div className="flex-1 min-w-0 flex items-center justify-end gap-2">
                          <span className="text-[12.5px] font-mono text-[#1d1d1f] dark:text-white break-all text-right">
                            {val}
                          </span>
                          {k === "latitude" && activeFile.data!["longitude"] !== undefined && (
                            <a
                              href={`https://www.google.com/maps?q=${activeFile.data!["latitude"]},${activeFile.data!["longitude"]}`}
                              target="_blank"
                              rel="noreferrer"
                              className="h-7 px-2.5 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[11px] font-medium flex items-center gap-1 shrink-0"
                            >
                              <MapPin className="w-3 h-3" />
                              <span>{isZh ? "地图" : "Map"}</span>
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => copyValue(val, k)}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary shrink-0"
                            aria-label="Copy"
                          >
                            {copiedKey === k ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Fixed-Height Bottom Dock (0px jitter!) */}
      {activeFile && (
        <div className="md:hidden shrink-0 border-t border-black/[0.08] dark:border-white/[0.08] bg-bg-base px-3 pt-2.5 pb-[max(10px,env(safe-area-inset-bottom))] space-y-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar h-9">
            {TABS.map((tb) => (
              <button
                key={tb.key}
                type="button"
                onClick={() => setActiveTab(tb.key)}
                className={cn(
                  "h-8 px-3.5 rounded-full text-[12.5px] font-medium shrink-0 transition-colors",
                  activeTab === tb.key
                    ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                    : "bg-[#f5f5f7] dark:bg-white/[0.08] text-secondary"
                )}
              >
                {isZh ? tb.zh : tb.en}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 h-11">
            <button
              type="button"
              disabled={!totalTags}
              onClick={exportCSV}
              className="h-10 px-4 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[13px] font-medium shrink-0 disabled:opacity-40"
            >
              CSV
            </button>
            <button
              type="button"
              disabled={!totalTags}
              onClick={exportJSON}
              className="flex-1 h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13.5px] font-semibold flex items-center justify-center gap-1.5 disabled:opacity-40"
            >
              <Download className="w-4 h-4" />
              <span>{t("pages.exif.exportJson")}</span>
            </button>
          </div>
        </div>
      )}

      <ToolArticleDialog toolKey="exif" open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
