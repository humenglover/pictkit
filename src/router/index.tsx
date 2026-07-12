import { createBrowserRouter, Navigate, redirect } from "react-router-dom"
import AppLayout from "@/layouts/AppLayout"
import Home from "@/pages/Home"
import PrivacyPolicy from "@/pages/PrivacyPolicy"
import TermsOfService from "@/pages/TermsOfService"
import UserManual from "@/pages/UserManual"
import About from "@/pages/About"
import Resources from "@/pages/Resources"
import ArticlePage from "@/pages/ArticlePage"

import CompressPage from "@/pages/CompressPage"
import ResizePage from "@/pages/ResizePage"
import TransformPage from "@/pages/TransformPage"
import ColorAdjustPage from "@/pages/ColorAdjustPage"
import ImageFilters from "@/pages/ImageFilters"
import ConvertImage from "@/pages/ConvertImage"
import BlurPage from "@/pages/BlurPage"
import WatermarkPage from "@/pages/WatermarkPage"
import RoundedBorderPage from "@/pages/RoundedBorderPage"
import RemoveMetadata from "@/pages/RemoveMetadata"
import ExifViewer from "@/pages/ExifViewer"
import ColorPicker from "@/pages/ColorPicker"
import PaletteGenerator from "@/pages/PaletteGenerator"
import ImageCompare from "@/pages/ImageCompare"
import MemeGenerator from "@/pages/MemeGenerator"
import AnnotateImage from "@/pages/AnnotateImage"
import QrGenerator from "@/pages/QrGenerator"
import QrDecoder from "@/pages/QrDecoder"
import SvgConverter from "@/pages/SvgConverter"
import FaviconGenerator from "@/pages/FaviconGenerator"
import PhotoFrame from "@/pages/PhotoFrame"
import CollageMaker from "@/pages/CollageMaker"
import SplitImage from "@/pages/SplitImage"


import WithSEO, { NavigateToSavedLang } from "./WithSEO"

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
      ],
    }],
  },
  { path: "*", element: <Navigate to="/" replace /> },
])
