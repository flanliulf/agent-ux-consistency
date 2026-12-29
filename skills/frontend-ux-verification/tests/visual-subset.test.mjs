import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const scripts = fileURLToPath(new URL('../scripts/',import.meta.url))
const fixture = (h = 122, size = 16, bg = '#184f82', layout = 'flex', overlay = true) =>
  '<!doctype html><meta charset="utf-8"><style>body{margin:0}header{height:'+h+
  'px;background:'+bg+';color:white;font-size:'+size+'px}section{display:'+layout+
  '}dialog{padding:12px}</style><main><header>测试目录</header>'+
  '<section><div>名称</div><input aria-label="名称"></section>'+
  '<button onclick="document.querySelector(\'dialog\')?.showModal()">说明</button>'+
  (overlay ? '<dialog>示例内容</dialog>' : '')+'</main>'

test('本地虚构页面与证据的反向检查', async t => {
  const dir = await mkdtemp(join(tmpdir(),'ux-check-'))
  t.after(() => rm(dir,{recursive:true,force:true}))
  const write = (file,contents) => writeFile(join(dir,file),contents)
  const path = name => join(dir,name)
  const cfg = {
    scenarioId:'SC-01',baselineVersion:'v2',fixtureId:'f0',revision:'rev1',
    channel:process.env.UX_TEST_CHANNEL || 'chromium',
    viewport:{width:393,height:852},dpr:1,
    limits:{positionPx:2,sizePx:2,channel:10,maxRatio:0.01}
  }
  for (const side of ['baseline','actual']) {
    cfg[side] = {url:side+'.html',steps:[{action:'click',selector:'button'}],ready:'main',
      selectors:{heading:'header',form:'section',dialog:'dialog'}}
  }
  const savePlan = p => write('plan.json',JSON.stringify(p))
  const exec = (tool,code,...args) => {
    const proc = spawnSync(process.execPath,[join(scripts,tool+'.mjs'),path('plan.json'),...args],
      {encoding:'utf8',timeout:30000})
    assert.equal(proc.status,code,[tool,proc.error,proc.stdout,proc.stderr].join(' '))
    if (code === 2) assert.equal(JSON.parse(proc.stderr).status,'NOT_VERIFIED')
    return code === 2 || tool === 'generate-report' ? proc.stdout : JSON.parse(proc.stdout)
  }
  await write('baseline.html',fixture())
  await savePlan(cfg)
  cfg.baselineDigest = exec('capture-screenshots',0,'baseline',path('design')).captureDigest
  await savePlan(cfg)
  const targets = id => [path('design'), path(id), path(id+'-out')]
  for (const [id,html,element,field] of [
    ['same',fixture()],
    ['height',fixture(228),'heading','height'],
    ['font',fixture(122,20),'heading','fontSize'],
    ['background',fixture(122,16,'#ef9641'),'page','pixelRatio'],
    ['stack',fixture(122,16,undefined,'block'),'form','display'],
    ['missing',fixture(122,16,undefined,undefined,false),'dialog','count']
  ]) {
    await t.test(id,async () => {
      await write('actual.html',html)
      exec('capture-screenshots',0,'actual',path(id))
      const report = exec('compare-screenshots',field ? 1 : 0,...targets(id))
      assert.equal(report.scope,'visual-subset')
      assert.equal(report.status,field ? 'FAIL' : 'PASS')
      if (field) assert.ok(report.details.some(d => d.name === element && d.field === field))
      else assert.equal(report.pixels.changed,0)
    })
  }
  await t.test('复验保持原有失败，报告限定为单图',() => {
    assert.equal(exec('validate-evidence',1,...targets('height')).status,'FAIL')
    assert.match(exec('generate-report',1,...targets('height')),/122 \| 228/)
    assert.equal(exec('validate-evidence',0,...targets('same')).status,'PASS')
  })
  await t.test('旧版本、替换阈值或证据和漏测均不通过',async () => {
    for (const patch of [{revision:'rev2'},{limits:{...cfg.limits,maxRatio:0.8}},
      {baselineDigest:'0'.repeat(64)},{actual:cfg.baseline},{actual:{...cfg.actual,url:'https://example.invalid/'}}]) {
      await savePlan({...cfg,...patch})
      exec('validate-evidence',2,...targets('same'))
    }
    await savePlan(cfg)
    exec('validate-evidence',2,...targets('not-run'))
    exec('validate-evidence',2,path('design'),path('height'),path('same-out'))
    const file = path('height-out/comparison.json')
    const report = JSON.parse(await readFile(file,'utf8'))
    report.status = 'PASS'
    await writeFile(file,JSON.stringify(report))
    exec('validate-evidence',2,...targets('height'))
    await write('same/screen.png','stale')
    exec('validate-evidence',2,...targets('same'))
    exec('capture-screenshots',2,'baseline',path('design'))
  })
})
