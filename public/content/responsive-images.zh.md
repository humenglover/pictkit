# 响应式图片：从暗房印样到 `<picture>` 的十年标准史

在传统纸媒与暗房时代，同一张底片从来不会只印成一种尺寸。摄影师先把一整卷胶片紧贴相纸晒出一张 1:1 的接触印样（Contact Sheet），拿放大镜挑出候选帧；杂志编辑拿到选中底片后，按版面单栏或跨页的网线精度制版；如果是户外灯箱或画廊个展，才需要放成一米多宽的展览级大画幅。没有任何一家印刷厂会蠢到把展厅海报的网片塞进袖珍口袋书里。

![一张 35mm 黑白胶片接触印样](/content/images/articles/editorial/B_W_35mm_Film_Contact_Sheet._Surrey_UK-ae200e65.webp)
*图源：Wikimedia Commons（CC BY-SA 3.0），摄影师 Si Griffiths 拍摄的 35mm 黑白胶片接触印样——在纸媒时代，不同用途天然对应不同尺幅的成品。*

但在万维网的头二十年里，网页工程师却一直在干这件违背直觉的事。2010 年，设计师伊桑·马科特（Ethan Marcotte）提出“响应式网页设计”（Responsive Web Design）的概念，用流式网格和 CSS 媒体查询让同一套网页在手机、平板和桌面显示器上各自舒展。文字和布局很快变得灵活了，唯有 HTML 里那个古老的 `<img>` 标签纹丝不动——它只认一个 `src` 地址，无论访客手里握着 375 像素宽的手机，还是坐在 27 寸桌面显示器前，浏览器下载的都是同一张图。

## 2011—2014：一群前端工程师发起的标准突围

这种尴尬在智能手机和视网膜（Retina）高分屏普及后彻底爆发。如果只放小图，高分屏桌面端糊成一团；如果统一塞进 2400 像素宽的大图，手机用户就得在移动网络下白白耗掉几兆流量，再用有限的内存把一张远超屏幕需求的大图解码、缩小。

2011 年底，对标准推进缓慢忍无可忍的前端开发者们决定自己动手。在马特·马奎斯（Mat Marquis）、杰森·格里格斯比（Jason Grigsby）等人的号召下，**响应式图片社区小组（RICG，Responsive Images Community Group）**作为 W3C 独立社区小组成立，马奎斯出任主席。他们借鉴 HTML5 `<video>` 标签的语法，起草了 `<picture>` 元素方案；斯科特·杰尔（Scott Jehl）等人还写出了名为 **Picturefill** 的 JavaScript 垫片库，让开发者在浏览器原生支持之前就能在真实项目里验证这套思路。

标准之争并没有一帆风顺。2012 年中，浏览器厂商和 WHATWG 规范维护者倾向于更简洁的 `srcset` 属性方案，认为给每张图套一层 `<picture>` 过于繁琐，社区与标准组织之间一度爆发激烈争论。僵局最终在 2012 年 6 月由 CSS 媒体查询规范编辑弗洛里安·里沃尔（Florian Rivoal）提出的折中方案（后来被称为“Florian’s Compromise”）打破：与其二选一，不如把两者的长处合二为一——用 `srcset` 配合后来的 `sizes` 解决**分辨率切换**，把决定权交给浏览器；用 `<picture>` 解决**美术指导（Art Direction，例如手机竖屏裁切、桌面横屏全幅）和格式回退**。2014 年前后，Chrome、Firefox 等主流浏览器陆续原生落地了这套标准，网页图片终于补上了响应式设计的最后一块拼图。

## 为什么把 2400px 大图发给 375px 手机是场灾难

很多网站至今依然偷懒，只传一张 2400 像素宽的首屏横图，然后靠 CSS 写一句 `width: 100%; height: auto;` 把它在手机上压小。表面上看排版没乱，实际付出的代价却极高。

算一笔简单的账：一张 2400×1350 的高清照片，即便经过中等压缩，体积也动辄 400KB 到 800KB；而一台 CSS 视口宽度为 375px 的手机，哪怕按 2 倍像素密度（2x DPR）计算，实际只需要 750 像素宽的图片就足够锐利——同等画质下，一张 800px 宽的 WebP 图往往只有 40KB 到 70KB。把 2400px 的桌面大图塞给手机，网络传输量直接暴涨七八倍，浏览器拿到手后还得把超过三百万像素完整解码进内存再缩放，直接拖慢首屏渲染（LCP）和滚动流畅度。

## 两套核心语法：各自管好一件事

理解了 RICG 当年的分工，写起响应式图片代码就会非常清爽。

### 1. 同图不同尺寸：用 `srcset` 和 `sizes`

当你只是想让不同屏幕下载最贴合宽度的同一张照片时，不需要动用 `<picture>`，直接在 `<img>` 上列出候选宽度（`w` 描述符）并告诉浏览器图片在不同视口下大约占多宽（`sizes`）：

```html
<img
  src="/images/harbor-1200.webp"
  srcset="
    /images/harbor-600.webp 600w,
    /images/harbor-1200.webp 1200w,
    /images/harbor-2000.webp 2000w
  "
  sizes="(min-width: 1024px) 800px, 100vw"
  width="1200"
  height="800"
  alt="清晨薄雾中的渔港码头与停泊木船"
>
```

这里 `sizes` 的意思是：当屏幕宽度达到 1024px 及以上时，这张图在版面里大约显示为 800px 宽；小于 1024px 时占满 100% 视口宽度。浏览器会自动把显示宽度乘以当前设备的像素密度（DPR），再结合网络状况，从 `srcset` 里挑出最合适的那一档。

### 2. 换格式或换构图：用 `<picture>`

如果你想优先提供更省流量的 AVIF 或 WebP，同时给极少数老旧环境留一份 JPEG 兜底，或者希望桌面端展示宽幅横图、手机端切换成更聚焦主体的竖版裁切，就轮到 `<picture>` 出场了：

```html
<picture>
  <source
    media="(max-width: 640px)"
    srcset="/images/exhibition-portrait-800.webp"
    type="image/webp"
  >
  <source
    srcset="/images/exhibition-wide-1600.avif"
    type="image/avif"
  >
  <source
    srcset="/images/exhibition-wide-1600.webp"
    type="image/webp"
  >
  <img
    src="/images/exhibition-wide-1600.jpg"
    width="1600"
    height="900"
    alt="摄影展厅内沿着白墙排开的黑白银盐作品"
  >
</picture>
```

浏览器会自上而下匹配第一条满足条件的 `<source>`，如果都不支持，就安全回退到最后的 `<img>`。

## 一套不折腾自己的多尺寸工作流

并不是网站上的每一张小图标都值得切出五六档尺寸。真正能带来肉眼可见提速的，通常是**首屏主图**和**正文里占满栏宽的大幅配图**。

日常发布文章时，准备三个挡位就足够覆盖绝大多数屏幕：**600px**（手机单倍屏与窄卡片）、**1200px**（主流手机高分屏与桌面正文栏）、**2000px**（桌面宽屏主图与高分显示器）。如果你的站点没有接入云端图片处理 CDN，发布前直接用 PictKit 的 [图片缩放](/zh/resize-image) 和 [图片压缩](/zh/compress-image) 在本地快速导出这几个宽度，并统一转成 WebP 格式，几分钟就能把整篇文章的配图收拾妥当。

写完标记后，顺手打开浏览器开发者工具的 Network 面板，分别切到手机和桌面模拟视口刷新一遍，确认浏览器真正拉取的是对应档位的文件，同时检查一下 `width` 和 `height` 属性有没有漏写。从暗房里的接触印样到今天的 `srcset`，媒介变了，但那条朴素的手艺准则没变：每一块画布，只给它刚刚好的那一版。

## 参考资料

- [Web.dev：响应式图片指南](https://web.dev/learn/images/responsive-images)
- [MDN：响应式图片](https://developer.mozilla.org/zh-CN/docs/Learn/HTML/Multimedia_and_embedding/Responsive_images)
- [MDN：picture 元素](https://developer.mozilla.org/zh-CN/docs/Web/HTML/Element/picture)
