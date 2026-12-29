import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { isDeepStrictEqual } from 'node:util'

export const sha = buffer => createHash('sha256').update(buffer).digest('hex')
export const equal = isDeepStrictEqual
export const encode = value => JSON.stringify(value, null, 2) + '\n'

class EvidenceError extends Error {}
export function check(ok, message) {
  if (!ok) throw new EvidenceError(message)
}
export function record(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}
export function allowedFields(value, names) {
  check(record(value) && Object.keys(value).every(k => names.includes(k)), '存在无效或不支持的配置字段')
}
export function validNumber(value, min, max) {
  return Number.isFinite(value) && value >= min && value <= max
}
export function id(value) {
  return typeof value === 'string' && /^[\p{L}\d_.-]{1,100}$/u.test(value)
}

export async function newFolder(folder) {
  try { await mkdir(folder, { mode: 0o700 }) }
  catch { throw new EvidenceError('需使用不存在的输出目录，父目录必须可写') }
}

export const save = (folder, name, data) => writeFile(join(folder, name), data, { flag: 'wx', mode: 0o600 })
export const read = (folder, name) => readFile(join(folder, name))
export const commonKey = p => sha(encode([p.scenarioId, p.baselineVersion, p.fixtureId,
  p.viewport, p.dpr, p.channel, p.limits, p.baseline]))
export const runKey = p => sha(encode([commonKey(p), p.baselineDigest, p.revision, p.actual]))

// 仅支持可信项目的本地静态页面或回环测试服务。
export function localURL(raw, relativeTo) {
  check(typeof raw === 'string' && raw.trim(), '缺少本地 URL')
  const u = new URL(raw, relativeTo)
  check(!u.username && !u.password && (
    (u.protocol === 'file:' && !u.host) ||
    (['http:', 'https:'].includes(u.protocol) && ['127.0.0.1', 'localhost', '[::1]'].includes(u.hostname))
  ), '只接受本地文件和无凭据的回环 URL')
  return u
}

export async function plan(file, side) {
  const p = JSON.parse(await readFile(file, 'utf8'))
  allowedFields(p, ['scenarioId','baselineVersion','fixtureId','viewport','dpr','channel','limits',
    'baseline','actual','baselineDigest','revision'])
  check([p.scenarioId, p.baselineVersion, p.fixtureId].every(id), '请填写有效场景、基准和样例标识')
  allowedFields(p.viewport, ['width','height'])
  const {width, height} = p.viewport
  check([width, height].every(v => Number.isInteger(v) && validNumber(v, 1, 8192)) &&
    validNumber(p.dpr, 0.5, 4) && width * height * p.dpr ** 2 <= 16000000, '视口或 DPR 超出支持范围')
  check(['chromium','chrome','msedge'].includes(p.channel), '请指定已安装的浏览器')
  allowedFields(p.limits, ['positionPx','sizePx','channel','maxRatio'])
  const { positionPx, sizePx, channel, maxRatio } = p.limits
  check([positionPx,sizePx].every(n => validNumber(n,0,8192)) &&
    Number.isInteger(channel) && validNumber(channel,0,254) &&
    validNumber(maxRatio,0,1) && maxRatio < 1, '需显式给出比较阈值，maxRatio 为小于 1 的比例')
  const base = pathToFileURL(resolve(file))
  const local = obj => {
    allowedFields(obj, ['url','steps','selectors','ready'])
    check(record(obj.selectors) && Object.keys(obj.selectors).length > 0 &&
      Object.keys(obj.selectors).every(id) && Object.values(obj.selectors).every(v => typeof v === 'string' && v.trim()),
      '至少指定一个具名 CSS 选择器')
    check(typeof obj.ready === 'string' && obj.ready.trim() && Array.isArray(obj.steps), '缺少 ready 或 steps')
    return localURL(obj.url, base)
  }
  const baseline = local(p.baseline)
  if (side === 'baseline') return {p, url: baseline}
  check(side === 'actual' && id(p.revision) && /^[a-f0-9]{64}$/.test(p.baselineDigest), '需要实现版本与已确认的基准摘要')
  const url = local(p.actual)
  check(url.href !== baseline.href, '基准和实现不可指向同一入口')
  check(equal(Object.keys(p.baseline.selectors).sort(), Object.keys(p.actual.selectors).sort()), '两端检查的元素名称不同')
  return {p, url}
}

export async function withBrowser(p, run) {
  const require = createRequire(join(process.cwd(), 'package.json'))
  let chromium
  try { ({chromium} = require(process.env.UX_PLAYWRIGHT_PATH || 'playwright')) }
  catch { throw new EvidenceError('无法加载 Playwright，请检查项目依赖或 UX_PLAYWRIGHT_PATH') }
  const browser = await chromium.launch({
    headless:true, ...(p.channel === 'chromium' ? {} : {channel:p.channel})
  })
  try { return await run(browser) }
  finally { await browser.close() }
}

export async function main(run) {
  try {
    await run(process.argv.slice(2))
  } catch (err) {
    // 浏览器原始错误可能带 URL、DOM、文件路径和输入内容。
    const safe = err instanceof EvidenceError
    const reason = safe ? err.message : '请检查本地配置、证据、浏览器及页面就绪条件'
    console.error(JSON.stringify({scope:'visual-subset',status:'NOT_VERIFIED',reason}))
    process.exitCode = 2
  }
}
