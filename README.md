# Deepcel 工作簿

把 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) WebUI 变成一张 **Excel 工作表**的皮肤：标题栏、功能区选项卡、悬浮的白色圆角功能区、编辑栏、列标行号、工作表标签、状态栏，外观对照 Microsoft 365（视觉刷新，「白色」主题）取样上色。

原皮肤来自 `Small-tailqwq/dsh-deepcel`（v1 cordis 插件），本仓库是按 `@linxin666/dsh-client-ui-skin-center` 的 skin-manifest-v2 契约重写的纯资产目录，2.0 版整体重做。

## 界面对照

| Excel 里 | 这里是什么 |
| --- | --- |
| 标题栏 | 会话名 + `Deepcel`、居中的会话搜索框、右侧是原生的会话面板 / 更多 / 右侧窗格按钮 |
| 选项卡 | **文件 · 开始 · 视图 · 加载项**，每个选项卡里的按钮都有实际功能 |
| 功能区 | 「开始」：剪贴板（粘贴）、字号（缩放）、对齐方式（版心窄/标准/宽）、单元格（新建会话）、编辑（查找）。右侧**常驻**「模式」「模型」两组 |
| 编辑栏 | **原生输入框**。名称框显示选中的单元格/区域，`fx` 右边就是打字的地方，右端是附件、语音、发送 |
| 列标 / 行号 | A、B、C… 与 1、2、3…，行号随对话滚动 |
| 工作表标签 | 当前工作区下的会话；点击切换，右键打开会话菜单，`+` 新建会话 |
| 状态栏 | 就绪 / 正在生成、原生的速度与用量统计、对话视图切换、缩放滑块 |
| 单元格选区 | 点击空白处选中单元格，点击一段消息选中它覆盖的区域，名称框同步显示坐标 |

### 输入和模型切换在哪

- **输入窗口** = 编辑栏（名称框和 `fx` 右边的白框）。它是应用自己的输入框，只是被移到了这里，占位提示、`/` 指令、`@` 引用、附件预览都照常工作。
- **模型切换** = 功能区右侧的「模型」组，始终可见：点模型名打开模型面板，旁边是推理档位和团队模式；「模式」组是访问权限。
- 折叠功能区（选项卡行右端的箭头）后，这些控件会回到编辑栏里面，不会消失。

## 安装

需要 Python 3（只用标准库）：

```sh
python tools/install.py                   # 安装为 deepcel（并校准 dsh-market.provenance.json）
python tools/install.py --id deepcel-dev  # 换一个 id 并排安装，用来测试
python tools/install.py --check           # 只检查 provenance 哈希是否与文件一致
python tools/install.py --home D:\dshhome # 自定义 DSH_HOME（默认 $DSH_HOME 或 ~/.dsh）
```

然后在 DSH 里打开 **设置 → Web 扩展 → 皮肤**，选择「Deepcel 工作簿」。也可以直接调接口：

```sh
curl -X POST http://127.0.0.1:3080/api/skin-center/v2/active \
  -H 'content-type: application/json' -d '{"active":"deepcel"}'
```

## 目录

```
skin.json                    # v2 清单
skin.css                     # 界面本身：配色 token、标题栏、选项卡、功能区、编辑栏、行列标、标签栏、状态栏
patches.css                  # 对原生界面的改动：外框留白、网格、停靠控件的外观；全部挂在 body[data-xl-workbook] 之后
hooks.mjs                    # SkinHooks：搭界面、停靠原生控件、布局同步、选区与工作表标签
dsh-market.provenance.json   # 皮肤中心据此信任 hooks（由 tools/install.py 生成）
preview/                     # light.webp / dark.webp
tools/install.py             # 安装并生成 provenance
tools/smoke.mjs              # 在模拟 DOM 里跑一遍 apply / layout / cleanup，抓运行时错误
docs/index.html              # 项目主页
```

## hooks 的信任模型

皮肤中心**默认不运行**用户目录里的皮肤带来的 hooks：`GET /api/skin-center/v2/skins/deepcel/hooks.mjs` 只有在 `dsh-market.provenance.json` 里的 sha256 与磁盘上的**原始字节**一致时才返回 200。哈希对不上的常见原因是换行符：Windows 检出成 CRLF 后哈希就变了。

所以一律用 `tools/install.py` 安装：它把文本文件统一成 LF、按写出的字节计算哈希、再回写 provenance。hooks 被拒绝时页面只会剩下配色，没有功能区、编辑栏和网格。

## 实现要点

- **停靠而不是模仿。** 输入框、模型按钮、权限开关、发送键都是 React 渲染的原生节点，只用 `position: fixed` 挪到界面上的槽位里，不重新挂载、不代理点击，所以菜单、快捷键、禁用状态都是原来的。某个槽位不存在时（比如功能区被折叠），控件回到它原本的位置。
- **定位基准要自己算。** 输入区底座带着 `will-change: transform`，会成为内部 `position: fixed` 元素的包含块。每个停靠控件都按自己真实的包含块换算坐标，并在落位后复核一次。
- **布局同步不依赖动画帧。** 页面在后台时浏览器不派发 `requestAnimationFrame`，所以同步同时挂了 rAF 和定时器；停靠坐标没稳定时会再跑一轮，最多 6 轮。
- **加载器的作用域规则。** 裸 `:root` 块里的声明会被克隆到 `body`，`:root[...]` 这种写法不会被改写。因此几何变量和状态标记（`body[data-xl-*]`）都写在 `body` 上，样式里的条件选择器也用 `body[...]` 开头。
- **列标和选区单独一层。** 新会话页的会话根节点是隔离层，为了让停出来的按钮可点，它需要整体抬到界面之上；列标、行号、选区因此放在更高的一层（`[data-xl-host="headings"]`）。
- 查找原生控件只用应用自己的 `data-*` 属性和带语义的类名片段（如 `[class*="standardControls"]`），不写 CSS Modules 哈希前缀。

已验证环境：DSH Web 内核 0.3.0-rc.2、skin-center 0.4.26、`dsh-model-palette` 已安装。覆盖对话页、新会话页、暗色、窄窗口（900×700）、侧栏收起、右侧窗格、功能区折叠和卸载还原。

## 诊断

浏览器控制台里有 `window.__deepcelWorkbook`：

```js
__deepcelWorkbook.state                 // 当前选区、标题、停靠签名
__deepcelWorkbook.docks                 // id → { node, parked, cb }
__deepcelWorkbook.layout()              // 立即跑一轮布局同步
__deepcelWorkbook.dispose()             // 卸载（等同切换到别的皮肤）
```

改动 hooks 后先跑 `node --check hooks.mjs && node tools/smoke.mjs`，再安装到页面上看效果。

## 许可与商标

BSD-3-Clause，见 [LICENSE](LICENSE) 与 [NOTICE](NOTICE)。Deepcel 是独立的社区项目，与 Microsoft 没有关联；仓库不包含 Microsoft 的代码、图标、字体或其他素材。Microsoft Excel 是 Microsoft 公司集团的商标。
