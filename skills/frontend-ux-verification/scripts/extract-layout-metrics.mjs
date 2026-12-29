// 由 Playwright 在页面内执行。记录元素几何和样式，不保存 DOM 文本。
export function extractLayout(selectors) {
  const nodes = Object.entries(selectors).map(([name, css]) => {
    const matches = document.querySelectorAll(css)
    if (matches.length !== 1) return [name, { count: matches.length }]
    const el = matches[0]
    const r = el.getBoundingClientRect()
    const computed = getComputedStyle(el)
    const visible = !!(r.width && r.height && computed.visibility === 'visible' &&
      Number(computed.opacity) !== 0 && el.getClientRects().length)
    const rect = { x:r.x, y:r.y, width:r.width, height:r.height }
    const fields = ['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing','color',
      'backgroundColor','padding','borderRadius','textAlign','display','position']
    const style = Object.fromEntries(fields.map(key => [key, computed[key]]))
    return [name, {count:1, visible, rect, style}]
  })
  return {
    viewport:{width:innerWidth, height:innerHeight}, dpr:devicePixelRatio,
    rootFont:getComputedStyle(document.documentElement).fontSize,
    scroll:{x:scrollX,y:scrollY}, overflowX:Math.max(0, document.documentElement.scrollWidth - innerWidth),
    nodes:Object.fromEntries(nodes)
  }
}

export function differences(p, baseline, actual) {
  const details = []
  const add = (name, field, expected, observed) => details.push({name, field, expected, observed})
  if (baseline.rootFont !== actual.rootFont) add('page','rootFont',baseline.rootFont,actual.rootFont)
  if (actual.overflowX > baseline.overflowX) add('page','overflowX',baseline.overflowX,actual.overflowX)
  for (const [name, b] of Object.entries(baseline.nodes)) {
    const a = actual.nodes[name]
    if (a.count !== 1) { add(name,'count',1,a.count); continue }
    if (!a.visible) add(name,'visible',true,false)
    for (const [key, value] of Object.entries(b.rect)) {
      const limit = ['x','y'].includes(key) ? p.limits.positionPx : p.limits.sizePx
      if (Math.abs(a.rect[key]-value) > limit) add(name,key,value,a.rect[key])
    }
    for (const [key, value] of Object.entries(b.style)) {
      if (a.style[key] !== value) add(name,key,value,a.style[key])
    }
  }
  return details
}
