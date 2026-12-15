"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useDropzone } from "react-dropzone";
import {
  X,
  Copy,
  Check,
  CheckCircle2,
  History,
  Trash2,
  Link,
  Wifi,
  FileText,
  HelpCircle,
  ScanLine,
  AlertTriangle,
  User,
  Plus,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/utils";
import jsQR from "jsqr";
import { ToolArticleDialog, ToolArticleBody } from "@/components/ToolArticleDialog";

interface DecodedResult {
  id: string;
  content: string;
  type: "url" | "wifi" | "text" | "contact";
  timestamp: number;
  thumbnail?: string;
}

interface DecodeTask {
  id: string;
  url: string;
  isDecoding: boolean;
  result: DecodedResult | null;
  error: string | null;
}

const classifyContent = (content: string): DecodedResult["type"] => {
  if (/^https?:\/\//i.test(content)) return "url";
  if (content.toUpperCase().startsWith("WIFI:")) return "wifi";
  if (content.toUpperCase().startsWith("BEGIN:VCARD")) return "contact";
  return "text";
};

export default function QrDecoder() {
  const { t } = useTranslation();

  const [tasks, setTasks] = useState<DecodeTask[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [history, setHistory] = useState<DecodedResult[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showArticle, setShowArticle] = useState(false);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const taskUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    try {
      const saved = localStorage.getItem("qr-decoder-history");
      if (saved) setHistory(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    return () => {
      taskUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const addToHistory = useCallback((result: DecodedResult) => {
    setHistory((prev) => {
      const filtered = prev.filter((item) => item.content !== result.content);
      const next = [result, ...filtered].slice(0, 12);
      try {
        localStorage.setItem("qr-decoder-history", JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const decodeFile = useCallback(
    async (file: File) => {
      const url = URL.createObjectURL(file);
      taskUrlsRef.current.add(url);
      const taskId = Math.random().toString(36).substring(2, 9);

      setTasks((prev) => [
        ...prev,
        { id: taskId, url, isDecoding: true, result: null, error: null },
      ]);

      try {
        const result = await new Promise<string | null>((resolve) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement("canvas");
            const MAX_DIM = 1600;
            let w = img.width;
            let h = img.height;
            if (w > MAX_DIM || h > MAX_DIM) {
              const ratio = Math.min(MAX_DIM / w, MAX_DIM / h);
              w = Math.floor(w * ratio);
              h = Math.floor(h * ratio);
            }
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d", { willReadFrequently: true });
            if (!ctx) return resolve(null);
            ctx.drawImage(img, 0, 0, w, h);
            const imageData = ctx.getImageData(0, 0, w, h);
            const code = jsQR(imageData.data, imageData.width, imageData.height, {
              inversionAttempts: "attemptBoth",
            });
            resolve(code ? code.data : null);
          };
          img.onerror = () => resolve(null);
          img.src = url;
        });

        if (result) {
          let thumbnail = url;
          try {
            const canvas = document.createElement("canvas");
            canvas.width = 96;
            canvas.height = 96;
            const ctx = canvas.getContext("2d");
            if (ctx) {
              const img = new Image();
              await new Promise((res) => {
                img.onload = res;
                img.src = url;
              });
              const size = Math.min(img.width, img.height);
              ctx.drawImage(
                img,
                (img.width - size) / 2,
                (img.height - size) / 2,
                size,
                size,
                0,
                0,
                96,
                96
              );
              thumbnail = canvas.toDataURL("image/jpeg", 0.8);
            }
          } catch {
            // ignore thumbnail error
          }

          const decoded: DecodedResult = {
            id: Math.random().toString(36).substring(2, 9),
            content: result,
            type: classifyContent(result),
            timestamp: Date.now(),
            thumbnail,
          };
          setTasks((prev) =>
            prev.map((task) =>
              task.id === taskId ? { ...task, isDecoding: false, result: decoded } : task
            )
          );
          addToHistory(decoded);
        } else {
          setTasks((prev) =>
            prev.map((task) =>
              task.id === taskId
                ? {
                    ...task,
                    isDecoding: false,
                    error: t(
                      "pages.qrDecoder.notFound",
                      "未检测到二维码，请确保图片清晰完整"
                    ),
                  }
                : task
            )
          );
        }
      } catch {
        setTasks((prev) =>
          prev.map((task) =>
            task.id === taskId
              ? {
                  ...task,
                  isDecoding: false,
                  error: t("pages.qrDecoder.error", "解析图片时发生错误"),
                }
              : task
          )
        );
      }
    },
    [addToHistory, t]
  );

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) return;
      const prevLen = tasks.length;
      for (let i = 0; i < Math.min(acceptedFiles.length, 20); i++) {
        await decodeFile(acceptedFiles[i]);
      }
      if (prevLen === 0) setActiveIndex(0);
    },
    [tasks.length, decodeFile]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".jpeg", ".jpg", ".png", ".webp", ".gif"] },
    multiple: true,
    noClick: tasks.length > 0,
  });

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.includes("image")) {
          const file = items[i].getAsFile();
          if (file) decodeFile(file);
          break;
        }
      }
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [decodeFile]);

  const copyToClipboard = async (text: string, id: string = "current") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore
    }
  };

  const clearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem("qr-decoder-history");
    } catch {
      // ignore
    }
  };

  const handleClear = () => {
    taskUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    taskUrlsRef.current.clear();
    setTasks([]);
    setActiveIndex(0);
    setCopiedId(null);
  };

  const getTypeIcon = (type: DecodedResult["type"]) => {
    switch (type) {
      case "url":
        return <Link size={14} />;
      case "wifi":
        return <Wifi size={14} />;
      case "contact":
        return <User size={14} />;
      default:
        return <FileText size={14} />;
    }
  };

  const activeTask = tasks[activeIndex] || tasks[0];

  const renderContentDisplay = (result: DecodedResult) => {
    if (result.type === "url") {
      return (
        <a
          href={result.content}
          target="_blank"
          rel="noreferrer"
          className="text-[13.5px] font-medium text-[#1d1d1f] dark:text-white underline underline-offset-4 break-all hover:opacity-75"
        >
          {result.content}
        </a>
      );
    }
    if (result.type === "wifi") {
      const ssidMatch = result.content.match(/S:([^;]+)/);
      const passMatch = result.content.match(/P:([^;]+)/);
      return (
        <div className="space-y-2 text-[13px] font-mono">
          <div className="flex justify-between gap-2">
            <span className="text-secondary">SSID</span>
            <span className="font-semibold text-[#1d1d1f] dark:text-white">
              {ssidMatch ? ssidMatch[1] : "N/A"}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-secondary">Password</span>
            <span className="font-semibold text-[#1d1d1f] dark:text-white">
              {passMatch ? passMatch[1] : "None"}
            </span>
          </div>
          <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.08] text-[11.5px] text-secondary break-all">
            {result.content}
          </div>
        </div>
      );
    }
    return (
      <div className="whitespace-pre-wrap break-all text-[13.5px] font-mono text-[#1d1d1f] dark:text-white leading-relaxed">
        {result.content}
      </div>
    );
  };

  const HistoryList = () => (
    <div className="space-y-2">
      {history.length === 0 ? (
        <div className="py-10 text-center text-[12px] text-secondary flex flex-col items-center gap-2">
          <History className="w-6 h-6 opacity-30" />
          <span>{t("pages.qrDecoder.noHistory", "暂无识别记录")}</span>
        </div>
      ) : (
        history.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.05] hover:bg-[#ededf2] dark:hover:bg-white/[0.08] transition-colors"
          >
            {item.thumbnail ? (
              <img
                src={item.thumbnail}
                alt=""
                className="w-10 h-10 rounded-xl object-cover bg-white shrink-0 border border-black/[0.06]"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-white dark:bg-white/10 flex items-center justify-center text-secondary shrink-0">
                <ScanLine className="w-4 h-4" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 text-[10.5px] text-secondary mb-0.5">
                {getTypeIcon(item.type)}
                <span>
                  {new Date(item.timestamp).toLocaleTimeString(undefined, {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <div className="text-[12px] font-medium text-[#1d1d1f] dark:text-white truncate">
                {item.content}
              </div>
            </div>
            <button
              type="button"
              onClick={() => copyToClipboard(item.content, item.id)}
              className="w-8 h-8 rounded-full bg-white dark:bg-white/10 flex items-center justify-center text-secondary hover:text-primary shrink-0 shadow-sm"
              title={t("common.copy")}
            >
              {copiedId === item.id ? (
                <Check className="w-3.5 h-3.5 text-green-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        ))
      )}
    </div>
  );

  return (
    <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden bg-bg-base w-full">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) onDrop(Array.from(e.target.files));
          e.target.value = "";
        }}
      />

      {/* LEFT Desktop Apple macOS Inspector (Always visible on md+) */}
      <aside className="hidden md:flex w-[296px] lg:w-[312px] shrink-0 flex-col border-r border-black/[0.06] dark:border-white/[0.08] bg-bg-base">
        <div className="h-12 px-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between shrink-0">
          <span className="text-[14px] font-semibold text-[#1d1d1f] dark:text-white truncate">
            {t("tools.qrDecoder", "二维码解析")}
          </span>
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10"
              title={t("pages.qrDecoder.reupload", "上传图片")}
            >
              <Plus className="w-4 h-4" />
            </button>
            {history.length > 0 && (
              <button
                type="button"
                onClick={clearHistory}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-red hover:bg-black/5 dark:hover:bg-white/10"
                title={t("pages.qrDecoder.clearHistory", "清空历史")}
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

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          <div className="flex items-center justify-between text-[12px] font-medium text-secondary">
            <span>{t("pages.qrDecoder.history", "历史记录")}</span>
            <span className="tabular-nums">{history.length}</span>
          </div>
          <HistoryList />
        </div>

        {activeTask?.result && (
          <div className="p-4 border-t border-black/[0.06] dark:border-white/[0.08] space-y-2 shrink-0">
            <button
              type="button"
              onClick={() => copyToClipboard(activeTask.result!.content)}
              className="w-full h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13px] font-semibold flex items-center justify-center gap-2 hover:opacity-90"
            >
              {copiedId === "current" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedId === "current" ? t("common.copied", "已复制") : t("common.copy", "复制结果")}</span>
            </button>
            {activeTask.result.type === "url" && (
              <a
                href={activeTask.result.content}
                target="_blank"
                rel="noreferrer"
                className="w-full h-9 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[12.5px] font-medium flex items-center justify-center gap-1.5 hover:bg-black/10"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>打开链接</span>
              </a>
            )}
          </div>
        )}
      </aside>

      {/* RIGHT Main Workspace */}
      <div className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden bg-bg-base">
        {/* Mobile Top Strip (h-11, when task loaded) */}
        {tasks.length > 0 && (
          <div className="md:hidden h-11 shrink-0 px-3 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-2 bg-bg-base">
            <span className="text-[12.5px] font-semibold text-[#1d1d1f] dark:text-white truncate">
              {activeTask?.result
                ? t("pages.qrDecoder.decodeSuccess", "识别成功")
                : activeTask?.error
                ? t("pages.qrDecoder.decodeFailed", "识别失败")
                : t("pages.qrDecoder.decoding", "识别中...")}
            </span>
            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-primary"
                aria-label="Add image"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-red"
                aria-label="Clear"
              >
                <X className="w-4 h-4" />
              </button>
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
        )}

        {/* Empty State (Pixel-aligned max-w-2xl) */}
        {tasks.length === 0 ? (
          <div
            {...getRootProps()}
            className={cn(
              "flex-1 overflow-y-auto px-4 pt-8 pb-16 sm:pt-12 bg-bg-base outline-none",
              isDragActive && "bg-black/[0.02] dark:bg-white/[0.02]"
            )}
          >
            <input {...getInputProps()} />
            <div className="w-full max-w-2xl mx-auto">
              <div className="emil-press w-full rounded-[24px] bg-[#f5f5f7] dark:bg-white/[0.05] hover:bg-[#ededf2] dark:hover:bg-white/[0.08] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.05)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] py-14 sm:py-16 px-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors duration-150 group mb-12">
                <div className="w-12 h-12 rounded-[14px] bg-[#1d1d1f]/8 dark:bg-white/10 text-primary flex items-center justify-center mb-4 transition-transform duration-200 group-hover:-translate-y-0.5">
                  <ScanLine size={22} strokeWidth={1.85} />
                </div>
                <div className="text-[16px] font-semibold text-primary tracking-[-0.015em] mb-1">
                  {t("pages.qrDecoder.uploadHint", "选择或拖入二维码图片")}
                </div>
                <div className="text-[12.5px] text-secondary max-w-sm">
                  {t("pages.qrDecoder.uploadDesc", "支持 JPG / PNG / WebP · 可直接 Ctrl+V 粘贴或批量识别")}
                </div>
              </div>
              <ToolArticleBody toolKey="qrDecoder" />
            </div>
          </div>
        ) : (
          <div
            {...getRootProps()}
            className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#f5f5f7] dark:bg-[#121214] outline-none"
          >
            <input {...getInputProps()} />
            <div className="w-full max-w-2xl mx-auto space-y-4">
              {/* Preview Card */}
              <div className="rounded-[24px] bg-white dark:bg-[#1c1c1e] p-4 sm:p-6 shadow-sm ring-1 ring-black/[0.05] dark:ring-white/[0.08] flex flex-col items-center">
                <div className="w-full max-h-[300px] flex items-center justify-center">
                  <img
                    src={activeTask.url}
                    alt="QR Preview"
                    className="max-h-[280px] max-w-full object-contain rounded-xl"
                  />
                </div>

                {tasks.length > 1 && (
                  <div className="w-full mt-4 pt-3 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center gap-2 overflow-x-auto no-scrollbar px-1">
                    {tasks.map((task, idx) => (
                      <button
                        key={task.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveIndex(idx);
                        }}
                        className={cn(
                          "w-12 h-12 rounded-xl overflow-hidden shrink-0 border-2 relative transition-transform",
                          activeIndex === idx
                            ? "border-[#1d1d1f] dark:border-white scale-105"
                            : "border-transparent opacity-65"
                        )}
                      >
                        <img
                          src={task.result?.thumbnail || task.url}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                        {task.result && (
                          <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-[#1d1d1f] text-white flex items-center justify-center">
                            <Check className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Decoded Result Card */}
              <div className="rounded-[24px] bg-white dark:bg-[#1c1c1e] p-5 sm:p-6 shadow-sm ring-1 ring-black/[0.05] dark:ring-white/[0.08] space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {activeTask.error ? (
                      <AlertTriangle className="w-4 h-4 text-red" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-[#1d1d1f] dark:text-white" />
                    )}
                    <span className="text-[14px] font-semibold text-[#1d1d1f] dark:text-white">
                      {activeTask.error
                        ? t("pages.qrDecoder.decodeFailed", "识别失败")
                        : t("pages.qrDecoder.decodeSuccess", "识别结果")}
                    </span>
                  </div>
                  {activeTask.result && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[11px] font-semibold uppercase text-secondary">
                      {getTypeIcon(activeTask.result.type)}
                      {activeTask.result.type}
                    </span>
                  )}
                </div>

                {activeTask.error ? (
                  <div className="rounded-2xl bg-red/5 p-4 text-[13px] text-red space-y-1">
                    <div className="font-semibold">{activeTask.error}</div>
                    <p className="text-[12px] opacity-80">
                      {t(
                        "pages.qrDecoder.errorHint",
                        "请确保图片包含清晰完整的二维码，避免反光或过度模糊。"
                      )}
                    </p>
                  </div>
                ) : activeTask.result ? (
                  <div className="rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.05] p-4">
                    {renderContentDisplay(activeTask.result)}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        )}

        {/* Mobile Fixed-Height Bottom Dock */}
        {tasks.length > 0 && (
          <div className="md:hidden shrink-0 border-t border-black/[0.08] dark:border-white/[0.08] bg-bg-base px-3 pt-2.5 pb-[max(10px,env(safe-area-inset-bottom))]">
            <div className="flex items-center gap-2 h-11">
              <button
                type="button"
                onClick={() => setMobileHistoryOpen(true)}
                className="h-10 px-3.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[13px] font-medium flex items-center gap-1.5 shrink-0"
              >
                <History className="w-3.5 h-3.5" />
                <span>{history.length}</span>
              </button>
              <button
                type="button"
                disabled={!activeTask?.result}
                onClick={() => activeTask?.result && copyToClipboard(activeTask.result.content)}
                className="flex-1 h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13.5px] font-semibold flex items-center justify-center gap-1.5 disabled:opacity-40"
              >
                {copiedId === "current" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>
                  {copiedId === "current" ? t("common.copied", "已复制") : t("common.copy", "复制结果")}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Solid Opaque History Bottom Sheet */}
      {mobileHistoryOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/45 flex items-end"
          onClick={() => setMobileHistoryOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-white dark:bg-[#1c1c1e] text-[#1d1d1f] dark:text-white shadow-[0_-8px_32px_rgba(0,0,0,0.2)] px-5 pt-4 pb-[max(20px,env(safe-area-inset-bottom))] space-y-4 max-h-[75dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-[14px] font-semibold">
                {t("pages.qrDecoder.history", "识别历史")} ({history.length})
              </span>
              <div className="flex items-center gap-1.5">
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={clearHistory}
                    className="h-8 px-3 rounded-full bg-[#f5f5f7] dark:bg-white/10 text-[12px] text-secondary hover:text-red"
                  >
                    清空
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMobileHistoryOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#f5f5f7] dark:bg-white/10 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <HistoryList />
          </div>
        </div>
      )}

      <ToolArticleDialog open={showArticle} onClose={() => setShowArticle(false)} toolKey="qrDecoder" />
    </div>
  );
}
