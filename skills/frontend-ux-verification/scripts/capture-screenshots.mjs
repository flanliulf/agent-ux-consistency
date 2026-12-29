import { platform, release } from 'node:os'
import { extractLayout } from './extract-layout-metrics.mjs'
import { main, check, allowedFields, validNumber, equal, commonKey, runKey, encode, plan,
  withBrowser, newFolder, save, sha, localURL } from './support.mjs'

async function replay(page, steps) {
  for (const step of steps) {
    const actions = {click: ['selector'], wait:['selector'], fill:['selector','value'], scroll:['y']}
    check(Object.hasOwn(actions, step.action), '不支持的操作')
    allowedFields(step, ['action', ...actions[step.action]])
    if (step.action === 'scroll') {
      check(validNumber(step.y,0,10000000),'无效的滚动位置')
      await page.evaluate(y => window.scrollTo({ top:y, behavior:'instant' }), step.y)
      continue
    }
    check(typeof step.selector === 'string' && step.selector.trim(), '操作必须指定选择器')
    const target = page.locator(step.selector)
    if (step.action === 'click') await target.click()
    if (step.action === 'fill') await target.fill(step.value)
    if (step.action === 'wait') await target.waitFor({state:'visible'})
  }
}

async function capture(browser, p, url, side) {
  const context = await browser.newContext({viewport:p.viewport, deviceScaleFactor:p.dpr,
    locale:'zh-CN', timezoneId:'Asia/Shanghai', serviceWorkers:'block', acceptDownloads:false})
  const blocked = new Set()
  await context.route('**/*', route => {
    const raw = route.request().url()
    try {
      const target = localURL(raw)
      if (target.origin === url.origin) return route.continue()
    } catch {}
    blocked.add(raw)
    return route.abort()
  })
  await context.routeWebSocket('**/*', socket => { blocked.add('ws'); socket.close() })
  const page = await context.newPage()
  const spec = p[side]
  let errors = 0
  page.on('pageerror', () => { errors++ })
  page.on('response', response => { if (response.status() >= 400) errors++ })
  page.on('requestfailed', () => { errors++ })
  page.setDefaultTimeout(10000)
  await page.goto(url.href, {waitUntil:'load'})
  await replay(page, spec.steps)
  await page.locator(spec.ready).waitFor({state:'visible'})
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].filter(img => img.getClientRects().length && img.loading !== 'lazy')
      .map(img => img.decode()))
    await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))
  })
  const layout = () => page.evaluate(extractLayout, spec.selectors)
  const snap = () => page.screenshot({type:'png', animations:'disabled', caret:'hide', fullPage:false})
  const metrics = await layout()
  const png = await snap()
  const second = await snap()
  check(!errors && !blocked.size && context.pages().length === 1, '页面有报错、请求失败、跨源资源或多窗口，需另行取证')
  check(localURL(page.url()).origin === url.origin && equal(metrics.viewport,p.viewport) &&
    metrics.dpr === p.dpr, '页面环境与配置不符')
  check(png.equals(second) && equal(metrics, await layout()), '连续采样不一致，请固定页面状态后复测')
  if (side === 'baseline') {
    check(Object.values(metrics.nodes).every(n => n.visible && n.count === 1), '基准关键元素缺失、重复或不可见')
  }
  const capture = {
    schema:1, side, scenarioId:p.scenarioId, fixtureId:p.fixtureId, baselineVersion:p.baselineVersion,
    revision:side === 'actual' ? p.revision : null,
    key:side === 'actual' ? runKey(p) : commonKey(p), capturedAt:new Date().toISOString(),
    environment:{platform:platform(), release:release(), channel:p.channel, browser:browser.version(),
      locale:'zh-CN', timezone:'Asia/Shanghai', dpr:p.dpr, viewport:p.viewport},
    metrics, pngSha256:sha(png)
  }
  return {png, metadata:encode(capture)}
}

await main(async args => {
  check(args.length === 3, '用法 capture-screenshots.mjs plan.json baseline|actual 新目录')
  const [file,side,folder] = args
  const {p,url} = await plan(file,side)
  await newFolder(folder)
  const {png,metadata} = await withBrowser(p,browser => capture(browser,p,url,side))
  await save(folder,'screen.png',png)
  await save(folder,'capture.json',metadata)
  console.log(JSON.stringify({side,scenarioId:p.scenarioId,captureDigest:sha(metadata)}))
})
