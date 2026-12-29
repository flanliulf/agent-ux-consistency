import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import {
  cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync,
  readlinkSync, realpathSync, rmSync, symlinkSync, writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, isAbsolute } from 'node:path'
import { fileURLToPath } from 'node:url'

const repo = fileURLToPath(new URL('../', import.meta.url))
const names = ['ux-design-consistency','frontend-ux-implementation','frontend-ux-verification']

function sandbox(t) {
  const base = realpathSync(mkdtempSync(join(tmpdir(),'agent-ux-')))
  t.after(() => rmSync(base,{recursive:true,force:true}))
  const home = join(base,'home')
  const copy = join(home,'repos','sample project')
  for (const dir of ['skills','scripts']) cpSync(join(repo,dir),join(copy,dir),{recursive:true})
  const options = {cwd:base,env:{...process.env,HOME:home},encoding:'utf8'}
  // 隔离测试绝不允许指向真实主目录。
  const reported = execFileSync(process.execPath,['-p','require("node:os").homedir()'],options).trim()
  assert.equal(reported,home)
  function run(code,...args) {
    const proc = spawnSync(process.execPath,[join(copy,'scripts/link-skills.mjs'),...args],options)
    assert.equal(proc.status,code,[proc.error,proc.stderr,proc.stdout].join('\n'))
  }
  return {copy,run,agents:join(home,'.agents','skills'),claude:join(home,'.claude','skills')}
}

test('两个全局目录直接跟随源定义，重复安装和解除均可重跑',t => {
  const {copy,run,agents,claude} = sandbox(t)
  run(1)
  assert.ok(!existsSync(agents) && !existsSync(claude))
  run(0,'install')
  run(0,'install')
  run(0,'check')
  for (const name of names) {
    const src = join(copy,'skills',name)
    const file = join(src,'SKILL.md')
    writeFileSync(file,readFileSync(file,'utf8')+'\n新版本\n')
    for (const host of [agents,claude]) {
      const link = join(host,name)
      assert.ok(lstatSync(link).isSymbolicLink())
      assert.ok(!isAbsolute(readlinkSync(link)))
      assert.equal(realpathSync(link),src)
      assert.match(readFileSync(join(link,'SKILL.md'),'utf8'),/新版本/)
    }
  }
  run(0,'unlink','claude')
  run(0,'check','agents')
  run(1,'check','claude')
  run(0,'unlink')
  run(0,'unlink')
  for (const name of names) assert.ok(existsSync(join(copy,'skills',name,'SKILL.md')))
})

test('同名实体目录阻塞整批安装，不改变原文件',t => {
  const {run,agents,claude} = sandbox(t)
  const old = join(claude,names[2])
  mkdirSync(old,{recursive:true})
  writeFileSync(join(old,'keep'),'keep')
  run(2,'install')
  assert.ok(!existsSync(agents))
  assert.equal(readFileSync(join(old,'keep'),'utf8'),'keep')
})

test('其他来源的链接和失效链接不被接管或删除',t => {
  const {run,agents,claude} = sandbox(t)
  mkdirSync(agents,{recursive:true})
  symlinkSync('missing-target',join(agents,names[0]))
  symlinkSync('..',join(agents,names[1]))
  run(2,'check')
  run(2,'install')
  run(2,'unlink')
  assert.equal(readlinkSync(join(agents,names[0])),'missing-target')
  assert.equal(readlinkSync(join(agents,names[1])),'..')
  assert.ok(!existsSync(claude))
})

test('缺少源定义或输入错误时不写全局目录',t => {
  const {copy,run,agents,claude} = sandbox(t)
  run(2,'install','unknown')
  rmSync(join(copy,'skills',names[1],'SKILL.md'))
  run(2,'install')
  assert.ok(!existsSync(agents) && !existsSync(claude))
})
