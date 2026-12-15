"use client";

import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  Upload,
  Trash2,
  Download,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Plus,
  Archive,
  X,
} from "lucide-react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import exifr from "exifr";
import { cn } from "@/utils";
import { ToolArticleDialog, ToolArticleBody } from "@/components/ToolArticleDialog";

interface FileItem {
  id: string;
  file: File;
  preview: string;
  originalSize: number;
  newSize?: number;
  exifData?: Record<string, unknown> | null;
  status: "pending" | "processing" | "done";
  clearedBlob?: Blob;
  exportMime?: string;
}

const MAX_FILES = 50;

const fmtBytes = (b: number) =>
  b >= 1e6 ? `${(b / 1e6).toFixed(2)} MB` : b >= 1e3 ? `${(b / 1e3).toFixed(1)} KB` : `${b} B`;

export default function RemoveMetadata() {
  const { t, i18n } = useTranslation();
  const isZh = i18n.language.startsWith("zh");

  const [files, setFiles] = useState<FileItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isProcessingAll, setIsProcessingAll] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const createdUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    return () => {
      createdUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const activeFile = useMemo(
    () => files.find((f) => f.id === activeId) || files[0] || null,
    [files, activeId]
  );

  const addFiles = useCallback(async (fileList: FileList | File[]) => {
    const valid = Array.from(fileList)
      .filter((f) => f.type.startsWith("image/"))
      .slice(0, MAX_FILES);
    if (!valid.length) return;

    const newItems: FileItem[] = [];
    for (const file of valid) {
      const preview = URL.createObjectURL(file);
      createdUrlsRef.current.add(preview);
      let exifData: Record<string, unknown> | null = null;
      try {
        const parsed = await exifr.parse(file, { tiff: true, exif: true, gps: true, xmp: true });
        if (parsed && Object.keys(parsed).length > 0) exifData = parsed;
      } catch {
        // ignore parse errors
      }
      newItems.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        preview,
        originalSize: file.size,
        exifData,
        status: "pending",
      });
    }

    setFiles((prev) => [...prev, ...newItems].slice(0, MAX_FILES));
    setActiveId((prev) => prev || newItems[0]?.id || null);
  }, []);

  const stripOne = async (item: FileItem): Promise<FileItem> => {
    if (item.status === "done" && item.clearedBlob) return item;
    try {
      const bmp = await createImageBitmap(item.file, { imageOrientation: "from-image" });
      const canvas = document.createElement("canvas");
      canvas.width = bmp.width;
      canvas.height = bmp.height;
      const ctx = canvas.getContext("2d")!;
      const exportMime =
        item.file.type === "image/png"
          ? "image/png"
          : item.file.type === "image/webp"
            ? "image/webp"
            : "image/jpeg";
      if (exportMime === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(bmp, 0, 0);
      bmp.close();

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, exportMime, exportMime === "image/png" ? undefined : 0.95)
      );
      if (!blob) return { ...item, status: "pending" };
      return {
        ...item,
        status: "done",
        clearedBlob: blob,
        exportMime,
        newSize: blob.size,
        exifData: null,
      };
    } catch {
      return { ...item, status: "pending" };
    }
  };

  const handleProcessAll = async () => {
    if (!files.length) return;
    setIsProcessingAll(true);
    try {
      for (const item of files) {
        if (item.status === "done") continue;
        setFiles((prev) =>
          prev.map((f) => (f.id === item.id ? { ...f, status: "processing" } : f))
        );
        const done = await stripOne(item);
        setFiles((prev) => prev.map((f) => (f.id === done.id ? done : f)));
      }
    } finally {
      setIsProcessingAll(false);
    }
  };

  const getExt = (mime?: string) =>
    mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : "jpg";

  const downloadSingle = async (item: FileItem) => {
    let target = item;
    if (target.status !== "done" || !target.clearedBlob) {
      target = await stripOne(item);
      setFiles((prev) => prev.map((f) => (f.id === target.id ? target : f)));
    }
    if (!target.clearedBlob) return;
    const base = target.file.name.replace(/\.[^.]+$/, "");
    saveAs(target.clearedBlob, `${base}_cleaned.${getExt(target.exportMime)}`);
  };

  const downloadZip = async () => {
    setIsProcessingAll(true);
    try {
      const zip = new JSZip();
      const used = new Set<string>();
      for (const item of files) {
        const done = item.status === "done" && item.clearedBlob ? item : await stripOne(item);
        setFiles((prev) => prev.map((f) => (f.id === done.id ? done : f)));
        if (!done.clearedBlob) continue;
        const base = done.file.name.replace(/\.[^.]+$/, "");
        const ext = getExt(done.exportMime);
        let name = `${base}_cleaned.${ext}`;
        let idx = 2;
        while (used.has(name)) name = `${base}_cleaned_${idx++}.${ext}`;
        used.add(name);
        zip.file(name, done.clearedBlob);
      }
      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, `cleaned_images_${files.length}.zip`);
    } finally {
      setIsProcessingAll(false);
    }
  };

  const removeFile = (id: string) => {
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target) {
        URL.revokeObjectURL(target.preview);
        createdUrlsRef.current.delete(target.preview);
      }
      const next = prev.filter((f) => f.id !== id);
      if (activeId === id) setActiveId(next[0]?.id || null);
      return next;
    });
  };

  const clearAll = () => {
    createdUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    createdUrlsRef.current.clear();
    setFiles([]);
    setActiveId(null);
  };

  const allDone = files.length > 0 && files.every((f) => f.status === "done");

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
            {isZh ? "选择或拖入图片清除隐私元数据" : "Select or drop photos to strip metadata"}
          </p>
          <p className="text-[13px] text-secondary mt-1.5">
            {isZh
              ? `一键去除 GPS 定位、相机型号与拍摄时间 · 最多 ${MAX_FILES} 张`
              : `Remove GPS location, camera model & timestamps · Up to ${MAX_FILES}`}
          </p>
        </div>
      </div>

      <div className="w-full max-w-2xl mx-auto px-4 pb-16">
        <ToolArticleBody toolKey="removeMetadata" />
      </div>
    </div>
  );

  const exifEntries = activeFile?.exifData ? Object.entries(activeFile.exifData).slice(0, 16) : [];

  return (
    <div className="flex flex-col flex-1 w-full min-h-0 overflow-hidden bg-bg-base">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files) addFiles(e.target.files);
          e.target.value = "";
        }}
      />

      {/* Mobile Top Strip (h-11) */}
      {activeFile && (
        <div className="md:hidden h-11 shrink-0 px-3 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-2 bg-bg-base">
          <div className="flex items-center gap-2 min-w-0 text-[12px]">
            <span className="font-semibold text-[#1d1d1f] dark:text-white truncate">
              {activeFile.file.name}
            </span>
            <span className="text-secondary shrink-0 tabular-nums">
              {activeFile.status === "done"
                ? isZh
                  ? "已清理"
                  : "Cleaned"
                : `${exifEntries.length} EXIF`}
            </span>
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
              onClick={clearAll}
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
        <aside className="hidden md:flex w-[296px] lg:w-[312px] shrink-0 flex-col border-r border-black/[0.06] dark:border-white/[0.08] bg-bg-base">
          <div className="h-12 px-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between shrink-0">
            <span className="text-[14px] font-semibold text-[#1d1d1f] dark:text-white truncate">
              {t("tools.removeMetadata", isZh ? "清除元数据" : "Remove Metadata")}
            </span>
            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10"
                title={isZh ? "添加图片" : "Add images"}
              >
                <Plus className="w-4 h-4" />
              </button>
              {files.length > 0 && (
                <button
                  type="button"
                  onClick={clearAll}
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

          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            <div className="rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.05] px-3.5 py-3 text-[12px] text-secondary leading-relaxed">
              {isZh
                ? "本地重绘去除 GPS 位置、拍摄设备、快门参数、XMP 与缩略图等全部隐含信息。"
                : "Strips GPS coordinates, camera model, timestamps, and embedded XMP locally in your browser."}
            </div>

            {files.length > 0 && (
              <div className="space-y-2">
                <div className="text-[11.5px] font-medium text-secondary">
                  {isZh ? `待处理队列 (${files.length})` : `Queue (${files.length})`}
                </div>
                <div className="space-y-1.5">
                  {files.map((item) => {
                    const active = item.id === activeFile?.id;
                    return (
                      <div
                        key={item.id}
                        onClick={() => setActiveId(item.id)}
                        className={cn(
                          "p-2 rounded-xl flex items-center gap-2.5 cursor-pointer border transition-colors group",
                          active
                            ? "border-[#1d1d1f] dark:border-white bg-[#f5f5f7] dark:bg-white/[0.08]"
                            : "border-transparent hover:bg-[#f5f5f7]/60 dark:hover:bg-white/[0.04]"
                        )}
                      >
                        <img
                          src={item.preview}
                          alt={item.file.name}
                          className="w-10 h-10 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-[12px] font-medium text-[#1d1d1f] dark:text-white truncate">
                            {item.file.name}
                          </div>
                          <div className="text-[11px] text-secondary flex items-center gap-1.5">
                            {item.status === "done" ? (
                              <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                                {isZh ? "已安全清除" : "Cleaned"}
                              </span>
                            ) : item.exifData ? (
                              <span className="text-amber-700 dark:text-amber-400 font-medium">
                                {Object.keys(item.exifData).length} {isZh ? "项元数据" : "tags"}
                              </span>
                            ) : (
                              <span>{isZh ? "未发现 EXIF" : "No EXIF"}</span>
                            )}
                            <span>· {fmtBytes(item.newSize || item.originalSize)}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFile(item.id);
                          }}
                          className="w-6 h-6 rounded-full flex items-center justify-center text-secondary hover:text-red opacity-0 group-hover:opacity-100"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {files.length > 0 && (
            <div className="p-4 border-t border-black/[0.06] dark:border-white/[0.08] space-y-2 shrink-0">
              <button
                type="button"
                disabled={isProcessingAll || allDone}
                onClick={handleProcessAll}
                className="w-full h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13px] font-semibold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-40"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {isProcessingAll
                    ? isZh
                      ? "清除中..."
                      : "Cleaning..."
                    : allDone
                      ? isZh
                        ? "已全部清除"
                        : "All Cleaned"
                      : isZh
                        ? "一键全部清除"
                        : "Strip All Metadata"}
                </span>
              </button>
              <button
                type="button"
                disabled={isProcessingAll}
                onClick={() =>
                  files.length === 1 && activeFile ? downloadSingle(activeFile) : downloadZip()
                }
                className="w-full h-9 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[12px] font-medium flex items-center justify-center gap-1.5 hover:bg-black/10"
              >
                {files.length > 1 ? <Archive className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
                <span>
                  {files.length > 1
                    ? isZh
                      ? `打包下载 ZIP (${files.length})`
                      : `Download ZIP (${files.length})`
                    : isZh
                      ? "下载净化图片"
                      : "Download Clean Image"}
                </span>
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
              <div className="rounded-3xl bg-white dark:bg-[#1c1c1e] p-4 md:p-5 ring-1 ring-black/[0.06] dark:ring-white/[0.08] space-y-4">
                <div className="rounded-2xl overflow-hidden bg-[#f5f5f7] dark:bg-black/30 max-h-[300px] flex items-center justify-center">
                  <img
                    src={activeFile.preview}
                    alt={activeFile.file.name}
                    className="max-h-[300px] w-auto object-contain"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {activeFile.status === "done" ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 text-[12px] font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {isZh ? "隐私元数据已彻底清除" : "All Metadata Stripped"}
                      </span>
                    ) : activeFile.exifData ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/12 text-amber-800 dark:text-amber-300 text-[12px] font-semibold">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {isZh
                          ? `检测到 ${Object.keys(activeFile.exifData).length} 项隐含元数据`
                          : `${Object.keys(activeFile.exifData).length} metadata tags found`}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-secondary text-[12px] font-medium">
                        {isZh ? "未检测到常见 EXIF（仍可重绘净化）" : "No common EXIF detected"}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadSingle(activeFile)}
                    className="h-8 px-3.5 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[12px] font-semibold flex items-center gap-1.5 hover:opacity-90"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isZh ? "下载此图" : "Download"}</span>
                  </button>
                </div>

                {exifEntries.length > 0 && (
                  <div className="rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.04] divide-y divide-black/[0.05] dark:divide-white/[0.06] overflow-hidden">
                    {exifEntries.map(([k, v]) => (
                      <div key={k} className="px-3.5 py-2 flex items-center justify-between gap-3 text-[12px]">
                        <span className="font-mono text-secondary shrink-0">{k}</span>
                        <span className="font-mono text-[#1d1d1f] dark:text-white truncate text-right">
                          {v instanceof Date ? v.toLocaleString() : typeof v === "object" ? JSON.stringify(v) : String(v)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Fixed-Height Bottom Dock */}
      {activeFile && (
        <div className="md:hidden shrink-0 border-t border-black/[0.08] dark:border-white/[0.08] bg-bg-base px-3 pt-2.5 pb-[max(10px,env(safe-area-inset-bottom))] space-y-2">
          {files.length > 1 && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {files.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setActiveId(item.id)}
                  className={cn(
                    "w-10 h-10 shrink-0 rounded-lg overflow-hidden border-2",
                    item.id === activeFile.id ? "border-[#1d1d1f] dark:border-white" : "border-transparent opacity-70"
                  )}
                >
                  <img src={item.preview} alt={item.file.name} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}
          <div className="flex items-center gap-2 h-11">
            {files.length > 1 && (
              <button
                type="button"
                disabled={isProcessingAll}
                onClick={downloadZip}
                className="h-10 px-3.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[13px] font-medium flex items-center gap-1.5 shrink-0"
              >
                <Archive className="w-3.5 h-3.5" />
                <span>ZIP</span>
              </button>
            )}
            <button
              type="button"
              disabled={isProcessingAll}
              onClick={() => (allDone ? downloadSingle(activeFile) : handleProcessAll())}
              className="flex-1 h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13.5px] font-semibold flex items-center justify-center gap-1.5 disabled:opacity-40"
            >
              {allDone ? <Download className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
              <span>
                {isProcessingAll
                  ? isZh
                    ? "清理中..."
                    : "Cleaning..."
                  : allDone
                    ? isZh
                      ? "下载净化图片"
                      : "Download Clean"
                    : isZh
                      ? "一键清除元数据"
                      : "Strip Metadata"}
              </span>
            </button>
          </div>
        </div>
      )}

      <ToolArticleDialog toolKey="removeMetadata" open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
