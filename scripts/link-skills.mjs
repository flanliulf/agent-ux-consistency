#!/usr/bin/env node
// 仅管理已声明的三个技能。不会覆盖同名目录，也不会改动全局配置。
import { lstatSync, mkdirSync, readFileSync, readlinkSync, realpathSync, symlinkSync, unlinkSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const source = fileURLToPath(new URL('../skills/', import.meta.url))
const names = ['ux-design-consistency', 'frontend-ux-implementation', 'frontend-ux-verification']
const hosts = ['agents', 'claude']

function inspect({ directory, name, target }) {
  const path = join(directory, name)
  const stat = lstatSync(path, { throwIfNoEntry: false })
  if (!stat) return 'missing'
  if (!stat.isSymbolicLink()) return 'conflict'
  const dest = resolve(directory, readlinkSync(path))
  return dest === target ? 'linked' : 'conflict'
}

function main([action = 'check', host = 'both', ...extra]) {
  if (!['check','install','unlink'].includes(action) || ![...hosts,'both'].includes(host) || extra.length) {
    throw new Error('用法 node scripts/link-skills.mjs [check|install|unlink] [both|agents|claude]')
  }
  if (action !== 'unlink') {
    for (const name of names) {
      const text = readFileSync(join(source, name, 'SKILL.md'), 'utf8')
      const block = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/)
      if (!block || !block[1].split(/\r?\n/).includes('name: ' + name)) {
        throw new Error('技能名称与目录不符 ' + name)
      }
    }
  }
  const entries = []
  for (const id of host === 'both' ? hosts : [host]) {
    const root = join(homedir(), '.' + id, 'skills')
    // 全局技能根目录自身也可能是软链接。相对目标以实际目录为准。
    const directory = lstatSync(root, { throwIfNoEntry: false }) ? realpathSync(root) : root
    for (const name of names) {
      entries.push({ directory, name, target:join(source,name), id })
    }
  }
  for (const entry of entries) {
    entry.state = inspect(entry)
    console.log(entry.id, entry.name, entry.state)
  }
  if (entries.some(e => e.state === 'conflict')) {
    throw new Error('有同名文件、目录或指向其他来源的链接，未做修改。请先核实差异并备份。')
  }
  if (action === 'check') {
    if (entries.some(e => e.state !== 'linked')) process.exitCode = 1
    return
  }
  for (const e of entries) {
    const path = join(e.directory, e.name)
    if (action === 'install' && inspect(e) === 'missing') {
      mkdirSync(e.directory, {recursive:true})
      const parent = realpathSync(e.directory)
      symlinkSync(relative(parent, e.target), path, 'dir')
      console.log('已链接', path)
    } else if (action === 'unlink' && inspect(e) === 'linked') {
      unlinkSync(path)
      console.log('已解除', path)
    }
  }
}

try { main(process.argv.slice(2)) }
catch (err) { console.error(err.message); process.exitCode = 2 }
