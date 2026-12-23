/**
 * SEO 内容层生效逻辑（仅用户端发布站点调用，商家端预览区不调用，避免污染装修器宿主的 <head>）。
 * 覆盖：<title> / meta description / meta keywords / og:title / og:description / og:image / <html lang> / favicon。
 *
 * 说明：技术层 SEO（sitemap.xml、robots.txt、canonical、hreflang、SSR 预渲染）留到
 * 静态导出 + Cloudflare Pages 上线阶段实现；当前 SPA hash 路由下它们无法稳定生效。
 */
export function applySeoMeta(global: Record<string, any> | null | undefined): void {
  const g = global || {}
  if (g.lang) document.documentElement.setAttribute('lang', g.lang)

  const title = (g.seoTitle || g.brand || '').trim()
  if (title) document.title = title

  setMeta('name', 'description', g.seoDescription || '')
  setMeta('name', 'keywords', g.seoKeywords || '')
  setMeta('property', 'og:title', g.seoTitle || g.brand || '')
  setMeta('property', 'og:description', g.seoDescription || '')
  setMeta('property', 'og:image', g.ogImage || '')

  setFavicon(g.favicon || '')
}

function setMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null
  if (!content) {
    if (el) el.remove()
    return
  }
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setFavicon(href: string): void {
  let el = document.head.querySelector('link[rel="icon"]') as HTMLLinkElement | null
  if (!href) {
    if (el) el.remove()
    return
  }
  if (!el) {
    el = document.createElement('link')
    el.rel = 'icon'
    document.head.appendChild(el)
  }
  el.href = href
}
