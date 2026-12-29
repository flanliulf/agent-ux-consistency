import { check, commonKey, runKey, sha, plan, withBrowser, equal, read } from './support.mjs'
import { differences } from './extract-layout-metrics.mjs'

async function loadCapture(folder, p, side) {
  const bytes = await read(folder,'capture.json')
  const digest = sha(bytes)
  const c = JSON.parse(bytes)
  const isBase = side === 'baseline'
  if (isBase) check(digest === p.baselineDigest, '基准未匹配已确认摘要')
  check(c.schema === 1 && c.side === side && c.scenarioId === p.scenarioId &&
    c.baselineVersion === p.baselineVersion && c.fixtureId === p.fixtureId &&
    c.revision === (isBase ? null : p.revision) &&
    c.key === (isBase ? commonKey(p) : runKey(p)) && Number.isFinite(Date.parse(c.capturedAt)),
    '证据版本、来源、场景或比较条件不一致')
  check(equal(c.metrics.viewport,p.viewport) && c.metrics.dpr === p.dpr &&
    equal(c.environment.viewport,p.viewport) && c.environment.dpr === p.dpr &&
    c.environment.channel === p.channel && typeof c.metrics.rootFont === 'string' &&
    Number.isFinite(c.metrics.overflowX) &&
    equal(Object.keys(c.metrics.nodes).sort(),Object.keys(p[side].selectors).sort()),
    '证据缺少必要测量或环境不匹配')
  for (const item of Object.values(c.metrics.nodes)) {
    check(Number.isInteger(item.count) && item.count >= 0, '元素记录不完整')
    if (isBase) check(item.count === 1 && item.visible === true, '基准元素不完整')
    if (item.count !== 1) continue
    check(typeof item.visible === 'boolean' &&
      ['x','y','width','height'].every(k => Number.isFinite(item.rect?.[k])) &&
      ['fontFamily','fontSize','fontWeight','color','backgroundColor','display']
        .every(k => typeof item.style?.[k] === 'string'), '元素测量不完整')
  }
  const png = await read(folder,'screen.png')
  check(sha(png) === c.pngSha256 && png.subarray(0,8).toString('hex') === '89504e470d0a1a0a',
    '截图与取证记录不符')
  return {c, digest, png}
}

// 在无应用脚本的独立空白页解码同尺寸截图，不缩放、不遮罩。
async function pixelDiff({inputs, threshold}) {
  const images = await Promise.all(inputs.map(async encoded => {
    const image = new Image()
    image.src = 'data:image/png;base64,' + encoded
    await image.decode()
    return image
  }))
  const {width, height} = images[0]
  if (width !== images[1].width || height !== images[1].height) return null
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d',{willReadFrequently:true})
  const [b, a] = images.map(img => {
    ctx.clearRect(0,0,width,height)
    ctx.drawImage(img,0,0)
    return ctx.getImageData(0,0,width,height).data
  })
  const diff = ctx.createImageData(width,height)
  let changed = 0
  for (let i = 0; i < a.length; i+=4) {
    const delta = Math.max(Math.abs(b[i]-a[i]), Math.abs(b[i+1]-a[i+1]),
      Math.abs(b[i+2]-a[i+2]), Math.abs(b[i+3]-a[i+3]))
    if (delta > threshold) {
      changed++
      diff.data[i] = 217
      diff.data[i+2] = 67
    } else {
      const level = Math.round(194 + (a[i]+a[i+1]+a[i+2])/13)
      diff.data[i] = diff.data[i+1] = diff.data[i+2] = level
    }
    diff.data[i+3] = 255
  }
  ctx.putImageData(diff,0,0)
  const total = width*height
  return {width,height,total,changed,ratio:changed/total,image:canvas.toDataURL('image/png').split(',')[1]}
}

export async function compare(file,baselineDir,actualDir) {
  const {p} = await plan(file,'actual')
  const b = await loadCapture(baselineDir,p,'baseline')
  const a = await loadCapture(actualDir,p,'actual')
  check(equal(b.c.environment,a.c.environment), '两次取证的运行环境不同')
  check(Date.parse(a.c.capturedAt) >= Date.parse(b.c.capturedAt), '实现截图早于基准取证')
  const raw = await withBrowser(p, async browser => {
    check(browser.version() === b.c.environment.browser, '复算浏览器版本不同')
    const page = await browser.newPage()
    return page.evaluate(pixelDiff,{inputs:[b.png,a.png].map(png => png.toString('base64')), threshold:p.limits.channel})
  })
  check(raw,'截图尺寸不同，需重新取证')
  const {image,...pixels} = raw
  const diff = Buffer.from(image,'base64')
  const details = differences(p,b.c.metrics,a.c.metrics)
  if (pixels.ratio > p.limits.maxRatio) {
    details.push({name:'page',field:'pixelRatio',expected:p.limits.maxRatio,observed:pixels.ratio})
  }
  const report = {
    schema:1, scope:'visual-subset', scenarioId:p.scenarioId, fixtureId:p.fixtureId,
    baselineVersion:p.baselineVersion, revision:p.revision, environment:b.c.environment,
    baselineDigest:b.digest, actualDigest:a.digest, baselineAt:b.c.capturedAt, actualAt:a.c.capturedAt,
    limits:p.limits, pixels, details, diffSha256:sha(diff), status:details.length ? 'FAIL' : 'PASS'
  }
  return {report,diff}
}

export async function validate(args) {
  check(args.length === 4, '用法 plan.json 基准目录 实现目录 对比目录')
  const {report,diff} = await compare(...args.slice(0,3))
  const recorded = JSON.parse(await read(args[3],'comparison.json'))
  check(equal(recorded,report) && diff.equals(await read(args[3],'diff.png')), '存档与复算结果不同，需复查原始证据')
  return report
}

export function resultCode(report) {
  process.exitCode = report.status === 'FAIL' ? 1 : 0
}
