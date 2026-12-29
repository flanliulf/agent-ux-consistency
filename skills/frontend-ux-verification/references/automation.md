# 本地视觉对比工具（Local Visual Comparison）

工具只检查**一个场景、一个视口、一组指定元素和一张整屏截图**。结果字段 `scope=visual-subset`。把结果写到[验收记录](../templates/verification-report.md)对应行。使用[逐维检查表](verification-checks.md)独立完成其余判断。脚本不授予验收、发布或修改业务数据的权限。

## 先确认条件（Preflight）

- 使用本地可信 Node.js、Playwright 和 Chromium 系浏览器。工具从执行命令的目录解析 `playwright`，也可通过 `UX_PLAYWRIGHT_PATH` 指向已核实的本机 Playwright 包绝对路径。浏览器通道选 `chromium`、`chrome` 或 `msedge`。工具不下载依赖，不使用日常浏览器配置。缺少运行条件时改用获准的等价取证方式。
- 只操作隔离的虚构样例。使用本地文件或回环地址，同一页面的依赖应同源。不支持第三方资源、WebSocket、登录凭据、真实订单或私有数据。计划里的点击和填写会实际执行。先逐项核对操作、权限和可能的写入。不要对未审查的配置、源码或网站运行。
- 确认原型是已批准的当前场景。两个入口均显示业务内容，去掉预览器外壳。要另行核实运行制品、配置、用户角色、业务状态、数据、时钟、滚动位置和字体。计划中的 `revision` 是操作者声明的标识，摘要只能检查记录一致性，不能证明批准、版本归属、截图真伪或业务正确性。
- 一个执行批次使用独立目录。不要覆盖失败证据。保存计划、基准确认记录和两次取证摘要。输出目录必须尚不存在，父目录须可写。执行中断可能留下空或不完整目录，补测请用新目录。

## 编写计划（Plan）

在已授权的取证目录下准备 `plan.json`。以下为虚构示例，假定同目录有 `design.html` 与 `app.html`，均有主区、页头和打开说明的按钮。阈值由项目事先约定。示例使用最大通道差 10、单图差异比例 0.01、坐标与尺寸分别容许 2 CSS px。

```json
{
  "scenarioId": "S01",
  "baselineVersion": "v2",
  "fixtureId": "DEMO",
  "viewport": {"width": 393, "height": 852},
  "dpr": 1,
  "channel": "chrome",
  "limits": {"positionPx": 2, "sizePx": 2, "channel": 10, "maxRatio": 0.01},
  "baseline": {
    "url": "design.html",
    "ready": "main",
    "steps": [{"action": "click", "selector": "button"}],
    "selectors": {"head": "header", "modal": "dialog"}
  },
  "actual": {
    "url": "app.html",
    "ready": "main",
    "steps": [{"action": "click", "selector": "button"}],
    "selectors": {"head": "header", "modal": "dialog"}
  },
  "revision": "build-7"
}
```

- 相对 URL 按计划文件所在目录解析。场景、版本、样例、元素标识用字母、数字、点、下划线或连字符。首屏无操作时填 `"steps": []`。只取设计基准时可以暂不提供 `actual` 和 `revision`。
- 两侧 `selectors` 键相同，值是各自页面的 CSS 选择器。每个选择器应唯一定位到预期出现的元素。缺少目标时检查选择器和初态，区分实际缺陷与取证配置错误。要核对整页和关键细节，不能只选一个共同外框。
- 操作按序执行。支持 `click`、`wait`（等待可见）、`fill`（另填 `value`），都使用 `selector`。页面纵向滚动用 `{"action":"scroll","y":900}`。操作结束再等待 `ready` 可见。异步页面应选能代表目标状态已稳定的标识。
- 条件、样例或基准改变时重新取证并核对确认范围。脚本使用 JSON 字段序列生成摘要，重新排序对象字段也可能要求重采。

## 取证和复算（Run and Recheck）

下文命令从计划所在目录执行。若目录无法解析 Playwright，先设置上述环境变量。安装在其他位置时，改用对应技能的 `scripts` 目录。

```sh
S="$HOME/.agents/skills/frontend-ux-verification/scripts"
node "$S/capture-screenshots.mjs" plan.json baseline design-run
```

先打开 `design-run/screen.png` 和 `design-run/capture.json`，核实基准及操作状态。确认后，把打印的 `captureDigest` 作为计划的顶层字段 `baselineDigest`，值为 64 个小写十六进制字符。保留原有字段。确认 `actual` 和 `revision` 对应待验制品，再执行以下命令。每条命令单独查看退出码。

```sh
node "$S/capture-screenshots.mjs" plan.json actual actual-run
node "$S/compare-screenshots.mjs" plan.json design-run actual-run comparison-run
node "$S/validate-evidence.mjs" plan.json design-run actual-run comparison-run
node "$S/generate-report.mjs" plan.json design-run actual-run comparison-run
```

- [取证](../scripts/capture-screenshots.mjs)使用独立浏览器上下文，按计划设置视口及 DPR，固定语言 `zh-CN`、时区 `Asia/Shanghai`，等待字体和常规可见图片，采样两次检查稳定性。[布局测量](../scripts/extract-layout-metrics.mjs)由取证脚本调用。每侧生成 `screen.png` 和 `capture.json`，后者含运行信息、CSS 读数和截图摘要。
- [比较](../scripts/compare-screenshots.mjs)输出 `comparison.json` 与 `diff.png`。红色表示明显差异。按原始截图尺寸逐像素比较，RGBA 任一通道差绝对值超过 `limits.channel` 的像素计入分子。分母为整图像素数，不排除动态区域，不缩放图片。
- [复算](../scripts/validate-evidence.mjs)和[报告](../scripts/generate-report.mjs)都检查计划、版本、基准摘要、截图摘要、测量完整性、环境、已存结果和差异图。两者重新比较留存的图像与读数，不重新访问应用。报告输出到标准输出。复算一致也可能是确认了一项失败。
- 取证退出码 0 仅代表已生成记录。比较、复算和报告的退出码 0 代表本次抽查符合条件，1 代表抽查出现偏差，2 代表缺证、不可比或工具无法执行。发现偏差时继续保存、复算和说明失败。没有可复核的结果时不能报告通过。

## 如何解释结果（Interpretation）

工具检查单图比例、关键元素数量与基本可见性、位置、宽高、根字号、横向溢出增量和指定样式。样式按计算值比较，包含字体、字号、字重、行高、文字间距、前景与背景色、内边距、圆角、对齐、布局与定位方式。布局技术不同也会产生差异，需对照项目要求人工裁决并保留原始报告。元素有尺寸不代表无遮挡，字体族声明不代表实际字形。页面到达错误状态、两个入口最终落到同一份实现、动态行为异常等都需要独立反查。

`FAIL` 是该工具检查项的结果。选择器失效、脚本不适配或环境异常时，要复核原因，不能直接定性为应用缺陷。出现证据错误时保留此前已确认的反例。脚本不会检查其他场景、真机、用户确认、数据写入或验收计划完整性。按[共享契约](ux-consistency-contract.md)汇总。

## 本地自测（Local Regression）

已有依赖时，从可解析 Playwright 的目录运行[反例测试](../tests/visual-subset.test.mjs)。只在系统临时目录创建虚构页面，结束后删除该次测试目录。默认使用 Chromium，下面指定已安装的 Chrome。

```sh
UX_TEST_CHANNEL=chrome node --test "$HOME/.agents/skills/frontend-ux-verification/tests/visual-subset.test.mjs"
```

含正常对照、页头增高、字体放大、背景改变、同行改为堆叠、弹层消失、复算失败、记录缺失或被替换等情形。自测结果只说明这些样例下的工具行为。
