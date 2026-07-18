import { createBrowserRouter, Navigate, redirect } from "react-router-dom"
import AppLayout from "@/layouts/AppLayout"
import { lazy } from "react"

const Home = lazy(() => import("@/pages/Home"))
const PrivacyPolicy = lazy(() => import("@/pages/PrivacyPolicy"))
const TermsOfService = lazy(() => import("@/pages/TermsOfService"))
const UserManual = lazy(() => import("@/pages/UserManual"))
const About = lazy(() => import("@/pages/About"))
const Resources = lazy(() => import("@/pages/Resources"))
const ArticlePage = lazy(() => import("@/pages/ArticlePage"))

const CompressPage = lazy(() => import("@/pages/CompressPage"))
const ResizePage = lazy(() => import("@/pages/ResizePage"))
const TransformPage = lazy(() => import("@/pages/TransformPage"))
const ColorAdjustPage = lazy(() => import("@/pages/ColorAdjustPage"))
const ImageFilters = lazy(() => import("@/pages/ImageFilters"))
const ConvertImage = lazy(() => import("@/pages/ConvertImage"))
const BlurPage = lazy(() => import("@/pages/BlurPage"))
const WatermarkPage = lazy(() => import("@/pages/WatermarkPage"))
const RoundedBorderPage = lazy(() => import("@/pages/RoundedBorderPage"))
const RemoveMetadata = lazy(() => import("@/pages/RemoveMetadata"))
const ExifViewer = lazy(() => import("@/pages/ExifViewer"))
const ColorPicker = lazy(() => import("@/pages/ColorPicker"))
const PaletteGenerator = lazy(() => import("@/pages/PaletteGenerator"))
const ImageCompare = lazy(() => import("@/pages/ImageCompare"))
const MemeGenerator = lazy(() => import("@/pages/MemeGenerator"))
const AnnotateImage = lazy(() => import("@/pages/AnnotateImage"))
const QrGenerator = lazy(() => import("@/pages/QrGenerator"))
const QrDecoder = lazy(() => import("@/pages/QrDecoder"))
const SvgConverter = lazy(() => import("@/pages/SvgConverter"))
const FaviconGenerator = lazy(() => import("@/pages/FaviconGenerator"))
const PhotoFrame = lazy(() => import("@/pages/PhotoFrame"))
const CollageMaker = lazy(() => import("@/pages/CollageMaker"))
const SplitImage = lazy(() => import("@/pages/SplitImage"))
const NotFound = lazy(() => import("@/pages/NotFound"))


import WithSEO, { NavigateToSavedLang } from "./WithSEO"

const VALID_LANGS = ["zh", "en"]
function langGuardLoader({ params }: { params: { lang?: string } }) {
  const lang = params.lang
  if (lang && !VALID_LANGS.includes(lang)) {
    const saved = localStorage.getItem("lang") || "zh"
    const isUnsupportedLang = /^\/[a-z]{2}(\/|$)/i.test(window.location.pathname)
    const rest = isUnsupportedLang
      ? window.location.pathname.replace(/^\/[a-z]{2}/i, "")
      : window.location.pathname
    
    const finalRest = rest.startsWith("/") ? rest : `/${rest}`
    return redirect(`/${saved}${finalRest === "/" ? "" : finalRest}`)
  }
  return null
}

export const router = createBrowserRouter([
  { path: "/", element: <NavigateToSavedLang /> },
  {
    path: ":lang", loader: langGuardLoader, element: <WithSEO />,
    children: [{
      path: "", element: <AppLayout />,
      children: [
        { index: true, element: <Home /> },
        { path: "manual", element: <UserManual /> },
        { path: "resources", element: <Resources /> },
        { path: "resources/:slug", element: <ArticlePage /> },
        { path: "privacy", element: <PrivacyPolicy /> },
        { path: "terms", element: <TermsOfService /> },
        { path: "about", element: <About /> },
        { path: "compress-image", element: <CompressPage /> },
        { path: "resize-image", element: <ResizePage /> },
        { path: "transform-image", element: <TransformPage /> },
        { path: "color-adjust", element: <ColorAdjustPage /> },
        { path: "adjust-image", element: <Navigate to="../color-adjust" replace /> },
        { path: "image-filters", element: <ImageFilters /> },
        { path: "convert-image", element: <ConvertImage /> },
        { path: "blur-image", element: <BlurPage /> },
        { path: "watermark", element: <WatermarkPage /> },
        { path: "rounded-border", element: <RoundedBorderPage /> },
        { path: "rounded-image", element: <Navigate to="../rounded-border" replace /> },
        { path: "add-border", element: <Navigate to="../rounded-border" replace /> },
        { path: "remove-metadata", element: <RemoveMetadata /> },
        { path: "exif-viewer", element: <ExifViewer /> },
        { path: "color-picker", element: <ColorPicker /> },
        { path: "palette-generator", element: <PaletteGenerator /> },
        { path: "image-compare", element: <ImageCompare /> },
        { path: "meme-generator", element: <MemeGenerator /> },
        { path: "annotate-image", element: <AnnotateImage /> },
        { path: "qr-generator", element: <QrGenerator /> },
        { path: "qr-decoder", element: <QrDecoder /> },
        { path: "svg-converter", element: <SvgConverter /> },
        { path: "favicon-generator", element: <FaviconGenerator /> },
        { path: "photo-frame", element: <PhotoFrame /> },
        { path: "collage-maker", element: <CollageMaker /> },
        { path: "split-image", element: <SplitImage /> },
        { path: "*", element: <NotFound /> },
      ],
    }],
  },
  { path: "*", element: <Navigate to="/" replace /> },
])
