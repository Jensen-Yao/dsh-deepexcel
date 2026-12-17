/**
 * Deepcel Workbook — skin hooks for the dsh skin-center.
 * Contract: x-org.linxin666.skin-center/v1alpha1 (SkinHooks).
 *
 * The skin turns the dsh web console into an Excel-style workbook. The chrome
 * (title bar, ribbon tabs, ribbon, formula bar, column letters, row numbers,
 * sheet tabs and status bar) is built here. The native controls that matter
 * most — the composer, the model trigger, the permission switch, the send
 * button — are not imitated but *docked*: they stay exactly where React
 * rendered them and are only moved with position:fixed, so every native
 * behaviour (popovers, shortcuts, disabled states) keeps working.
 *
 * Lookups rely on data-* attributes the app owns, or on class-name fragments
 * that carry meaning (``[class*="standardControls"]``). Hashed prefixes are
 * never hardcoded.
 */

const SVG_NS = 'http://www.w3.org/2000/svg'

/* Worksheet metrics in px; column width and row height also drive the grid. */
const COL_W = 64
const ROW_H = 20
const ROW_HEAD_W = 36
const COL_HEAD_H = 20

/* Chrome sits below docked native controls so popovers anchored inside the
   composer keep their own stacking order. */
const CHROME_Z = '6'
const DOCK_Z = '7'

const TABS = ['file', 'home', 'view', 'addins']
const PREFS_KEY = 'deepcel.workbook.prefs'
const LAYOUT_COLS = { narrow: 9, standard: 11, wide: 13 }
const ZOOM_MIN = 0.8
const ZOOM_MAX = 1.5
const ZOOM_STEP = 0.1

const DEFAULT_PREFS = {
  tab: 'home',
  width: 'standard',
  zoom: 1,
  gridlines: true,
  headings: true,
  formulaBar: true,
  ribbonCollapsed: false,
}

const ICONS = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3 20 20"/>',
  paste: '<path d="M9 5H7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><path d="M9 4h6v3.5H9z"/><path d="M8.5 11.5h7M8.5 15h7"/>',
  grid: '<path d="M4 5h16v14H4z"/><path d="M4 10h16M4 15h16M9.3 5v14M14.6 5v14"/>',
  headings: '<path d="M4 5h16v14H4z"/><path d="M10 5v14M4 11h16"/>',
  formula: '<path d="M5 8h14M5 12h9M5 16h14"/>',
  panelLeft: '<rect x="3.5" y="5" width="17" height="14" rx="1"/><path d="M10 5v14"/>',
  chevronUp: '<path d="m6 15 6-6 6 6"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  first: '<path d="m11.5 7-5 5 5 5M18 7l-5 5 5 5"/>',
  prev: '<path d="m14.5 7-5 5 5 5"/>',
  next: '<path d="m9.5 7 5 5-5 5"/>',
  last: '<path d="m12.5 7 5 5-5 5M6 7l5 5-5 5"/>',
  zoomIn: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3 20 20M7.5 10.5h6M10.5 7.5v6"/>',
  zoomOut: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3 20 20M7.5 10.5h6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
}

const TEXT = {
  zh: {
    workbook: '新工作簿',
    app: 'Deepcel',
    search: '搜索会话',
    tabs: { file: '文件', home: '开始', view: '视图', addins: '加载项' },
    groups: {
      file: '工作簿', clipboard: '剪贴板', fontSize: '字号', layout: '对齐方式', cells: '单元格', editing: '编辑',
      show: '显示', window: '窗口', addins: '加载项', book: '工作簿', mode: '模式', model: '模型',
    },
    newSession: '新建',
    newSessionHint: '新建会话（Ctrl+Alt+N）',
    find: '查找',
    findHint: '搜索会话',
    sidebar: '侧栏',
    sidebarHint: '显示或隐藏侧边栏',
    paste: '粘贴',
    pasteHint: '把剪贴板里的文字粘贴到编辑栏',
    narrow: '窄',
    standard: '标准',
    wide: '宽',
    gridlines: '网格线',
    headings: '行号列标',
    formulaBar: '编辑栏',
    collapse: '折叠功能区',
    expand: '展开功能区',
    zoomIn: '放大',
    zoomOut: '缩小',
    zoomReset: '恢复 100%',
    shrink: '缩小字号',
    grow: '放大字号',
    ready: '就绪',
    busy: '正在生成…',
    nameBox: '名称框',
    noEditor: '当前视图没有编辑栏',
    first: '第一张工作表',
    prev: '上一张工作表',
    next: '下一张工作表',
    last: '最后一张工作表',
    add: '新建工作表',
    sheets: '工作表标签',
    zoomLabel: '显示比例',
  },
  en: {
    workbook: 'New workbook',
    app: 'Deepcel',
    search: 'Search sessions',
    tabs: { file: 'File', home: 'Home', view: 'View', addins: 'Add-ins' },
    groups: {
      file: 'Workbook', clipboard: 'Clipboard', fontSize: 'Font Size', layout: 'Alignment', cells: 'Cells', editing: 'Editing',
      show: 'Show', window: 'Window', addins: 'Add-ins', book: 'Workbook', mode: 'Mode', model: 'Model',
    },
    newSession: 'New',
    newSessionHint: 'New session (Ctrl+Alt+N)',
    find: 'Find',
    findHint: 'Search sessions',
    sidebar: 'Sidebar',
    sidebarHint: 'Show or hide the sidebar',
    paste: 'Paste',
    pasteHint: 'Paste clipboard text into the formula bar',
    narrow: 'Narrow',
    standard: 'Standard',
    wide: 'Wide',
    gridlines: 'Gridlines',
    headings: 'Headings',
    formulaBar: 'Formula bar',
    collapse: 'Collapse the ribbon',
    expand: 'Expand the ribbon',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    zoomReset: 'Reset to 100%',
    shrink: 'Smaller text',
    grow: 'Larger text',
    ready: 'Ready',
    busy: 'Working…',
    nameBox: 'Name box',
    noEditor: 'No formula bar in this view',
    first: 'First sheet',
    prev: 'Previous sheet',
    next: 'Next sheet',
    last: 'Last sheet',
    add: 'New sheet',
    sheets: 'Sheet tabs',
    zoomLabel: 'Zoom',
  },
}

function readLang() {
  const lang = (document.documentElement.lang || navigator.language || 'zh').toLowerCase()
  return lang.startsWith('en') ? 'en' : 'zh'
}

function h(tag, attrs, ...children) {
  const node = document.createElement(tag)
  for (const [key, value] of Object.entries(attrs ?? {})) {
    if (value == null || value === false) continue
    if (key === 'class') node.className = value
    else if (key === 'text') node.textContent = value
    else if (key === 'html') node.innerHTML = value
    else if (key.startsWith('on')) node.addEventListener(key.slice(2).toLowerCase(), value)
    else node.setAttribute(key, value === true ? '' : String(value))
  }
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false) continue
    node.append(child instanceof Node ? child : document.createTextNode(String(child)))
  }
  return node
}

function icon(name, size = 16) {
  const svg = document.createElementNS(SVG_NS, 'svg')
  for (const [key, value] of Object.entries({
    viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
    'stroke-width': '1.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true',
  })) svg.setAttribute(key, String(value))
  svg.innerHTML = ICONS[name] ?? ''
  return svg
}

/* 0 -> A, 25 -> Z, 26 -> AA */
function columnLabel(index) {
  let label = ''
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) label = String.fromCharCode(65 + ((n - 1) % 26)) + label
  return label
}

function loadPrefs() {
  try {
    return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}') }
  } catch {
    return { ...DEFAULT_PREFS }
  }
}

function savePrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
  } catch {
    /* storage unavailable: keep the defaults for this session */
  }
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function makesStackingContext(node) {
  const style = getComputedStyle(node)
  const parentDisplay = node.parentElement ? getComputedStyle(node.parentElement).display : ''
  if (style.position === 'sticky' || (style.position !== 'static' && style.zIndex !== 'auto')) return true
  if (/flex|grid/.test(parentDisplay) && style.zIndex !== 'auto') return true
  return Number(style.opacity) < 1
    || style.transform !== 'none'
    || style.filter !== 'none'
    || style.perspective !== 'none'
    || style.backdropFilter !== 'none'
    || style.isolation === 'isolate'
    || style.mixBlendMode !== 'normal'
    || style.clipPath !== 'none'
    || /(layout|paint|strict|content)/.test(style.contain)
    || /(transform|opacity|filter|perspective)/.test(style.willChange)
}

export default function defineSkinHooks() {
  return {
    apply(ctx) {
      const doc = document
      const html = doc.documentElement
      const body = doc.body
      const t = TEXT[readLang()]
      let prefs = loadPrefs()
      let disposed = false
      const disposers = []
      ctx.onCleanup(() => {
        disposed = true
        for (const dispose of disposers.splice(0)) dispose()
      })

      const boot = () => {
        const rootEl = doc.getElementById('root')
        if (!rootEl?.firstElementChild) return false
        mount(rootEl)
        return true
      }
      if (!boot()) {
        /* The skin may be applied before React mounts #root. */
        let watched = null
        const wait = new MutationObserver(() => {
          if (disposed || boot()) {
            wait.disconnect()
            return
          }
          const current = doc.getElementById('root')
          if (current && current !== watched) {
            watched = current
            wait.observe(current, { childList: true })
          }
        })
        wait.observe(doc.body, { childList: true })
        disposers.push(() => wait.disconnect())
      }

      function mount(rootEl) {
        const state = {
          tab: TABS.includes(prefs.tab) ? prefs.tab : 'home',
          sel: { c0: 1, c1: 1, r0: 1, r1: 1 },
          geo: null,
          rowOffset: -1,
          colCount: 0,
          rowCount: 0,
          sheetsSig: null,
          addinsSig: null,
          title: null,
          busy: null,
          formulaH: -1,
          flowKey: '',
          flowEl: null,
          dockSig: null,
          settle: 0,
        }
        const docks = new Map()
        const raised = new Map()
        const slots = new Map()
        const sheetRows = new Map()
        const vars = new Set()
        const resizer = new ResizeObserver(schedule)

        /* ---------- lookups (hash-agnostic) ---------- */

        /* The composer input also carries a data-phase attribute, so the
           conversation root is always reached through its scroll port. */
        const scrollEl = () => rootEl.querySelector('[data-conversation-scroll]')
        const convEl = () => scrollEl()?.closest('[data-phase]') ?? null
        const hero = () => convEl()?.dataset.phase === 'hero'
        const cardEl = () => rootEl.querySelector('[data-composer-card]')
        const headerEl = () => convEl()?.querySelector('header') ?? null
        /* Geometry vars and state markers go on <body>: the skin-center
           clones bare :root declarations onto body, so anything written on
           html would be shadowed for every descendant. */
        const setVar = (name, value) => {
          if (body.style.getPropertyValue(name) !== value) body.style.setProperty(name, value)
          vars.add(name)
        }

        function findHeroTrigger(id) {
          const row = rootEl.querySelector('[data-phase="hero"] [class*="heroWorkspaceRow"]')
          if (!row) return null
          const buttons = [...row.querySelectorAll('button[aria-haspopup="menu"]')]
          const workspace = buttons.find((button) => button.parentElement === row)
          return id === 'workspace' ? workspace ?? null : buttons.find((button) => button !== workspace) ?? null
        }

        const DOCKS = [
          {
            id: 'composer', fill: true,
            find: () => {
              const card = cardEl()
              if (!card) return null
              return hero() ? card.parentElement : card.closest('[data-composer-seat]') ?? card.parentElement
            },
          },
          { id: 'send', find: () => cardEl()?.querySelector('button[class*="primary"]') ?? null },
          { id: 'add', find: () => cardEl()?.querySelector('[class*="tools"] > button') ?? null },
          {
            id: 'mic',
            find: () => cardEl()?.querySelector('[class*="activity"]')
              ?? cardEl()?.querySelector('button[aria-label*="语音"], button[aria-label*="voice" i]')?.parentElement ?? null,
          },
          { id: 'mode', find: () => cardEl()?.querySelector('[class*="modes"] button') ?? null },
          { id: 'models', hug: true, find: () => cardEl()?.querySelector('[class*="standardControls"]') ?? null },
          { id: 'stats', hug: true, find: () => cardEl()?.parentElement?.querySelector('[data-composer-dock]') ?? null },
          { id: 'util', hug: true, find: () => headerEl()?.querySelector('[class*="headerUtilities"]') ?? null },
          { id: 'corner', hug: true, find: () => headerEl()?.querySelector('[class*="headerCorner"]') ?? null },
          { id: 'views', hug: true, find: () => headerEl()?.querySelector('[class*="viewTabs"]')?.parentElement ?? null },
          { id: 'workspace', hug: true, find: () => findHeroTrigger('workspace') },
          { id: 'preset', hug: true, find: () => findHeroTrigger('preset') },
        ]
        const DOCK_PROPS = ['position', 'z-index', 'margin', 'top', 'left', 'right', 'bottom', 'width', 'min-width', 'max-width']

        const native = {
          newSession: () => rootEl.querySelector('[data-dsh-part="new-session"], button[aria-label="新建会话"], button[aria-label="New session"]')?.click(),
          find: () => rootEl.querySelector('button[aria-label="搜索会话"], button[aria-label="Search sessions"]')?.click(),
          sidebar: () => rootEl.querySelector('[data-sidebar-toggle], button[aria-label="展开侧边栏"], button[aria-label="收起侧边栏"]')?.click(),
        }

        /* ---------- chrome ---------- */

        const slot = (id, cls = '') => {
          const node = h('div', { class: `xl-slot ${cls}`, 'data-xl-slot': id })
          slots.set(id, node)
          return node
        }
        const bigButton = ({ glyph, glyphHtml, label, hint, act, value }) => h('button', {
          type: 'button', class: 'xl-big', title: hint ?? label, 'aria-label': hint ?? label, 'data-act': act, 'data-value': value,
        }, h('span', { class: 'xl-big-ico' }, glyphHtml ? h('span', { class: 'xl-glyph', html: glyphHtml }) : icon(glyph, 22)), h('span', { class: 'xl-big-lbl' }, label))
        const smallButton = ({ glyph, label, hint, act, value, on }) => h('button', {
          type: 'button', class: `xl-small${on ? ' is-on' : ''}`, title: hint ?? label, 'aria-label': hint ?? label,
          'data-act': act, 'data-value': value, 'aria-pressed': on === undefined ? undefined : String(on),
        }, on ? icon('check', 14) : glyph ? icon(glyph) : null, h('span', { class: 'xl-small-lbl' }, label))
        const group = (caption, ...rest) => {
          const extra = typeof rest[rest.length - 1] === 'string' ? rest.pop() : ''
          return h('div', { class: `xl-group${extra}` }, h('div', { class: 'xl-group-body' }, ...rest), h('div', { class: 'xl-caption' }, caption))
        }
        const navButton = (act, glyph, hint, cls = '') => h('button', { type: 'button', class: `xl-nav ${cls}`, 'data-act': act, title: hint, 'aria-label': hint }, icon(glyph, 14))

        const docTitle = h('span', { class: 'xl-docname', 'data-xl-doctitle': '' }, t.workbook)
        const tabButtons = TABS.map((id) => h('button', {
          type: 'button', class: `xl-tab${id === 'file' ? ' xl-tab-file' : ''}`, role: 'tab', 'data-xl-tab': id, 'data-act': 'tab',
        }, t.tabs[id]))
        const tabGroups = h('div', { class: 'xl-groups', 'data-xl-tabgroups': '' })
        const ribbonToggle = h('button', { type: 'button', class: 'xl-ribbon-toggle', 'data-act': 'ribbon', title: t.collapse, 'aria-label': t.collapse }, icon('chevronUp', 14))
        const bookGroup = h('div', { class: 'xl-group', 'data-xl-group': 'book' }, h('div', { class: 'xl-group-body' }, slot('workspace'), slot('preset')), h('div', { class: 'xl-caption' }, t.groups.book))
        const nameText = h('span', { 'data-xl-name': '' }, 'A1')
        const statusText = h('span', { 'data-xl-status': '' }, t.ready)
        const sheetList = h('div', { class: 'xl-sheetlist', 'data-xl-sheetlist': '', role: 'tablist', 'aria-label': t.sheets })
        const zoomValue = h('button', { type: 'button', class: 'xl-zoom-value', 'data-act': 'zoom-reset', title: t.zoomReset }, '100%')
        const zoomLabel = () => `${Math.round(prefs.zoom * 100)}%`

        const rows = h('div', { class: 'xl-rows' })
        const el = {
          top: h('div', { class: 'xl-top', 'data-xl-chrome': 'top' },
            h('div', { class: 'xl-titlebar' },
              h('div', { class: 'xl-appmark', 'aria-hidden': 'true' }, 'X'),
              h('div', { class: 'xl-doctitle' }, docTitle, h('span', { class: 'xl-docapp' }, ` - ${t.app}`)),
              h('button', { type: 'button', class: 'xl-titlesearch', 'data-act': 'find', title: t.findHint }, icon('search', 14), h('span', {}, t.search)),
              slot('util'), slot('corner')),
            h('div', { class: 'xl-tabs', role: 'tablist' }, tabButtons, ribbonToggle),
            h('div', { class: 'xl-ribbon', 'data-xl-ribbon': '' }, tabGroups,
              h('div', { class: 'xl-groups xl-groups-fixed' }, bookGroup,
                group(t.groups.mode, slot('mode')),
                group(t.groups.model, slot('models'), ' xl-group-model'))),
            h('div', { class: 'xl-formula' },
              h('div', { class: 'xl-namebox', title: t.nameBox }, nameText, icon('chevronDown', 12)),
              h('span', { class: 'xl-fx' }, 'fx'),
              h('div', { class: 'xl-slot xl-slot-composer', 'data-xl-slot': 'composer' },
                h('span', { class: 'xl-formula-empty' }, t.noEditor)),
              h('div', { class: 'xl-formula-tools' }, slot('add'), slot('mic'), slot('send')))),
          colhead: h('div', { class: 'xl-colhead', 'data-xl-chrome': 'colhead' }),
          rowhead: h('div', { class: 'xl-rowhead', 'data-xl-chrome': 'rowhead' }, rows),
          rows,
          selection: h('div', { class: 'xl-selection', 'data-xl-chrome': 'selection' }),
          bottom: h('div', { class: 'xl-bottom', 'data-xl-chrome': 'bottom' },
            h('div', { class: 'xl-sheettabs' },
              navButton('sheet-first', 'first', t.first), navButton('sheet-prev', 'prev', t.prev),
              navButton('sheet-next', 'next', t.next), navButton('sheet-last', 'last', t.last),
              navButton('new', 'plus', t.add, 'xl-nav-new'),
              sheetList,
              h('div', { class: 'xl-hscroll', 'aria-hidden': 'true' }, h('div', { class: 'xl-hthumb' }))),
            h('div', { class: 'xl-statusbar' },
              h('div', { class: 'xl-status' }, statusText),
              slot('stats', 'xl-slot-stats'),
              h('div', { class: 'xl-status-spacer' }),
              slot('views', 'xl-slot-views'),
              h('div', { class: 'xl-zoom', role: 'group', 'aria-label': t.zoomLabel },
                navButton('zoom-out', 'zoomOut', t.zoomOut),
                h('div', { class: 'xl-zoombar', 'aria-hidden': 'true' }, h('div', { class: 'xl-zoomthumb' })),
                navButton('zoom-in', 'zoomIn', t.zoomIn),
                zoomValue))),
        }
        slots.set('composer', el.top.querySelector('[data-xl-slot="composer"]'))

        const topLayer = ctx.layers?.top
        const bottomLayer = ctx.layers?.bottom
        const ownLayers = []
        const layerFor = (layer) => {
          if (layer) {
            layer.style.setProperty('z-index', CHROME_Z, 'important')
            layer.style.setProperty('overflow', 'visible', 'important')
            disposers.push(() => {
              layer.style.removeProperty('z-index')
              layer.style.removeProperty('overflow')
            })
            return layer
          }
          const node = h('div', { 'data-xl-host': '' })
          doc.body.append(node)
          ownLayers.push(node)
          return node
        }
        layerFor(topLayer).append(el.top)
        layerFor(bottomLayer).append(el.bottom)
        /* Headings and the selection frame overlap the app itself, and on the
           hero page the whole conversation root has to sit above the chrome
           (see ensureAboveChrome), so they get a layer of their own. */
        const headings = h('div', { 'data-xl-host': 'headings' })
        doc.body.append(headings)
        ownLayers.push(headings)
        headings.append(el.selection, el.colhead, el.rowhead)
        disposers.push(() => {
          for (const node of ownLayers) node.remove()
          for (const node of Object.values(el)) node.remove()
        })

        /* ---------- ribbon tabs ---------- */

        const fileGroups = () => [
          group(t.groups.file,
            bigButton({ glyph: 'plus', label: t.newSession, hint: t.newSessionHint, act: 'new' }),
            bigButton({ glyph: 'search', label: t.find, hint: t.findHint, act: 'find' }),
            bigButton({ glyph: 'panelLeft', label: t.sidebar, hint: t.sidebarHint, act: 'sidebar' })),
        ]
        const homeGroups = () => [
          group(t.groups.clipboard, bigButton({ glyph: 'paste', label: t.paste, hint: t.pasteHint, act: 'paste' })),
          group(t.groups.fontSize,
            smallButton({ glyph: 'zoomOut', label: 'A', hint: t.shrink, act: 'zoom-out' }),
            smallButton({ glyph: 'zoomIn', label: 'A', hint: t.grow, act: 'zoom-in' }),
            smallButton({ label: `${Math.round(prefs.zoom * 100)}%`, hint: t.zoomReset, act: 'zoom-reset' })),
          group(t.groups.layout, ...['narrow', 'standard', 'wide'].map((width) => smallButton({ label: t[width], act: 'layout', value: width, on: prefs.width === width }))),
          group(t.groups.cells, bigButton({ glyph: 'plus', label: t.newSession, hint: t.newSessionHint, act: 'new' })),
          group(t.groups.editing, bigButton({ glyph: 'search', label: t.find, hint: t.findHint, act: 'find' })),
        ]
        const viewGroups = () => [
          group(t.groups.show,
            smallButton({ glyph: 'grid', label: t.gridlines, act: 'toggle', value: 'gridlines', on: prefs.gridlines }),
            smallButton({ glyph: 'headings', label: t.headings, act: 'toggle', value: 'headings', on: prefs.headings }),
            smallButton({ glyph: 'formula', label: t.formulaBar, act: 'toggle', value: 'formulaBar', on: prefs.formulaBar }), ' xl-group-list'),
          group(t.groups.window,
            smallButton({ glyph: 'chevronUp', label: prefs.ribbonCollapsed ? t.expand : t.collapse, act: 'toggle', value: 'ribbonCollapsed', on: prefs.ribbonCollapsed }),
            smallButton({ glyph: 'panelLeft', label: t.sidebar, hint: t.sidebarHint, act: 'sidebar' }), ' xl-group-list'),
        ]
        const addinGroups = () => {
          const addins = [...rootEl.querySelectorAll('[data-dsh-imagegen-panel-list] button[class*="panelRow"]')]
          return [group(t.groups.addins, ...addins.map((row, index) => bigButton({
            glyphHtml: row.querySelector('svg')?.outerHTML ?? '',
            label: row.getAttribute('aria-label') || row.textContent.trim() || t.tabs.addins,
            act: 'addin',
            value: String(index),
          })))]
        }
        const GROUPS = { file: fileGroups, home: homeGroups, view: viewGroups, addins: addinGroups }

        function renderTab() {
          const percent = tabGroups.querySelector('[data-act="zoom-reset"]')
          if (percent) percent.replaceChildren(document.createTextNode(zoomLabel()))
          for (const button of tabButtons) button.setAttribute('aria-selected', String(button.dataset.xlTab === state.tab))
          tabGroups.replaceChildren(...(GROUPS[state.tab] ?? homeGroups)())
          ribbonToggle.title = prefs.ribbonCollapsed ? t.expand : t.collapse
          ribbonToggle.setAttribute('aria-label', ribbonToggle.title)
        }

        function applyPrefs() {
          body.dataset.xlGrid = prefs.gridlines ? 'on' : 'off'
          body.dataset.xlHeadings = prefs.headings ? 'on' : 'off'
          body.dataset.xlFormula = prefs.formulaBar ? 'on' : 'off'
          body.dataset.xlRibbon = prefs.ribbonCollapsed ? 'collapsed' : 'expanded'
          setVar('--xl-zoom', String(prefs.zoom))
          setVar('--xl-zoom-pos', `${((prefs.zoom - ZOOM_MIN) / (ZOOM_MAX - ZOOM_MIN)) * 100}%`)
          zoomValue.textContent = zoomLabel()
        }

        function setPref(key, value) {
          prefs = { ...prefs, [key]: value }
          savePrefs(prefs)
          applyPrefs()
          renderTab()
          schedule()
        }

        /* ---------- events ---------- */

        const onClick = (event) => {
          const target = event.target instanceof Element ? event.target.closest('[data-act]') : null
          if (!target || !(el.top.contains(target) || el.bottom.contains(target))) return
          const { act, value } = target.dataset
          switch (act) {
            case 'tab':
              state.tab = target.dataset.xlTab
              prefs = { ...prefs, tab: state.tab }
              savePrefs(prefs)
              renderTab()
              schedule()
              break
            case 'new': native.newSession(); break
            case 'find': native.find(); break
            case 'sidebar': native.sidebar(); break
            case 'paste': pasteIntoComposer(); break
            case 'layout': setPref('width', value); break
            case 'toggle': setPref(value, !prefs[value]); break
            case 'ribbon': setPref('ribbonCollapsed', !prefs.ribbonCollapsed); break
            case 'zoom-in': setPref('zoom', clamp(Math.round((prefs.zoom + ZOOM_STEP) * 10) / 10, ZOOM_MIN, ZOOM_MAX)); break
            case 'zoom-out': setPref('zoom', clamp(Math.round((prefs.zoom - ZOOM_STEP) * 10) / 10, ZOOM_MIN, ZOOM_MAX)); break
            case 'zoom-reset': setPref('zoom', 1); break
            case 'sheet-first': sheetList.scrollLeft = 0; break
            case 'sheet-last': sheetList.scrollLeft = sheetList.scrollWidth; break
            case 'sheet-prev': sheetList.scrollBy({ left: -180, behavior: 'smooth' }); break
            case 'sheet-next': sheetList.scrollBy({ left: 180, behavior: 'smooth' }); break
            case 'sheet': sheetRows.get(target.dataset.key)?.click(); break
            case 'addin': rootEl.querySelectorAll('[data-dsh-imagegen-panel-list] button[class*="panelRow"]')[Number(value)]?.click(); break
            default: break
          }
        }
        const onContext = (event) => {
          const tab = event.target instanceof Element ? event.target.closest('[data-act="sheet"]') : null
          const row = tab ? sheetRows.get(tab.dataset.key) : undefined
          if (!row) return
          event.preventDefault()
          row.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: event.clientX, clientY: event.clientY }))
        }

        async function pasteIntoComposer() {
          const editor = rootEl.querySelector('[data-composer-input]')
          if (!editor) return
          editor.focus()
          try {
            const text = await navigator.clipboard.readText()
            if (text) document.execCommand('insertText', false, text)
          } catch {
            /* clipboard permission denied: the focused editor still takes Ctrl+V */
          }
        }

        /* Clicking the sheet selects the cell (or the block of cells a message
           occupies) and feeds the name box, like Excel's own selection. */
        const INTERACTIVE = ['a', 'button', 'input', 'textarea', 'select', 'summary', '[contenteditable="true"]', '[role="button"]', '[role="tab"]',
          '[role="menuitem"]', '[role="link"]', '[role="checkbox"]', '[role="radio"]', '[role="textbox"]', '[role="switch"]', 'pre', 'table', 'svg'].join(',')
        const onSheetClick = (event) => {
          if (event.button !== 0 || !(event.target instanceof Element) || !state.geo) return
          const port = scrollEl()
          if (!port || !port.contains(event.target) || event.target.closest('[data-composer-seat]')) return
          const block = event.target.closest('[data-chat-flow-kind]')
          if (event.target.closest(INTERACTIVE) || (block && event.target.closest('[class*="actions"], [class*="toolbar"], [class*="collapse"]'))) return
          const selection = window.getSelection?.()
          if (selection && !selection.isCollapsed) return
          const geo = state.geo
          if (block) {
            const box = block.getBoundingClientRect()
            select({
              c0: Math.max(1, Math.round((box.left - geo.left) / COL_W) + 1),
              c1: Math.max(1, Math.round((box.right - geo.left) / COL_W)),
              r0: Math.max(1, Math.round((box.top - geo.top + geo.scrollTop) / ROW_H) + 1),
              r1: Math.max(1, Math.round((box.bottom - geo.top + geo.scrollTop) / ROW_H)),
            })
            return
          }
          const col = clamp(Math.floor((event.clientX - geo.left) / COL_W) + 1, 1, 16384)
          const row = Math.max(1, Math.floor((event.clientY - geo.top + geo.scrollTop) / ROW_H) + 1)
          select({ c0: col, c1: col, r0: row, r1: row })
        }

        function select(range) {
          state.sel = range
          syncSelection(true)
        }

        /* ---------- layout ---------- */

        function undock(node) {
          for (const prop of DOCK_PROPS) node.style.removeProperty(prop)
          node.removeAttribute('data-xl-dock')
          node.removeAttribute('data-xl-parked')
        }

        function ensureAboveChrome(node) {
          node.style.setProperty('z-index', DOCK_Z, 'important')
          let owner = null
          for (let cur = node.parentElement; cur && cur !== rootEl && cur !== doc.body; cur = cur.parentElement) {
            if (makesStackingContext(cur)) owner = cur
          }
          if (!owner) return
          const current = getComputedStyle(owner).zIndex
          if (current !== 'auto' && Number(current) >= Number(DOCK_Z)) return
          if (!raised.has(owner)) {
            raised.set(owner, { position: owner.style.getPropertyValue('position'), z: owner.style.getPropertyValue('z-index') })
          }
          if (getComputedStyle(owner).position === 'static') owner.style.setProperty('position', 'relative', 'important')
          owner.style.setProperty('z-index', DOCK_Z, 'important')
        }

        function resolveDocks() {
          for (const def of DOCKS) {
            const node = def.find()
            let dock = docks.get(def.id)
            if (dock && dock.node !== node) {
              undock(dock.node)
              if (def.id === 'composer') resizer.unobserve(dock.node)
              docks.delete(def.id)
              dock = undefined
            }
            if (node && !dock) {
              docks.set(def.id, { ...def, node, parked: false })
              node.setAttribute('data-xl-dock', def.id)
              ensureAboveChrome(node)
              if (def.id === 'composer') resizer.observe(node)
            }
          }
          bookGroup.hidden = !(docks.has('workspace') || docks.has('preset'))
        }

        /* An ancestor with a transform, a filter, will-change:transform or
           paint/layout containment becomes the containing block of its
           position:fixed descendants: left/top then refer to that ancestor's
           padding box instead of the viewport. The app sets will-change:
           transform on the composer seat, so every control docked out of the
           composer is placed relative to the seat. (container-type is left out
           on purpose: browsers do not treat query containers that way.) */
        function fixedContainingBlock(node) {
          for (let cur = node.parentElement; cur && cur !== doc.body && cur !== rootEl; cur = cur.parentElement) {
            const style = getComputedStyle(cur)
            if (style.transform !== 'none' || style.perspective !== 'none' || style.filter !== 'none' || style.backdropFilter !== 'none'
              || /(transform|perspective|filter)/.test(style.willChange) || /(layout|paint|strict|content)/.test(style.contain)) {
              return cur
            }
          }
          return null
        }

        function blockOrigin(dock) {
          if (dock.cb === undefined) dock.cb = fixedContainingBlock(dock.node)
          const block = dock.cb?.isConnected ? dock.cb : null
          if (!block) {
            dock.cb = null
            return null
          }
          const rect = block.getBoundingClientRect()
          const style = getComputedStyle(block)
          return { x: rect.left + parseFloat(style.borderLeftWidth), y: rect.top + parseFloat(style.borderTopWidth) }
        }

        function place(dock, box) {
          const size = dock.node.getBoundingClientRect()
          const left = box.left + (dock.fill ? 0 : Math.round((box.width - size.width) / 2))
          const top = box.top + (dock.fill ? 0 : Math.round((box.height - size.height) / 2))
          const origin = blockOrigin(dock)
          dock.node.style.setProperty('left', `${left - (origin?.x ?? 0)}px`, 'important')
          dock.node.style.setProperty('top', `${top - (origin?.y ?? 0)}px`, 'important')
          const placed = dock.node.getBoundingClientRect()
          /* The origin was stale (ancestor gained or lost containment):
             measure once more instead of leaving the control displaced. */
          if (Math.abs(placed.left - left) > 1 || Math.abs(placed.top - top) > 1) {
            dock.cb = undefined
            const retry = blockOrigin(dock)
            dock.node.style.setProperty('left', `${left - (retry?.x ?? 0)}px`, 'important')
            dock.node.style.setProperty('top', `${top - (retry?.y ?? 0)}px`, 'important')
          }
          return `${left},${top}`
        }

        function placeDocks() {
          const plan = []
          for (const [id, dock] of docks) {
            const slotEl = slots.get(id)
            if (!slotEl || !slotEl.isConnected || slotEl.getClientRects().length === 0) {
              /* No room in the chrome: let the control flow back where React
                 put it instead of hiding a function the user may need. */
              if (!dock.parked) {
                for (const prop of DOCK_PROPS) dock.node.style.removeProperty(prop)
                dock.parked = true
              }
              dock.node.setAttribute('data-xl-parked', '')
              continue
            }
            dock.parked = false
            dock.node.removeAttribute('data-xl-parked')
            const { node } = dock
            const style = node.style
            style.setProperty('position', 'fixed', 'important')
            style.setProperty('z-index', DOCK_Z, 'important')
            style.setProperty('margin', '0', 'important')
            style.setProperty('right', 'auto', 'important')
            style.setProperty('bottom', 'auto', 'important')
            style.setProperty('top', '0px', 'important')
            style.setProperty('left', '0px', 'important')
            /* fill: stretch over the slot. hug: keep the control on one line at
               its intrinsic width. Otherwise leave the native width alone. */
            if (dock.fill) style.setProperty('width', `${slotEl.getBoundingClientRect().width}px`, 'important')
            else if (dock.hug) style.setProperty('width', 'max-content', 'important')
            else style.removeProperty('width')
            if (!dock.fill) slotEl.style.width = `${Math.ceil(node.getBoundingClientRect().width)}px`
            plan.push([dock, slotEl])
          }
          const placed = []
          for (const [dock, slotEl] of plan) placed.push(place(dock, slotEl.getBoundingClientRect()))
          el.top.classList.toggle('no-composer', !docks.get('composer') || docks.get('composer').parked)
          /* Slot widths and the formula height reshape the chrome itself, so
             report whether this pass moved anything: the caller then runs one
             more pass and stops once the coordinates stop changing. */
          const signature = `${el.top.getBoundingClientRect().height}x${el.bottom.getBoundingClientRect().height}|${placed.join(';')}|${[...docks.values()].map((dock) => `${dock.id}${dock.parked ? 'p' : ''}`).join(',')}`
          const moved = signature !== state.dockSig
          state.dockSig = signature
          return moved
        }

        function syncShell() {
          const frame = rootEl.querySelector('[data-dsh-frame]')
          const center = rootEl.querySelector('[data-pane="conversation"]')
          const bottomRow = rootEl.querySelector('[data-shell-bottom]')
          if (!frame || !center) return false
          const topH = el.top.getBoundingClientRect().height
          const bottomH = el.bottom.getBoundingClientRect().height
          const lift = bottomRow ? bottomRow.getBoundingClientRect().height : 0
          const box = center.getBoundingClientRect()
          setVar('--xl-frame-top', `${Math.round(topH)}px`)
          setVar('--xl-frame-bottom', `${Math.round(bottomH + lift)}px`)
          setVar('--xl-sheet-left', `${Math.round(box.left)}px`)
          setVar('--xl-sheet-right', `${Math.round(html.clientWidth - box.right)}px`)
          setVar('--xl-lift', `${Math.round(lift)}px`)
          return true
        }

        function syncSheet() {
          const port = scrollEl()
          const portBox = port?.getBoundingClientRect()
          const frameTop = parseFloat(body.style.getPropertyValue('--xl-frame-top')) || 0
          const frameBottom = parseFloat(body.style.getPropertyValue('--xl-frame-bottom')) || 0
          const sheetLeft = parseFloat(body.style.getPropertyValue('--xl-sheet-left')) || 0
          const sheetRight = parseFloat(body.style.getPropertyValue('--xl-sheet-right')) || 0
          const offset = prefs.headings ? ROW_HEAD_W : 0
          const top = frameTop + (prefs.headings ? COL_HEAD_H : 0)
          state.geo = {
            left: portBox ? portBox.left : sheetLeft + offset,
            top: portBox ? portBox.top : top,
            scrollTop: port?.scrollTop ?? 0,
          }
          const cols = Math.max(1, Math.ceil((html.clientWidth - sheetLeft - sheetRight - offset) / COL_W) + 1)
          if (cols !== state.colCount) {
            state.colCount = cols
            el.colhead.replaceChildren(...Array.from({ length: cols }, (_, index) => h('span', { class: 'xl-col', 'data-col': index + 1 }, columnLabel(index))))
          }
          const rows = Math.max(1, Math.ceil((html.clientHeight - top - frameBottom) / ROW_H) + 2)
          if (rows !== state.rowCount) {
            state.rowCount = rows
            state.rowOffset = -1
            el.rows.replaceChildren(...Array.from({ length: rows }, (_, index) => h('span', { class: 'xl-row' })))
          }
          syncRowLabels()
        }

        function syncRowLabels() {
          const offset = Math.floor((state.geo?.scrollTop ?? 0) / ROW_H)
          if (offset === state.rowOffset) return
          state.rowOffset = offset
          const labels = el.rows.children
          for (let index = 0; index < labels.length; index += 1) labels[index].textContent = String(offset + index + 1)
        }

        function syncGrid() {
          const port = scrollEl()
          if (!port) return
          setVar('--xl-phase', `${-(((port.scrollTop % ROW_H) + ROW_H) % ROW_H)}px`)
        }

        /* Message blocks snap to whole columns so they read as merged cells. */
        function syncFlow() {
          const flow = rootEl.querySelector('[data-chat-flow]')
          if (!flow?.parentElement) return
          const parent = flow.parentElement
          const cols = LAYOUT_COLS[prefs.width] ?? LAYOUT_COLS.standard
          const key = `${parent.clientWidth}|${cols}|${prefs.zoom}`
          if (key === state.flowKey && state.flowEl === flow) return
          state.flowKey = key
          state.flowEl = flow
          for (const prop of ['width', 'max-width', 'margin-left', 'margin-right']) flow.style.removeProperty(prop)
          const parentStyle = getComputedStyle(parent)
          const origin = parent.getBoundingClientRect().left + parseFloat(parentStyle.paddingLeft)
          const available = parent.clientWidth - parseFloat(parentStyle.paddingLeft) - parseFloat(parentStyle.paddingRight)
          const fit = Math.min(cols, Math.floor(available / COL_W))
          if (fit < 4) return
          const natural = flow.getBoundingClientRect().left
          const target = state.geo ? state.geo.left + Math.round((natural - state.geo.left) / COL_W) * COL_W : natural
          flow.style.setProperty('width', `${(fit * COL_W) / prefs.zoom}px`, 'important')
          flow.style.setProperty('max-width', 'none', 'important')
          flow.style.setProperty('margin-left', `${Math.max(0, (target - origin) / prefs.zoom)}px`, 'important')
          flow.style.setProperty('margin-right', '0', 'important')
        }

        function syncComposerHeight() {
          const slotEl = slots.get('composer')
          const card = cardEl()
          if (!slotEl || !slotEl.getClientRects().length) {
            if (state.formulaH !== -1) {
              state.formulaH = -1
              body.style.removeProperty('--xl-composer-h')
              vars.delete('--xl-composer-h')
            }
            return false
          }
          const height = card ? Math.ceil(card.getBoundingClientRect().height) + 12 : 34
          if (height === state.formulaH) return false
          state.formulaH = height
          setVar('--xl-composer-h', `${height}px`)
          return true
        }

        function readSheets() {
          const selected = rootEl.querySelector('[role="tree"] [class*="sessionRow"][aria-selected="true"]')
          const section = selected?.closest('[class*="groupSection"]')
          if (!selected || !section) return null
          return [...section.querySelectorAll('[class*="sessionRow"]')].map((row) => ({
            key: row.dataset.rowKey || '',
            row,
            title: row.querySelector('[class*="title"]')?.textContent.trim() || t.workbook,
            selected: row === selected,
          }))
        }

        function syncSheets() {
          const sheets = readSheets()
          const signature = sheets ? sheets.map((sheet) => `${sheet.key}:${sheet.selected ? 1 : 0}:${sheet.title}`).join('|') : ''
          if (signature === state.sheetsSig) return
          state.sheetsSig = signature
          sheetRows.clear()
          if (!sheets) {
            sheetList.replaceChildren()
            return
          }
          sheetList.replaceChildren(...sheets.map((sheet) => {
            sheetRows.set(sheet.key, sheet.row)
            return h('button', {
              type: 'button', class: `xl-sheet${sheet.selected ? ' is-active' : ''}`, role: 'tab', 'data-act': 'sheet',
              'data-key': sheet.key, 'aria-selected': String(sheet.selected), title: sheet.title,
            }, h('span', { class: 'xl-sheet-name' }, sheet.title))
          }))
          sheetList.querySelector('.is-active')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
          syncHscroll()
        }

        /* The stub next to the sheet tabs mirrors the tab strip overflow. */
        function syncHscroll() {
          const thumb = el.bottom.querySelector('.xl-hthumb')
          const range = sheetList.scrollWidth - sheetList.clientWidth
          if (range <= 0) {
            thumb.style.width = '100%'
            thumb.style.left = '0%'
            return
          }
          const width = Math.max(12, (sheetList.clientWidth / sheetList.scrollWidth) * 100)
          thumb.style.width = `${width}%`
          thumb.style.left = `${(sheetList.scrollLeft / range) * (100 - width)}%`
        }

        function syncTitle() {
          const title = hero()
            ? t.workbook
            : headerEl()?.querySelector('nav [class*="crumbCurrent"]')?.textContent.trim() || t.workbook
          if (title === state.title) return
          state.title = title
          docTitle.textContent = title
          docTitle.title = title
        }

        function syncStatus() {
          const busy = Boolean(cardEl()?.querySelector('button[aria-label*="停止"], button[aria-label*="Stop"]'))
          if (busy === state.busy) return
          state.busy = busy
          statusText.textContent = busy ? t.busy : t.ready
        }

        function syncAddins() {
          if (state.tab !== 'addins') return
          const signature = [...rootEl.querySelectorAll('[data-dsh-imagegen-panel-list] button[class*="panelRow"]')].map((row) => row.getAttribute('aria-label')).join('|')
          if (signature === state.addinsSig) return
          state.addinsSig = signature
          renderTab()
        }

        function syncSelection(force = false) {
          const { sel, geo } = state
          if (!geo) return
          const name = sel.c0 === sel.c1 && sel.r0 === sel.r1
            ? `${columnLabel(sel.c0 - 1)}${sel.r0}`
            : `${columnLabel(sel.c0 - 1)}${sel.r0}:${columnLabel(sel.c1 - 1)}${sel.r1}`
          if (nameText.textContent !== name) nameText.textContent = name
          const style = el.selection.style
          style.left = `${geo.left + (sel.c0 - 1) * COL_W}px`
          style.top = `${geo.top + (sel.r0 - 1) * ROW_H - geo.scrollTop}px`
          style.width = `${(sel.c1 - sel.c0 + 1) * COL_W}px`
          style.height = `${(sel.r1 - sel.r0 + 1) * ROW_H}px`
          if (force) {
            const cols = el.colhead.children
            for (let index = 0; index < cols.length; index += 1) cols[index].classList.toggle('is-active', index + 1 >= sel.c0 && index + 1 <= sel.c1)
          }
          const rows = el.rows.children
          for (let index = 0; index < rows.length; index += 1) {
            const rowNumber = state.rowOffset + index + 1
            rows[index].classList.toggle('is-active', rowNumber >= sel.r0 && rowNumber <= sel.r1)
          }
        }

        /* Coalesce into one pass per frame, but never depend on rAF alone: a
           hidden document (background tab, minimized window) does not get
           animation frames, and the chrome must still dock on first paint. */
        let scheduled = false
        let frame = 0
        let timer = 0
        function schedule() {
          if (scheduled || disposed) return
          scheduled = true
          frame = requestAnimationFrame(run)
          timer = setTimeout(run, 120)
        }
        function run() {
          if (!scheduled) return
          cancelAnimationFrame(frame)
          clearTimeout(timer)
          layout()
        }
        function layout() {
          scheduled = false
          if (disposed || !rootEl.isConnected) return
          try {
            resolveDocks()
            if (!syncShell()) return
            syncSheet()
            syncGrid()
            syncFlow()
            let moved = placeDocks()
            if (syncComposerHeight() && syncShell()) {
              syncSheet()
              moved = placeDocks() || moved
            }
            syncSheets()
            syncTitle()
            syncStatus()
            syncAddins()
            syncSelection()
            if (moved) {
              state.settle = (state.settle ?? 0) + 1
              if (state.settle <= 6) schedule()
            } else {
              state.settle = 0
            }
          } catch (error) {
            console.error('[deepcel] layout failed', error)
          }
        }
        function schedule() {
          if (scheduled || disposed) return
          scheduled = true
          requestAnimationFrame(layout)
        }

        /* ---------- wire up ---------- */

        body.setAttribute('data-xl-workbook', '')
        applyPrefs()
        renderTab()
        el.top.addEventListener('click', onClick)
        el.bottom.addEventListener('click', onClick)
        sheetList.addEventListener('contextmenu', onContext)
        sheetList.addEventListener('scroll', syncHscroll, { passive: true })
        rootEl.addEventListener('click', onSheetClick)
        rootEl.addEventListener('scroll', (event) => {
          if (event.target === scrollEl()) schedule()
        }, { capture: true, passive: true })
        window.addEventListener('resize', schedule)
        const observer = new MutationObserver(schedule)
        observer.observe(rootEl, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['aria-selected', 'data-phase', 'data-row-key', 'hidden'] })
        for (const node of [el.top, el.bottom, ...rootEl.querySelectorAll('[data-dsh-frame], [data-pane="conversation"], [data-conversation-scroll], [data-shell-bottom]')]) resizer.observe(node)
        disposers.push(() => {
          observer.disconnect()
          resizer.disconnect()
          cancelAnimationFrame(frame)
          clearTimeout(timer)
          window.removeEventListener('resize', schedule)
          el.top.removeEventListener('click', onClick)
          el.bottom.removeEventListener('click', onClick)
          sheetList.removeEventListener('contextmenu', onContext)
          sheetList.removeEventListener('scroll', syncHscroll)
          rootEl.removeEventListener('click', onSheetClick)
          for (const dock of docks.values()) undock(dock.node)
          for (const [owner, saved] of raised) {
            if (saved.position) owner.style.setProperty('position', saved.position)
            else owner.style.removeProperty('position')
            if (saved.z) owner.style.setProperty('z-index', saved.z)
            else owner.style.removeProperty('z-index')
          }
          if (state.flowEl) for (const prop of ['width', 'max-width', 'margin-left', 'margin-right']) state.flowEl.style.removeProperty(prop)
          for (const slotEl of slots.values()) slotEl.style.removeProperty('width')
          for (const name of vars) body.style.removeProperty(name)
          for (const name of ['data-xl-workbook', 'data-xl-grid', 'data-xl-headings', 'data-xl-formula', 'data-xl-ribbon']) body.removeAttribute(name)
        })
        /* Diagnostics handle for the console: inspect state, force a layout
           pass, or tear the skin down (what the skin-center does on switch). */
        const cleanup = () => {
          for (const dispose of disposers.splice(0)) dispose()
        }
        window.__deepcelWorkbook = { state, docks, slots, layout, schedule, dispose: cleanup, version: 2 }
        disposers.push(() => {
          if (window.__deepcelWorkbook?.layout === layout) delete window.__deepcelWorkbook
        })
        schedule()
      }
    },
  }
}
