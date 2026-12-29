import { main, check, encode, newFolder, save } from './support.mjs'
import { compare, resultCode } from './visual-comparison.mjs'

await main(async args => {
  check(args.length === 4, '用法 compare-screenshots.mjs plan.json 基准目录 实现目录 新对比目录')
  const {report,diff} = await compare(...args.slice(0,3))
  await newFolder(args[3])
  await save(args[3],'diff.png',diff)
  await save(args[3],'comparison.json',encode(report))
  console.log(encode(report))
  resultCode(report)
})
