---

## 问题

我在 `.cc` 域名上线的 PictKit，一切看起来都正常——网站能访问，sitemap 格式验证通过，Bing 也成功收录了。但把 `sitemap.xml` 提交到 Google Search Console 后，一直显示 **"无法抓取"**——试了各种方法都没用。

这让人很困惑，因为：

- 浏览器能正常打开 sitemap ✅
- XML 格式验证无误 ✅
- Bing Webmaster Tools 抓取成功 ✅
- 用 Googlebot UA 的 curl 请求返回 200 ✅

但 Google Search Console 就是死活不认。

---

## 踩坑过程

在接下来的几个小时里，我几乎试遍了网上能找到的所有方法：

### 尝试 1：检查格式
验证 XML Schema，加了 Google 的 image 命名空间（`xmlns:image`），改用完整 locale 代码（`zh-CN` / `en-US`），调整元素顺序。**没变化。**

### 尝试 2：子目录方案
有帖子说 `.cc` 域名有已知 bug，GSC 无法抓取根目录的 sitemap，放在子目录就行。于是生成 `/sitemap/sitemap.xml`。**依然"无法抓取"。**

### 尝试 3：双斜杠大法
另一个帖子说在域名后加双斜杠、末尾加斜杠：`https://domain.cc//sitemap.xml/`。试了之后 GSC 状态从"无法抓取"变成"成功"，但**发现 0 个 URL**。后来发现末尾斜杠触发了 Cloudflare 的 SPA 重定向，返回的是 HTML 而不是 XML。

### 尝试 4：换格式
生成了 `atom.xml`（Atom Feed 格式）和 `baidusitemap.xml`（百度 sitemap 格式）——不同格式、不同文件名，想绕过 Google 的解析 bug。**全部失败。**

### 尝试 5：大写扩展名
有开发者分享说要改成 `.XML` 大写。于是加了 Cloudflare 重定向规则，让大写 URL 也能返回正确的 XML。**结果一样。**

### 尝试 6：检查 Cloudflare 设置
排查了 Bot Fight Mode、安全级别、WAF 规则。没有任何东西拦截 Googlebot。CF-RAY 头也确认请求正常通过。

---

## 真相

花了好几个小时调试后，规律终于浮出水面：**只有 `.cc` 域名有这个问题**。我另一个 `.com` 域名用同样格式的 sitemap 完全没问题。多个社群的反馈也证实了——`.cc` 顶级域名在 Google 的 sitemap 抓取上存在一个长期未修复的 bug。

不是你的代码有问题。不是你的服务器有问题。不是 Cloudflare 的问题。**是 Google 的问题。**

---

## 解决方案

我买了一个 `.com` 域名。

```
pixkit.cc  →  pictkit.com
```

重新提交完全相同的 `sitemap.xml`——**瞬间变绿。**立刻发现 31 个 URL。

---

## 经验总结

1. **不要用 `.cc` 域名**，如果你在意 Google 收录的话。sitemap 的 bug 是真实存在的，而且没有可靠的 workaround。

2. **把 Bing 当作验证工具。**如果 Bing 能抓取但 Google 不能，那问题出在 Google 那边——不是你的问题。

3. **第二个 workaround 不行就停手。**我在双斜杠、大写扩展名、格式变换、替代文件名上浪费了好几个小时。对于 `.cc` 域名，这些方法没有一个能稳定生效。

4. **`.com` 就是好用。**这建议很无聊，但对于 SEO 关键的项目，`.com` 域名直接消灭了一整类神秘的 Google bug。

5. **写下来。**这篇文章的存在，就是为了让下一个卡在 `.cc` sitemap 问题上的开发者不用再浪费一个下午走同样的弯路。

---

## 快速排查清单

如果你正在面临这个问题：

1. ✅ 确认浏览器能打开 sitemap
2. ✅ 提交到 Bing Webmaster Tools（Bing 能抓就说明 sitemap 本身没问题）
3. ❌ 别浪费时间试双斜杠——返回的是 HTML 不是 XML
4. ❌ 别浪费时间试 `atom.xml` 或 `baidusitemap.xml`——同一个 bug
5. ✅ **买个 `.com` 域名。**这是唯一真正有效的解决方案。
