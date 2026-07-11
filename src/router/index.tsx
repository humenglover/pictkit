import { createBrowserRouter, Navigate, redirect } from "react-router-dom"
import AppLayout from "@/layouts/AppLayout"
import ToolLayout from "@/layouts/ToolLayout"
import Home from "@/pages/Home"
import PrivacyPolicy from "@/pages/PrivacyPolicy"
import TermsOfService from "@/pages/TermsOfService"
import UserManual from "@/pages/UserManual"
import About from "@/pages/About"
import Resources from "@/pages/Resources"
import ArticlePage from "@/pages/ArticlePage"

// ── 基础操作 ──────────────────────────────────────────────
import CompressImage from "@/pages/CompressImage"
import ResizeImage from "@/pages/ResizeImage"
import TransformImage from "@/pages/TransformImage"
import ConvertImage from "@/pages/ConvertImage"

// ── 效果 / 滤镜 ──────────────────────────────────────────
import ImageFilters from "@/pages/ImageFilters"
import BlurImage from "@/pages/BlurImage"
import AdjustImage from "@/pages/AdjustImage"

// ── 水印 / 元数据 ─────────────────────────────────────────
import Watermark from "@/pages/Watermark"
import RemoveMetadata from "@/pages/RemoveMetadata"
import ExifViewer from "@/pages/ExifViewer"

// ── 颜色工具 ─────────────────────────────────────────────
import ColorPicker from "@/pages/ColorPicker"
import PaletteGenerator from "@/pages/PaletteGenerator"

// ── 对比 / 编辑 ──────────────────────────────────────────
import ImageCompare from "@/pages/ImageCompare"
import MemeGenerator from "@/pages/MemeGenerator"
import AnnotateImage from "@/pages/AnnotateImage"

// ── 二维码 ───────────────────────────────────────────────
import QrGenerator from "@/pages/QrGenerator"
import QrDecoder from "@/pages/QrDecoder"

// ── 格式转换 ─────────────────────────────────────────────
import SvgConverter from "@/pages/SvgConverter"
import FaviconGenerator from "@/pages/FaviconGenerator"

// ── 外观装饰 ─────────────────────────────────────────────
import RoundedImage from "@/pages/RoundedImage"
import AddBorder from "@/pages/AddBorder"
import PhotoFrame from "@/pages/PhotoFrame"

// ── 拼合 / 拆分 ──────────────────────────────────────────
import CollageMaker from "@/pages/CollageMaker"
import SplitImage from "@/pages/SplitImage"
import MergeImages from "@/pages/MergeImages"

// ── SEO wrapper ──────────────────────────────────────────
import WithSEO, { NavigateToSavedLang } from "./WithSEO"

// ── Language validation loader ───────────────────────────
const VALID_LANGS = ["zh", "en"]

function langGuardLoader({ params }: { params: { lang?: string } }) {
  const lang = params.lang
  if (lang && !VALID_LANGS.includes(lang)) {
    const saved = localStorage.getItem("lang") || "zh"
    const rest = window.location.pathname.replace(/^\/[a-z]{2,3}/, "") || "/"
    return redirect(`/${saved}${rest}`)
  }
  return null
}

export const router = createBrowserRouter([
  // Root redirect: / → /{saved-lang}/
  {
    path: "/",
    element: <NavigateToSavedLang />,
  },
  // Language-prefixed routes
  {
    path: ":lang",
    loader: langGuardLoader,
    element: <WithSEO />,
    children: [
      {
        path: "",
        element: <AppLayout />,
        children: [
          {
            index: true,
            element: <Home />,
          },
          {
            path: "manual",
            element: <UserManual />,
          },
          {
            path: "resources",
            element: <Resources />,
          },
          {
            path: "resources/:slug",
            element: <ArticlePage />,
          },
          {
            path: "privacy",
            element: <PrivacyPolicy />,
          },
          {
            path: "terms",
            element: <TermsOfService />,
          },
          {
            path: "about",
            element: <About />,
          },
          {
            path: "collage-maker",
            element: <CollageMaker />,
          },
          {
            path: "split-image",
            element: <SplitImage />,
          },
          {
            path: "qr-decoder",
            element: <QrDecoder />,
          },
          {
            path: "qr-generator",
            element: <QrGenerator />,
          },
          {
            path: "favicon-generator",
            element: <FaviconGenerator />,
          },
          {
            path: "exif-viewer",
            element: <ExifViewer />,
          },
          {
            path: "remove-metadata",
            element: <RemoveMetadata />,
          },
          {
            path: "color-picker",
            element: <ColorPicker />,
          },
          {
            path: "image-compare",
            element: <ImageCompare />,
          },
          {
            path: "annotate-image",
            element: <AnnotateImage />,
          },
          {
            path: "meme-generator",
            element: <MemeGenerator />,
          },
          {
            path: "photo-frame",
            element: <PhotoFrame />,
          },
          {
            path: "compress-image",
            element: <CompressImage />,
          },
          {
            element: <ToolLayout />,
            children: [
              // ── 基础操作
              { path: "resize-image",      element: <ResizeImage /> },
              { path: "transform-image",   element: <TransformImage /> },
              { path: "convert-image",     element: <ConvertImage /> },

              // ── 效果 / 滤镜
              { path: "image-filters",     element: <ImageFilters /> },
              { path: "blur-image",        element: <BlurImage /> },
              { path: "adjust-image",      element: <AdjustImage /> },

              // ── 水印 / 元数据
              { path: "watermark",         element: <Watermark /> },

              // ── 颜色工具
              { path: "palette-generator", element: <PaletteGenerator /> },

              // ── 格式转换
              { path: "svg-converter",     element: <SvgConverter /> },

              // ── 外观装饰
              { path: "rounded-image",     element: <RoundedImage /> },
              { path: "add-border",        element: <AddBorder /> },


              // ── 拼合 / 拆分
              { path: "merge-images",      element: <MergeImages /> },
            ],
          },
        ],
      },
    ],
  },
  // Catch-all: any unmatched path redirects to default lang
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
])
