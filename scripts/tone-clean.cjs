/**
 * Removes obvious marketing/AI-flavored wording from article Markdown.
 * Run: node scripts/tone-clean.cjs
 */
const fs = require("fs")
const path = require("path")

const dir = path.resolve(__dirname, "..", "public", "content")
const files = fs.readdirSync(dir).filter(
  (f) => f.endsWith(".md") && !/\.(es|ja|ko)\.md$/.test(f)
)

const replacements = [
  [/硬核架构师/g, "资深架构师"],
  [/硬核/g, "深入"],
  [/降维打击/g, "显著优势"],
  [/物理隔离/g, "本地处理"],
  [/极客/g, "开发者"],
  [/垃圾网站/g, "低质量网站"],
  [/垃圾代码/g, "冗余代码"],
  [/垃圾实现/g, "低效实现"],
  [/垃圾工具/g, "低质量工具"],
  [/垃圾/g, "低质量"],
  [/恶心/g, "糟糕"],
  [/愚蠢/g, "不理想"],
  [/碾压/g, "优于"],
  [/暴打/g, "优于"],
  [/秒杀/g, "优于"],
  [/毁灭性/g, "显著"],
  [/毁灭/g, "显著"],
  [/撕下/g, "分析"],
  [/遮羞布/g, "表面"],
  [/降维/g, "优化"],
  [/Hardcore/g, "In-depth"],
  [/hardcore/g, "in-depth"],
  [/Brutalist/g, "Direct"],
  [/brutalist/g, "direct"],
  [/Brutal/g, "Clear"],
  [/brutal/g, "clear"],
  [/brutality/g, "clarity"],
  [/brutally/g, "clearly"],
  [/God-tier/g, "High-quality"],
  [/god-tier/g, "high-quality"],
  [/Physical Isolation/g, "Local processing"],
  [/physical isolation/g, "local processing"],
  [/Air-gapped/g, "Offline"],
  [/air-gapped/g, "offline"],
  [/Zero-latency/g, "Instant"],
  [/zero-latency/g, "instant"],
  [/Devastating/g, "Significant"],
  [/devastating/g, "significant"],
  [/Insane/g, "Remarkable"],
  [/insane/g, "remarkable"],
  [/Garbage/g, "Poor-quality"],
  [/garbage/g, "poor-quality"],
  [/Trash/g, "Poor"],
  [/trash/g, "poor"],
  [/Dumbest/g, "Least effective"],
  [/dumbest/g, "least effective"],
  [/Stupid/g, "Not ideal"],
  [/stupid/g, "not ideal"],
]

let changed = 0
for (const f of files) {
  const filePath = path.join(dir, f)
  let text = fs.readFileSync(filePath, "utf8")
  const before = text
  for (const [re, to] of replacements) {
    text = text.replace(re, to)
  }
  if (text !== before) {
    changed++
    fs.writeFileSync(filePath, text, "utf8")
  }
}

console.log(`Neutralized tone in ${changed} files.`)
