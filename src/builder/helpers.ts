/** 受控渲染辅助：标题标签白名单、字号档位白名单、图片槽位回退 */
const ALLOWED_TAGS = ['h1', 'h2', 'h3']
const ALLOWED_SIZES = ['display', 'xl', 'lg', 'md', 'sm']

export function headingTag(tag?: string): string {
  return tag && ALLOWED_TAGS.includes(tag) ? tag : 'h2'
}

export function fontSizeClass(size?: string): string {
  const s = size && ALLOWED_SIZES.includes(size) ? size : 'lg'
  return `fs-${s}`
}

/** 移动端图缺失时回退到 PC 图，反之亦然 */
export function resolveImage(pc?: string, mobile?: string): { pc: string; mobile: string } {
  const p = (pc || '').trim()
  const m = (mobile || '').trim()
  return { pc: p || m, mobile: m || p }
}
