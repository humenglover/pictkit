import nav from "./nav"
import common from "./common"
import home from "./home"
import toolsNames from "./tools/names"
import toolsDesc from "./tools/desc"
import seo from "./tools/seo"
import pages from "./pages"
import docs from "./docs"
import resources from "./resources"

const zh = {
  nav,
  common,
  home,
  tools: toolsNames,
  desc: toolsDesc,
  seo,
  pages,
  docs,
  resources,
}

export default zh
export type Translations = typeof zh
