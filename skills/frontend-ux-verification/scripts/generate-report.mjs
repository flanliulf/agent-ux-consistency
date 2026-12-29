import { main } from './support.mjs'
import { validate, resultCode } from './visual-comparison.mjs'

function cell(value) {
  return String(value).replace(/[|<>&\x60\n\r]/g, c => '&#'+c.charCodeAt(0)+';')
}

await main(async args => {
  const r = await validate(args)
  const {browser,platform,release,viewport,dpr,channel} = r.environment
  const px = r.pixels
  console.log('# '+r.scenarioId+' 视觉抽查（Visual Subset）\n')
  console.log('**'+r.status+'** 仅覆盖一幅视口截图和指定元素。整体验收需独立完成。\n')
  console.log('- 基准 '+r.baselineVersion+'，实现 '+r.revision+'，样例 '+r.fixtureId)
  console.log('- '+platform+' '+release+'，'+channel+' '+browser+'，'+viewport.width+' × '+viewport.height+' CSS px，DPR '+dpr)
  console.log('- 指定元素的位置允许偏差 '+r.limits.positionPx+' CSS px，尺寸允许偏差 '+r.limits.sizePx+' CSS px，所测样式逐项相等')
  console.log('- 像素 '+px.width+' × '+px.height+'，最大 RGBA 通道差超过 '+r.limits.channel+
    ' 的像素占 '+px.changed+'/'+px.total+'（'+(100*px.ratio).toFixed(5)+'%），上限 '+(100*r.limits.maxRatio)+'%，无排除区域')
  console.log('- 基准 '+r.baselineAt+'，capture.json SHA-256 '+r.baselineDigest)
  console.log('- 实现 '+r.actualAt+'，capture.json SHA-256 '+r.actualDigest)
  console.log('- 差异图 diff.png SHA-256 '+r.diffSha256+'\n')
  if (r.details.length) {
    console.log('| 元素 | 检查项 | 基准或上限 | 实测 |')
    console.log('| --- | --- | --- | --- |')
    for (const x of r.details) console.log('| '+[x.name,x.field,x.expected,x.observed].map(cell).join(' | ')+' |')
  }
  console.log('\n请在验收记录中附上方案、两次取证和对比目录。人工核实基准批准范围、运行版本、样例、可达性、行为与业务结果。')
  resultCode(r)
})
