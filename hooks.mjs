/**
 * Deepcel Workbook 3.1 — Simplified Chinese Microsoft Excel skin hooks
 * for @linxin666/dsh-client-ui-skin-center.
 * Contract: x-org.linxin666.skin-center/v1alpha1 (SkinHooks).
 *
 * Architecture highlights:
 *  - Pixel-matched to local Simplified Chinese Excel 16.0.20625.20232
 *    (White & Dark themes): 34px title bar, 29px tab strip (#217346 File),
 *    94px 7-group Home ribbon + compact 2-row Mode/Engine, 26px razor-aligned
 *    Formula Bar ([NameBox ▾] [✕ | ↑ | fx] [native Lexical composer]),
 *    optional Formula-below Queue Info Bar, 72x19px full-width worksheet with
 *    ◢ corner & solid green fill handle, 27px 2-arrow Sheet Tabs + trailing ⊕,
 *    and 22px solid #217346 green Status Bar with live stats, dsh-usage
 *    mirror, and real draggable zoom/font-size slider.
 *  - Authentic Excel interactivity: real 0px-radius Excel dropdown menus
 *    (Name Box = live conversation Turn Navigator, Font & Size menus, 5-color
 *    Fill swatch palette, Styles/Insert/Clear/Find/Share menus), F2 /
 *    double-click cell to focus Formula Bar, Alt+Q search, real MD/CSV export.
 *  - Performance & safety compliance (skin-center performance-guidelines v1):
 *    120fps scroll fast-path (zero dock/DOM scan on wheel scroll), scoped
 *    MutationObserver skipping streaming text churn, 6-phase batched
 *    placeDocks(), single rAF + 120ms timer + visibilitychange scheduler,
 *    and 100% symmetric teardown with zero leaked listeners.
 */

const SVG_NS = 'http://www.w3.org/2000/svg'

/* Measured directly from local Chinese Excel 16.0.20625.20232 (1280x720, 96 DPI). */
const COL_W = 72
const ROW_H_MAP = { compact: 19, standard: 21, comfortable: 24 }
const ROW_HEAD_W = 36
const COL_HEAD_H = 22

const CHROME_Z = '6'
const DOCK_Z = '8'

const TABS = ['file', 'home', 'insert', 'layout', 'formula', 'data', 'review', 'view', 'addins']
const PREFS_KEY = 'deepcel.workbook.prefs.v3'
const LAYOUT_COLS = { narrow: 9, standard: 11, wide: 14 }
const FONT_FAMILIES = [
  { id: 'dengxian', label: '等线', css: "'DengXian', '等线', 'Microsoft YaHei UI', sans-serif" },
  { id: 'yahei', label: '微软雅黑', css: "'Microsoft YaHei UI', 'Microsoft YaHei', sans-serif" },
  { id: 'songti', label: '宋体', css: "'SimSun', '宋体', serif" },
  { id: 'mono', label: 'Consolas', css: "'Consolas', 'Cascadia Mono', monospace" },
  { id: 'segoe', label: 'Segoe UI', css: "'Segoe UI', 'Microsoft YaHei UI', sans-serif" },
]
const FONT_SIZES = [9, 10, 11, 12, 13, 14, 16, 18]
const ACCENT_SWATCHES = [
  { id: 'green', label: '经典绿', color: '#d3f0e0', border: '#217346' },
  { id: 'blue', label: '商务蓝', color: '#dcebf9', border: '#2b579a' },
  { id: 'amber', label: '暖米黄', color: '#fff2cc', border: '#bf9000' },
  { id: 'lavender', label: '淡薰衣', color: '#ebe4f7', border: '#7030a0' },
  { id: 'neutral', label: '极简灰', color: '#ededed', border: '#767676' },
]
const ZOOM_MIN = 0.7
const ZOOM_MAX = 1.6
const ZOOM_STEP = 0.1

const DEFAULT_PREFS = {
  tab: 'home',
  width: 'standard',
  zoom: 1,
  fontFamily: 'dengxian',
  fontSize: 11,
  density: 'compact',
  cellMode: 'cell',
  accentStyle: 'green',
  gridlines: true,
  headings: true,
  formulaBar: true,
  ribbonCollapsed: false,
  formulaExpanded: false,
  cleanMode: true,
  showCommentMark: true,
  alwaysActions: false,
  wrapText: true,
}

/* Custom hand-crafted multi-color inline SVGs (zero Microsoft assets). */
const ART = {
  sidebar: '<rect x="2" y="2.5" width="12" height="11" rx="1" stroke="var(--xl-ico-muted)" stroke-width="1.2"/><path d="M5.8 2.5v11" stroke="var(--xl-ico-muted)" stroke-width="1.2"/>',
  save: '<path d="M3 2.5h8l2.5 2.5v8.5h-11v-11z" stroke="var(--xl-ico-purple)" stroke-width="1.1" fill="var(--xl-ico-paper)"/><rect x="5" y="2.5" width="5" height="3.5" fill="var(--xl-bg)" stroke="var(--xl-ico-purple)" stroke-width=".9"/><rect x="4.5" y="8.8" width="7" height="4.7" fill="var(--xl-bg)" stroke="var(--xl-ico-purple)" stroke-width=".9"/>',
  undo: '<path d="M6.5 4.2 3 7.7l3.5 3.5M3.5 7.7H10a2.8 2.8 0 1 1 0 5.6H8" stroke="var(--xl-ico-faint)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
  redo: '<path d="M9.5 4.2 13 7.7l-3.5 3.5M12.5 7.7H6a2.8 2.8 0 1 0 0 5.6h2" stroke="var(--xl-ico-faint)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
  plusGreen: '<path d="M8 3.2v9.6M3.2 8h9.6" stroke="var(--xl-green-bright)" stroke-width="1.5" stroke-linecap="round"/>',
  qatMore: '<path d="M2.5 4h11M4.5 7.5 8 11l3.5-3.5" stroke="var(--xl-ico-muted)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
  bulb: '<path d="M8 2a4 4 0 0 0-2.1 7.4c.5.4.6.8.6 1.3h3c0-.5.2-.9.6-1.3A4 4 0 0 0 8 2zM6.5 12.2h3M7 13.8h2" stroke="var(--xl-ico-muted)" stroke-width="1.15" stroke-linecap="round"/>',
  share: '<path d="M9.5 3.2H13v3.5M13 3.2 7.5 8.7M11.5 9.2V13h-8V4.8h3.5" stroke="var(--xl-green-bright)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>',
  ribbonOpts: '<rect x="2" y="3" width="12" height="10" stroke="currentColor" stroke-width="1.1"/><path d="M2 6h12M8 8v3M6.5 9.5 8 8l1.5 1.5" stroke="currentColor" stroke-width="1.1"/>',
  pasteBig: '<rect x="3" y="4" width="16" height="20" rx="1.5" fill="#d9a15b" stroke="#99682e" stroke-width="1.1"/><rect x="7.5" y="2" width="7" height="4" rx="1" fill="#e8c28a" stroke="#99682e" stroke-width="1"/><rect x="11" y="10" width="14" height="17" fill="var(--xl-ico-paper)" stroke="var(--xl-ico-muted)" stroke-width="1.1"/><path d="M14 14h8M14 18h8M14 22h5" stroke="var(--xl-ico-faint)" stroke-width="1.1"/>',
  attachBig: '<rect x="4" y="4" width="18" height="21" fill="var(--xl-ico-paper)" stroke="var(--xl-ico-blue)" stroke-width="1.2"/><path d="M18 11.5 11.5 18a3.2 3.2 0 1 1-4.5-4.5l7-7a2.1 2.1 0 0 1 3 3l-6.5 6.5a1.1 1.1 0 1 1-1.6-1.6l5.5-5.5" stroke="var(--xl-ico-blue)" stroke-width="1.4" stroke-linecap="round"/>',
  tableBig: '<rect x="3" y="5" width="22" height="19" fill="var(--xl-ico-paper)" stroke="var(--xl-green-bright)" stroke-width="1.2"/><rect x="3" y="5" width="22" height="5" fill="var(--xl-green-tint)" stroke="var(--xl-green-bright)" stroke-width="1"/><path d="M3 14.5h22M3 19.5h22M10.5 10v14M17.5 10v14" stroke="var(--xl-ico-faint)" stroke-width="1"/>',
  codeBig: '<rect x="3" y="5" width="22" height="19" fill="var(--xl-ico-paper)" stroke="var(--xl-ico-purple)" stroke-width="1.2"/><path d="M10 11 6.5 14.5 10 18M18 11l3.5 3.5L18 18M15.2 10 12.8 19" stroke="var(--xl-ico-purple)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  exportBig: '<path d="M6 4h11l5 5v16H6V4z" fill="var(--xl-ico-paper)" stroke="var(--xl-green-bright)" stroke-width="1.2"/><path d="M17 4v5h5M14 20.5V12M10.5 15.5 14 12l3.5 3.5" stroke="var(--xl-green-bright)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  shieldBig: '<path d="M14 3.5 5 7v7.2c0 5.4 3.8 9.2 9 10.8 5.2-1.6 9-5.4 9-10.8V7l-9-3.5z" fill="var(--xl-green-tint)" stroke="var(--xl-green-bright)" stroke-width="1.3"/><path d="m10 14.5 2.8 2.8 5.5-5.8" stroke="var(--xl-green-bright)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
  themeBig: '<rect x="3" y="5" width="10" height="10" fill="#d3f0e0" stroke="#217346" stroke-width="1.1"/><rect x="15" y="5" width="10" height="10" fill="#dcebf9" stroke="#2b579a" stroke-width="1.1"/><rect x="3" y="16" width="10" height="9" fill="#fff2cc" stroke="#bf9000" stroke-width="1.1"/><rect x="15" y="16" width="10" height="9" fill="#ebe4f7" stroke="#7030a0" stroke-width="1.1"/>',
  fxBig: '<rect x="3" y="4" width="22" height="21" fill="var(--xl-ico-paper)" stroke="var(--xl-ico-blue)" stroke-width="1.2"/><text x="7" y="20" font-size="14" font-style="italic" font-weight="700" fill="var(--xl-ico-blue)" font-family="Georgia,serif">fx</text>',
  viewBig: '<rect x="3" y="5" width="22" height="19" fill="var(--xl-ico-paper)" stroke="var(--xl-ico-blue)" stroke-width="1.2"/><path d="M3 10.5h22M10 10.5v13.5M17.5 10.5v13.5M3 17h22" stroke="var(--xl-ico-faint)" stroke-width="1"/>',
  pluginBig: '<path d="M11 4.5a2.8 2.8 0 0 1 5.6 0v2h4.4a1.5 1.5 0 0 1 1.5 1.5v4.5h-1.8a2.6 2.6 0 0 0 0 5.2h1.8v4.8a1.5 1.5 0 0 1-1.5 1.5H7a1.5 1.5 0 0 1-1.5-1.5V8A1.5 1.5 0 0 1 7 6.5h4v-2z" fill="var(--xl-ico-blue-soft)" stroke="var(--xl-ico-blue)" stroke-width="1.25"/>',
  paste: '<rect x="2.5" y="2.5" width="8.5" height="10.5" rx="1" fill="#d9a15b" stroke="#99682e" stroke-width="1"/><rect x="6.5" y="5" width="7" height="8.5" fill="var(--xl-ico-paper)" stroke="var(--xl-ico-muted)" stroke-width="1"/><path d="M8.3 8h3.4M8.3 10.5h3.4" stroke="var(--xl-ico-faint)" stroke-width="1"/>',
  cut: '<circle cx="4.5" cy="11.8" r="2" stroke="var(--xl-ico-blue)" stroke-width="1.2"/><circle cx="11.5" cy="11.8" r="2" stroke="var(--xl-ico-blue)" stroke-width="1.2"/><path d="M5.8 10 11 3M10.2 10 5 3" stroke="var(--xl-ico-ink)" stroke-width="1.2" stroke-linecap="round"/>',
  copy: '<rect x="2.5" y="2" width="7.5" height="9.5" fill="var(--xl-ico-paper)" stroke="var(--xl-ico-faint)" stroke-width="1"/><rect x="6" y="4.5" width="7.5" height="9.5" fill="var(--xl-ico-paper)" stroke="var(--xl-ico-blue)" stroke-width="1"/><path d="M8 7.5h3.5M8 10h3.5" stroke="var(--xl-ico-blue)" stroke-width="1"/>',
  brush: '<rect x="3" y="2.5" width="10" height="4.5" fill="#f3c64f" stroke="#a67c00" stroke-width="1"/><path d="M8 7v3.3c0 1.5-.9 2.4-.9 3.4h1.8c0-1-.9-1.9-.9-3.4" stroke="#a67c00" stroke-width="1.2"/>',
  border: '<rect x="2.5" y="2.5" width="11" height="11" stroke="var(--xl-ico-faint)" stroke-dasharray="2 1" stroke-width="1"/><path d="M2.5 13.5h11" stroke="var(--xl-ico-ink)" stroke-width="1.7"/>',
  fill: '<path d="M4.2 8.2 8 4.4l3.8 3.8L8 12 4.2 8.2z" fill="var(--xl-ico-paper)" stroke="var(--xl-ico-muted)" stroke-width="1"/><rect x="2" y="12.5" width="12" height="2.6" fill="#fff200"/>',
  fontColor: '<text x="4.2" y="10.8" font-size="11" font-weight="600" fill="currentColor" font-family="Segoe UI,sans-serif">A</text><rect x="2" y="12.5" width="12" height="2.6" fill="#c00000"/>',
  alignTop: '<path d="M2.5 3.5h11M4.5 6.5h7M2.5 9.5h11" stroke="currentColor" stroke-width="1.2"/>',
  alignMid: '<path d="M2.5 5.5h11M4.5 8h7M2.5 10.5h11" stroke="currentColor" stroke-width="1.2"/>',
  alignBot: '<path d="M2.5 7.5h11M4.5 10h7M2.5 12.5h11" stroke="currentColor" stroke-width="1.2"/>',
  alignLeft: '<path d="M2.5 3.8h11M2.5 6.8h7M2.5 9.8h10M2.5 12.8h6" stroke="currentColor" stroke-width="1.2"/>',
  alignCenter: '<path d="M2.5 3.8h11M4.5 6.8h7M3 9.8h10M5 12.8h6" stroke="currentColor" stroke-width="1.2"/>',
  alignRight: '<path d="M2.5 3.8h11M6.5 6.8h7M3.5 9.8h10M7.5 12.8h6" stroke="currentColor" stroke-width="1.2"/>',
  wrap: '<path d="M2.5 4h11M2.5 8h8a2 2 0 0 1 0 4H7.5M9.5 10l-2 2 2 2" stroke="var(--xl-ico-blue)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
  merge: '<rect x="2" y="3" width="12" height="10" stroke="var(--xl-ico-faint)" stroke-width="1"/><path d="M4.5 8h7M6 6.5 4.5 8 6 9.5M10 6.5 11.5 8 10 9.5" stroke="var(--xl-green-bright)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
  condFmt: '<rect x="2" y="2" width="12" height="12" fill="var(--xl-ico-paper)" stroke="var(--xl-ico-muted)" stroke-width="1"/><rect x="3" y="3" width="5" height="2.8" fill="#e74856"/><rect x="3" y="6.8" width="8" height="2.8" fill="var(--xl-ico-blue)"/><rect x="3" y="10.5" width="4.5" height="2.3" fill="var(--xl-green-bright)"/>',
  tblFmt: '<rect x="2" y="2" width="12" height="12" fill="var(--xl-ico-paper)" stroke="var(--xl-ico-muted)" stroke-width="1"/><rect x="2" y="2" width="12" height="3.8" fill="var(--xl-ico-blue)"/><path d="M2 9.5h12M7.5 5.8v8.2" stroke="var(--xl-ico-faint)" stroke-width="1"/>',
  cellStyle: '<rect x="2" y="3" width="6" height="5" fill="#d3f0e0" stroke="#217346" stroke-width=".9"/><rect x="8" y="3" width="6" height="5" fill="#fde7e9" stroke="#c00000" stroke-width=".9"/><rect x="2" y="8" width="12" height="5" fill="#e6f0fa" stroke="#2b579a" stroke-width=".9"/>',
  insertCell: '<rect x="2" y="3.5" width="9.5" height="9.5" fill="var(--xl-ico-paper)" stroke="var(--xl-ico-muted)" stroke-width="1"/><path d="M2 7.2h9.5M6.8 3.5v9.5" stroke="var(--xl-ico-faint)" stroke-width=".9"/><path d="M12.2 2v4.6M9.9 4.3h4.6" stroke="var(--xl-green-bright)" stroke-width="1.6" stroke-linecap="round"/>',
  deleteCell: '<rect x="2" y="3.5" width="9.5" height="9.5" fill="var(--xl-ico-paper)" stroke="var(--xl-ico-muted)" stroke-width="1"/><path d="M2 7.2h9.5M6.8 3.5v9.5" stroke="var(--xl-ico-faint)" stroke-width=".9"/><path d="M10 2.5 14 6.5M14 2.5l-4 4" stroke="#d13438" stroke-width="1.5" stroke-linecap="round"/>',
  formatCell: '<rect x="2.5" y="2.5" width="11" height="11" fill="var(--xl-ico-paper)" stroke="var(--xl-ico-blue)" stroke-width="1"/><path d="M2.5 6.5h11M7.5 2.5v11" stroke="var(--xl-ico-faint)" stroke-width=".9"/>',
  fillDown: '<rect x="2.5" y="2.5" width="11" height="11" fill="var(--xl-ico-paper)" stroke="var(--xl-ico-muted)" stroke-width="1"/><path d="M8 4.8v6.2M5.6 8.6 8 11l2.4-2.4" stroke="var(--xl-ico-blue)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
  eraser: '<path d="M3 10.5 9 4.5l4 4-4.5 4.5H5L3 10.5z" fill="#f3a6c0" stroke="#b03a6b" stroke-width="1"/><path d="M6.5 7 10.5 11" stroke="#b03a6b" stroke-width="1"/>',
  filter: '<path d="M2.5 3.5h11l-4 4.8v4.2l-3-1.5V8.3l-4-4.8z" stroke="var(--xl-ico-blue)" fill="var(--xl-ico-blue-soft)" stroke-width="1.1" stroke-linejoin="round"/>',
  search: '<circle cx="7" cy="7" r="4.2" stroke="var(--xl-ico-blue)" stroke-width="1.4"/><path d="m10.2 10.2 3.3 3.3" stroke="var(--xl-ico-blue)" stroke-width="1.5" stroke-linecap="round"/>',
  launcher: '<path d="M1.5 1.5h6.5v6.5" stroke="currentColor" stroke-width=".9"/><path d="M3.5 3.5 7.5 7.5M7.5 7.5H5M7.5 7.5V5" stroke="currentColor" stroke-width="1"/>',
  addCircle: '<circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.15"/><path d="M8 5v6M5 8h6" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>',
  viewNormal: '<rect x="1.5" y="1.5" width="11" height="11" stroke="currentColor" stroke-width="1.1"/><path d="M1.5 5.2h11M1.5 8.8h11M5.2 1.5v11M8.8 1.5v11" stroke="currentColor" stroke-width=".9"/>',
  viewPage: '<rect x="1.5" y="1.5" width="11" height="11" stroke="currentColor" stroke-width="1.1"/><path d="M1.5 4.5h11M5 4.5v8" stroke="currentColor" stroke-width="1"/>',
  viewBreak: '<rect x="1.5" y="1.5" width="11" height="11" stroke="currentColor" stroke-width="1.1"/><path d="M1.5 7h11M7 1.5v11" stroke="currentColor" stroke-dasharray="2 1" stroke-width="1"/>',
  attach: '<path d="M11.5 7.2 6.8 12a2.6 2.6 0 1 1-3.7-3.7l5.7-5.7a1.8 1.8 0 0 1 2.5 2.5L5.8 10.6a1 1 0 1 1-1.4-1.4l4.8-4.8" stroke="var(--xl-ico-blue)" stroke-width="1.2" stroke-linecap="round"/>',
  code: '<path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5M9 3.5 7 12.5" stroke="var(--xl-ico-purple)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>',
  table: '<rect x="2" y="2.5" width="12" height="11" fill="var(--xl-ico-paper)" stroke="var(--xl-green-bright)" stroke-width="1.1"/><path d="M2 6h12M2 9.5h12M6 6v7.5M10 6v7.5" stroke="var(--xl-ico-faint)" stroke-width=".9"/>',
  exportDoc: '<path d="M3.5 2h6l3 3v9h-9V2z" fill="var(--xl-ico-paper)" stroke="var(--xl-green-bright)" stroke-width="1.1"/><path d="M9.5 2v3h3M8 11.5V7M6 9l2-2 2 2" stroke="var(--xl-green-bright)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
  rightPane: '<rect x="2" y="2.5" width="12" height="11" rx="1" stroke="var(--xl-ico-blue)" stroke-width="1.2"/><path d="M10.2 2.5v11" stroke="var(--xl-ico-blue)" stroke-width="1.2"/>',
  zoom100: '<circle cx="7" cy="7" r="4.5" stroke="var(--xl-ico-blue)" stroke-width="1.2"/><path d="m10.4 10.4 3.2 3.2M5.5 7h3M7 5.5v3" stroke="var(--xl-ico-blue)" stroke-width="1.2" stroke-linecap="round"/>',
  usage: '<path d="M2.5 12.5h11M4 12.5V8M8 12.5V4.5M12 12.5V6.5" stroke="var(--xl-green-bright)" stroke-width="1.8" stroke-linecap="round"/>',
  plugin: '<path d="M6.5 2.5a1.5 1.5 0 0 1 3 0v1h2.5a1 1 0 0 1 1 1v2.5h-1a1.5 1.5 0 0 0 0 3h1V12.5a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1H6.5v-1z" fill="var(--xl-ico-blue-soft)" stroke="var(--xl-ico-blue)" stroke-width="1.1"/>',
}

const TEXT = {
  zh: {
    workbook: '工作簿1',
    app: 'Excel',
    tellMe: '操作说明搜索',
    share: '共享',
    tabs: {
      file: '文件',
      home: '开始',
      insert: '插入',
      layout: '页面布局',
      formula: '公式',
      data: '数据',
      review: '审阅',
      view: '视图',
      addins: '加载项',
    },
    groups: {
      clipboard: '剪贴板',
      font: '字体',
      align: '对齐方式',
      number: '数字',
      styles: '样式',
      cells: '单元格',
      editing: '编辑',
      mode: '模式',
      model: '计算引擎',
      book: '工作簿',
      insertInput: '附件与引用',
      insertTpl: '表格与代码',
      insertSheet: '工作表',
      layoutTheme: '主题',
      layoutPage: '页面设置',
      layoutOpts: '工作表选项',
      formulaLib: '函数库',
      formulaPrompt: '常用分析模板',
      formulaAudit: '公式审核',
      dataQuery: '获取与查询数据',
      dataExport: '导出与共享',
      reviewProof: '单元格与批注',
      reviewProtect: '保护与纯净模式',
      viewMode: '工作簿视图',
      viewShow: '显示',
      viewZoom: '显示比例',
      viewWindow: '窗口',
      addinsPanels: '已加载插件',
      addinsFloat: '浮标与底栏工具',
    },
    paste: '粘贴',
    wrapText: '自动换行',
    mergeCenter: '合并后居中',
    general: '常规',
    condFmt: '条件格式',
    tblFmt: '套用表格格式',
    cellStyle: '单元格样式',
    insert: '插入',
    del: '删除',
    format: '格式',
    narrow: '窄版心',
    standard: '标准版心',
    wide: '宽版心',
    gridlines: '网格线',
    headings: '标题',
    formulaBar: '编辑栏',
    cleanMode: '纯净工作表',
    commentMark: '批注红角',
    alwaysActions: '常显操作栏',
    collapse: '折叠功能区',
    expand: '展开功能区',
    ready: '就绪',
    busy: '正在计算…',
    nameBox: '名称框（点击展开全会话轮次导航）',
    noEditor: '当前视图等待确认或只读模式',
    prev: '向左滚动工作表标签',
    next: '向右滚动工作表标签',
    addSheet: '新工作表（新建会话）',
    sheets: '工作表标签',
    zoomLabel: '显示比例（可拖动调节字号）',
    zoomReset: '单击恢复 100%',
    navPane: '导航窗格',
    rightPane: '侧边窗格',
    exportMd: '导出 Markdown',
    exportCsv: '导出表格 CSV',
    usageBtn: '用量与余额',
    backstageTitle: '工作簿信息',
    backstageNew: '新建工作簿',
    backstageOpen: '打开工作区导航',
    backstageCopy: '复制全文 (Markdown)',
    backstageExport: '导出为 Markdown',
    backstageCsv: '导出为 CSV 表格',
    backstageUsage: '账户用量与余额',
    backstageDesktopMenu: '桌面应用菜单（关于 / 退出）',
    backstageSettings: '选项（原生设置）',
    backstageReset: '恢复默认排版设置',
    backstageClose: '返回工作表',
  },
  en: {
    workbook: 'Book1',
    app: 'Excel',
    tellMe: 'Tell me what you want to do',
    share: 'Share',
    tabs: {
      file: 'File',
      home: 'Home',
      insert: 'Insert',
      layout: 'Page Layout',
      formula: 'Formulas',
      data: 'Data',
      review: 'Review',
      view: 'View',
      addins: 'Add-ins',
    },
    groups: {
      clipboard: 'Clipboard',
      font: 'Font',
      align: 'Alignment',
      number: 'Number',
      styles: 'Styles',
      cells: 'Cells',
      editing: 'Editing',
      mode: 'Mode',
      model: 'Engine',
      book: 'Workbook',
      insertInput: 'Attach & Ref',
      insertTpl: 'Tables & Code',
      insertSheet: 'Sheets',
      layoutTheme: 'Themes',
      layoutPage: 'Page Setup',
      layoutOpts: 'Sheet Options',
      formulaLib: 'Function Library',
      formulaPrompt: 'Quick Prompts',
      formulaAudit: 'Formula Bar',
      dataQuery: 'Get & Query',
      dataExport: 'Export',
      reviewProof: 'Cells & Notes',
      reviewProtect: 'Clean Sheet',
      viewMode: 'Workbook Views',
      viewShow: 'Show',
      viewZoom: 'Zoom',
      viewWindow: 'Window',
      addinsPanels: 'Add-ins',
      addinsFloat: 'Overlays & Tools',
    },
    paste: 'Paste',
    wrapText: 'Wrap Text',
    mergeCenter: 'Merge & Center',
    general: 'General',
    condFmt: 'Conditional Formatting',
    tblFmt: 'Format as Table',
    cellStyle: 'Cell Styles',
    insert: 'Insert',
    del: 'Delete',
    format: 'Format',
    narrow: 'Narrow',
    standard: 'Standard',
    wide: 'Wide',
    gridlines: 'Gridlines',
    headings: 'Headings',
    formulaBar: 'Formula Bar',
    cleanMode: 'Clean Sheet',
    commentMark: 'Comment Mark',
    alwaysActions: 'Pin Actions',
    collapse: 'Collapse the Ribbon',
    expand: 'Expand the Ribbon',
    ready: 'Ready',
    busy: 'Calculating…',
    nameBox: 'Name Box (Turn Navigator)',
    noEditor: 'Waiting for confirmation or read-only view',
    prev: 'Previous sheet tab',
    next: 'Next sheet tab',
    addSheet: 'New sheet (New session)',
    sheets: 'Sheet tabs',
    zoomLabel: 'Zoom & font scale',
    zoomReset: 'Click to reset to 100%',
    navPane: 'Navigation Pane',
    rightPane: 'Task Pane',
    exportMd: 'Export Markdown',
    exportCsv: 'Export CSV',
    usageBtn: 'Usage & Balance',
    backstageTitle: 'Workbook',
    backstageNew: 'New Workbook',
    backstageOpen: 'Open Navigation Pane',
    backstageCopy: 'Copy Full Markdown',
    backstageExport: 'Export Markdown',
    backstageCsv: 'Export CSV',
    backstageUsage: 'Usage & Balance',
    backstageDesktopMenu: 'Desktop App Menu',
    backstageSettings: 'Options (Settings)',
    backstageReset: 'Reset Layout Prefs',
    backstageClose: 'Back to Sheet',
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

function art(name, width = 16, height = width, viewBox = width > 20 ? '0 0 28 30' : '0 0 16 16') {
  const svg = document.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('viewBox', viewBox)
  svg.setAttribute('width', String(width))
  svg.setAttribute('height', String(height))
  svg.setAttribute('fill', 'none')
  svg.setAttribute('aria-hidden', 'true')
  svg.innerHTML = ART[name] ?? ''
  return svg
}

function columnLabel(index) {
  let label = ''
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    label = String.fromCharCode(65 + ((n - 1) % 26)) + label
  }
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
    /* ignore unavailable storage */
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
      const originalDocTitle = doc.title

      ctx.onCleanup(() => {
        disposed = true
        for (const dispose of disposers.splice(0).reverse()) {
          try { dispose() } catch { /* best-effort cleanup */ }
        }
      })

      const boot = () => {
        const rootEl = doc.getElementById('root')
        if (!rootEl?.firstElementChild) return false
        mount(rootEl)
        return true
      }
      if (!boot()) {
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
          tab: TABS.includes(prefs.tab) && prefs.tab !== 'file' ? prefs.tab : 'home',
          drawerOpen: false,
          backstageOpen: false,
          menuKind: null,
          sel: { c0: 1, c1: 1, r0: 1, r1: 1, chars: 0, text: '' },
          geo: null,
          rowOffset: -1,
          colCount: 0,
          rowCount: 0,
          colW: COL_W,
          rowH: ROW_H_MAP[prefs.density] ?? 19,
          rowHeadW: ROW_HEAD_W,
          sheetsSig: null,
          addinsSig: null,
          usageSig: null,
          title: null,
          busy: null,
          formulaH: -1,
          queueH: 0,
          flowKey: '',
          flowEl: null,
          dockSig: null,
          settle: 0,
        }
        const docks = new Map()
        const raised = new Map()
        const slots = new Map()
        const sheetRows = new Map()
        const addinNodes = []
        const footerToolNodes = []
        const vars = new Set()
        const savedVars = new Map()
        const resizer = new ResizeObserver(schedule)

        /* ---------- DOM lookups ---------- */

        const scrollEl = () => rootEl.querySelector('[data-conversation-scroll]')
        const convEl = () => scrollEl()?.closest('[data-phase]') ?? null
        const hero = () => convEl()?.dataset.phase === 'hero'
        const cardEl = () => rootEl.querySelector('[data-composer-card]')
        const headerEl = () => convEl()?.querySelector('header') ?? null

        const setVar = (name, value) => {
          if (!name.startsWith('--xl-') && !savedVars.has(name)) {
            savedVars.set(name, body.style.getPropertyValue(name))
          }
          if (body.style.getPropertyValue(name) !== value) body.style.setProperty(name, value)
          vars.add(name)
        }

        function findHeroTrigger(id) {
          const row = rootEl.querySelector('[data-phase="hero"] [class*="heroWorkspaceRow"]')
          if (!row) return null
          const buttons = [...row.querySelectorAll('button[aria-haspopup="menu"]')]
          const workspace = buttons.find((btn) => btn.parentElement === row)
          return id === 'workspace' ? workspace ?? null : buttons.find((btn) => btn !== workspace) ?? null
        }

        function findQueueDock() {
          const q = rootEl.querySelector('[data-queue-dock]')
          if (!q) return null
          const text = q.textContent?.trim()
          return text || q.children.length > 0 ? q : null
        }

        function findAccountTrigger() {
          const slotNode = rootEl.querySelector('[data-slot="sidebar.settings"]')
          if (!slotNode) return null
          return slotNode.querySelector('button[aria-haspopup="menu"]') ?? slotNode.querySelector('button') ?? slotNode
        }

        const DOCKS = [
          { id: 'composer', fill: true, find: () => cardEl() },
          { id: 'send', fill: true, find: () => cardEl()?.querySelector('button[class*="primary"]') ?? null },
          { id: 'add', find: () => cardEl()?.querySelector('[class*="tools"] > button') ?? null },
          {
            id: 'mic',
            find: () => cardEl()?.querySelector('[class*="activity"]')
              ?? cardEl()?.querySelector('button[aria-label*="语音"], button[aria-label*="voice" i]')?.parentElement ?? null,
          },
          { id: 'queue', fill: true, find: () => findQueueDock() },
          { id: 'mode', hug: true, find: () => cardEl()?.querySelector('[class*="modes"] button') ?? null },
          { id: 'models', maxWidth: 236, find: () => cardEl()?.querySelector('[class*="standardControls"]') ?? null },
          { id: 'account', hug: true, find: () => findAccountTrigger() },
          { id: 'util', hug: true, find: () => headerEl()?.querySelector('[class*="headerUtilities"]') ?? null },
          { id: 'corner', hug: true, find: () => headerEl()?.querySelector('[class*="headerCorner"]') ?? null },
          { id: 'views', hug: true, find: () => headerEl()?.querySelector('[class*="viewTabs"]') ?? null },
          { id: 'stats', hug: true, find: () => cardEl()?.parentElement?.querySelector('[data-composer-dock]') ?? null },
          { id: 'workspace', hug: true, find: () => findHeroTrigger('workspace') },
          { id: 'preset', hug: true, find: () => findHeroTrigger('preset') },
        ]
        const DOCK_PROPS = ['position', 'z-index', 'margin', 'top', 'left', 'right', 'bottom', 'width', 'min-width', 'max-width', 'height']

        const native = {
          newSession: () => rootEl.querySelector('[data-dsh-part="new-session"], button[class*="newSession"], button[aria-label="新建会话"], button[aria-label="New session"]')?.click(),
          find: () => rootEl.querySelector('button[aria-label="搜索会话"], button[aria-label="Search sessions"]')?.click(),
          rightPane: () => rootEl.querySelector('[data-sidebar-right-toggle], [data-sidebar-right-expand], [data-sidebar-right-collapse]')?.click(),
          usage: () => {
            const card = rootEl.querySelector('[data-dsh-usage-foot-card]')
            ;(card?.querySelector('[data-dsh-part="foot-card-main"]') ?? card?.querySelector('button'))?.click()
          },
          account: () => findAccountTrigger()?.click(),
          desktopMenu: () => doc.querySelector('[data-windows-menu]')?.shadowRoot?.querySelector('button')?.click(),
          stop: () => cardEl()?.querySelector('button[aria-label*="停止"], button[aria-label*="Stop"]')?.click(),
        }

        function cloneSafeSvg(svgEl, idx) {
          if (!svgEl) return ''
          let raw = svgEl.outerHTML
          const ids = [...raw.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])
          for (const id of ids) {
            const safe = `xl-svg-${idx}-${id}`
            raw = raw.replaceAll(`id="${id}"`, `id="${safe}"`).replaceAll(`url(#${id})`, `url(#${safe})`)
          }
          return raw
        }

        function queryAddinButtons() {
          const found = []
          const seen = new Set()
          const candidates = rootEl.querySelectorAll([
            '[data-dsh-part="sidebar-entry"]',
            '[data-slot="sidebar.panellist"] button',
            '[data-dsh-imagegen-panel-list] button[class*="panelRow"]',
            '[data-pane="sidebar"] button[class*="panelRow"]',
          ].join(','))
          for (const node of candidates) {
            const btn = node.matches('button') ? node : node.querySelector('button') ?? node
            if (!btn || seen.has(btn)) continue
            if (btn.closest('[data-slot="sidebar.workspaces"], [data-slot="sidebar.settings"], [data-dsh-usage-foot-card]')) continue
            seen.add(btn)
            const label = (btn.getAttribute('aria-label') || btn.textContent || '').trim()
            if (!label) continue
            found.push({ node: btn, label, svg: cloneSafeSvg(btn.querySelector('svg'), found.length) })
          }
          return found
        }

        function queryFooterActionButtons() {
          const found = []
          const seen = new Set()
          for (const btn of rootEl.querySelectorAll('[data-slot="sidebar.footer.action"] button')) {
            if (seen.has(btn)) continue
            seen.add(btn)
            const label = (btn.getAttribute('aria-label') || btn.getAttribute('title') || btn.textContent || '工具').trim()
            found.push({ node: btn, label })
          }
          return found
        }

        /* ---------- build authentic Chinese Excel chrome ---------- */

        const slot = (id, cls = '') => {
          const node = h('div', { class: `xl-slot ${cls}`, 'data-xl-slot': id })
          slots.set(id, node)
          return node
        }
        const launcher = () => h('span', { class: 'xl-launcher', 'aria-hidden': 'true' }, art('launcher', 9, 9, '0 0 9 9'))
        const group = (caption, bodyNodes, opts = {}) => h(
          'div',
          { class: `xl-group${opts.cls ? ` ${opts.cls}` : ''}`, 'data-xl-group': opts.id },
          h('div', { class: 'xl-group-body' }, ...(Array.isArray(bodyNodes) ? bodyNodes : [bodyNodes])),
          h('div', { class: 'xl-caption' }, caption, opts.launcher ? launcher() : null),
        )
        const rBig = ({ icon, label, hint, act, value, down, svgHtml, on }) => h(
          'button',
          {
            type: 'button',
            class: `xl-big${on ? ' is-on' : ''}`,
            title: hint ?? label,
            'aria-label': hint ?? label,
            'aria-pressed': on === undefined ? undefined : String(on),
            'data-act': act,
            'data-value': value,
          },
          svgHtml ? h('span', { class: 'xl-big-ico', html: svgHtml }) : art(icon, 26, 28, '0 0 28 30'),
          h('span', { class: 'xl-big-lbl' }, label, down ? h('span', { class: 'xl-caret' }, '▾') : null),
        )
        const rIcon = ({ icon, text, html, hint, act, value, on, down, cls = '' }) => h(
          'button',
          {
            type: 'button',
            class: `xl-ico-btn${on ? ' is-on' : ''}${cls ? ` ${cls}` : ''}`,
            title: hint ?? text ?? '',
            'aria-label': hint ?? text ?? '',
            'aria-pressed': on === undefined ? undefined : String(on),
            'data-act': act,
            'data-value': value,
          },
          icon ? art(icon, 15) : null,
          html ? h('span', { class: 'xl-inline-html', html }) : null,
          text ? h('span', { class: 'xl-ico-txt' }, text) : null,
          down ? h('span', { class: 'xl-caret' }, '▾') : null,
        )
        const rRow = ({ icon, label, hint, act, value, on, down }) => h(
          'button',
          {
            type: 'button',
            class: `xl-row-btn${on ? ' is-on' : ''}`,
            title: hint ?? label,
            'aria-label': hint ?? label,
            'aria-pressed': on === undefined ? undefined : String(on),
            'data-act': act,
            'data-value': value,
          },
          icon ? art(icon, 14) : null,
          h('span', {}, label),
          down ? h('span', { class: 'xl-caret' }, '▾') : null,
        )
        const rCheck = ({ label, value, on, hint }) => h(
          'button',
          {
            type: 'button',
            class: `xl-check-btn${on ? ' is-on' : ''}`,
            role: 'checkbox',
            'aria-checked': String(Boolean(on)),
            title: hint ?? label,
            'data-act': 'toggle',
            'data-value': value,
          },
          h('span', { class: 'xl-checkbox', 'aria-hidden': 'true' }, on ? '✓' : ''),
          h('span', {}, label),
        )
        const rCombo = ({ cls = '', label, act, value, hint }) => h(
          'button',
          { type: 'button', class: `xl-combo ${cls}`, title: hint ?? label, 'data-act': act, 'data-value': value },
          h('span', { class: 'xl-combo-val' }, label),
          h('span', { class: 'xl-caret' }, '▾'),
        )

        const docTitle = h('span', { class: 'xl-docname', 'data-xl-doctitle': '' }, t.workbook)
        const tabButtons = TABS.map((id) => h('button', {
          type: 'button',
          class: `xl-tab${id === 'file' ? ' is-file' : ''}`,
          role: 'tab',
          'data-xl-tab': id,
          'data-act': id === 'file' ? 'backstage' : 'tab',
        }, t.tabs[id]))
        const tabGroups = h('div', { class: 'xl-groups', 'data-xl-tabgroups': '' })
        const ribbonToggle = h('button', {
          type: 'button',
          class: 'xl-ribbon-collapse',
          'data-act': 'ribbon',
          title: t.collapse,
          'aria-label': t.collapse,
        }, '^')
        const bookGroup = group(t.groups.book, h('div', { class: 'xl-rcol xl-rcol-2' }, slot('workspace', 'xl-slot-compact'), slot('preset', 'xl-slot-compact')), { id: 'book', cls: 'xl-group-book' })
        const modeGroup = group(t.groups.mode, slot('mode', 'xl-slot-mode'), { id: 'mode' })
        const modelGroup = group(t.groups.model, slot('models', 'xl-slot-models'), { id: 'model', cls: 'xl-group-model' })

        const nameText = h('span', { 'data-xl-name': '' }, 'A1')
        const cancelBtn = h('button', {
          type: 'button',
          class: 'xl-f-act xl-f-cancel',
          'data-act': 'cancel-or-stop',
          title: '停止生成 / 清空编辑栏',
          'aria-label': '停止生成 / 清空编辑栏',
        }, '✕')
        const fxBtn = h('button', {
          type: 'button',
          class: 'xl-f-act xl-f-fx',
          'data-act': 'insert-slash',
          title: '插入函数 / 斜杠指令 (/)',
          'aria-label': '插入函数 / 斜杠指令',
        }, 'fx')
        const expandBtn = h('button', {
          type: 'button',
          class: 'xl-f-mini xl-f-expand',
          'data-act': 'formula-expand',
          title: '展开或收起编辑栏',
          'aria-label': '展开或收起编辑栏',
        }, '∨')
        const queueStrip = h('div', { class: 'xl-queue-strip', 'data-xl-queue-strip': '', hidden: true }, slot('queue', 'xl-slot-queue'))
        const statusText = h('span', { class: 'xl-st-text', 'data-xl-status': '' }, t.ready)
        const usageBtn = h('button', {
          type: 'button',
          class: 'xl-st-item xl-st-usage',
          'data-act': 'usage',
          title: '点击打开今日用量与余额详情',
          hidden: true,
        })
        const selSummary = h('span', { class: 'xl-st-summary', 'data-xl-summary': '' })
        const sheetList = h('div', { class: 'xl-sheetlist', 'data-xl-sheetlist': '', role: 'tablist', 'aria-label': t.sheets })
        const zoomTrack = h('div', { class: 'xl-ztrack', 'data-xl-ztrack': '', title: t.zoomLabel },
          h('div', { class: 'xl-zline' }),
          h('div', { class: 'xl-zmid' }),
          h('div', { class: 'xl-zthumb' }),
        )
        const zoomValue = h('button', { type: 'button', class: 'xl-zoom-value', 'data-act': 'zoom-reset', title: t.zoomReset }, '100%')
        const hTrack = h('div', { class: 'xl-htrack', 'data-xl-htrack': '' }, h('div', { class: 'xl-hthumb' }))
        const cornerBtn = h('button', { type: 'button', class: 'xl-corner-btn', 'data-act': 'select-all', title: '全选当前工作表视图', 'aria-label': '全选' })
        const colsWrap = h('div', { class: 'xl-cols' })
        const rows = h('div', { class: 'xl-rows' })

        /* Shared 0px-radius Excel Popover Menu (for Name Box turns, Font, Size, Colors, Styles, Clear, Find, Share). */
        const menuEl = h('div', { class: 'xl-menu', 'data-xl-chrome': 'menu', role: 'menu', hidden: true })

        const bsDesktopMenuBtn = h('button', { type: 'button', class: 'xl-bs-item', 'data-act': 'bs-desktop-menu', hidden: true }, t.backstageDesktopMenu)

        /* Authentic Excel Green Backstage overlay (triggered by File tab). */
        const backstage = h('div', { class: 'xl-backstage', 'data-xl-chrome': 'backstage', hidden: true },
          h('div', { class: 'xl-bs-rail' },
            h('button', { type: 'button', class: 'xl-bs-back', 'data-act': 'backstage-close', title: t.backstageClose }, '←'),
            h('div', { class: 'xl-bs-brand' }, t.backstageTitle),
            h('button', { type: 'button', class: 'xl-bs-item', 'data-act': 'bs-new' }, t.backstageNew),
            h('button', { type: 'button', class: 'xl-bs-item', 'data-act': 'bs-open' }, t.backstageOpen),
            h('button', { type: 'button', class: 'xl-bs-item', 'data-act': 'copy-md' }, t.backstageCopy),
            h('button', { type: 'button', class: 'xl-bs-item', 'data-act': 'export-md' }, t.backstageExport),
            h('button', { type: 'button', class: 'xl-bs-item', 'data-act': 'export-csv' }, t.backstageCsv),
            h('div', { class: 'xl-bs-sep' }),
            h('button', { type: 'button', class: 'xl-bs-item', 'data-act': 'bs-usage' }, t.backstageUsage),
            bsDesktopMenuBtn,
            h('button', { type: 'button', class: 'xl-bs-item', 'data-act': 'bs-settings' }, t.backstageSettings),
            h('button', { type: 'button', class: 'xl-bs-item', 'data-act': 'reset-prefs' }, t.backstageReset),
          ),
          h('div', { class: 'xl-bs-scrim', 'data-act': 'backstage-close' }),
        )

        const drawerScrim = h('div', { class: 'xl-drawer-scrim', 'data-xl-chrome': 'drawer-scrim', 'data-act': 'drawer-close', hidden: true })
        const zoomLabel = () => `${Math.round(prefs.zoom * 100)}%`

        let toastTimer = 0
        function flashStatus(message) {
          clearTimeout(toastTimer)
          statusText.textContent = message
          toastTimer = setTimeout(() => {
            toastTimer = 0
            statusText.textContent = state.busy ? t.busy : t.ready
          }, 2200)
        }

        const el = {
          top: h('div', { class: 'xl-top', 'data-xl-chrome': 'top' },
            h('div', { class: 'xl-titlebar' },
              h('div', { class: 'xl-qat' },
                h('button', { type: 'button', class: 'xl-qat-btn', 'data-act': 'drawer', title: `${t.navPane}（展开/收起工作区与会话）` }, art('sidebar', 15)),
                h('button', { type: 'button', class: 'xl-qat-btn', 'data-act': 'export-md', title: t.exportMd }, art('save', 15)),
                h('button', { type: 'button', class: 'xl-qat-btn', 'data-act': 'undo', title: '撤销输入 (Ctrl+Z)' }, art('undo', 14)),
                h('button', { type: 'button', class: 'xl-qat-btn', 'data-act': 'redo', title: '恢复输入 (Ctrl+Y)' }, art('redo', 14)),
                h('button', { type: 'button', class: 'xl-qat-btn', 'data-act': 'new', title: t.addSheet }, art('plusGreen', 14)),
                h('button', { type: 'button', class: 'xl-qat-btn', 'data-act': 'backstage', title: '工作簿菜单' }, art('qatMore', 12)),
              ),
              h('button', {
                type: 'button',
                class: 'xl-title-search',
                'data-act': 'find',
                title: '点击搜索会话 (Alt+Q)',
              }, docTitle, h('span', { class: 'xl-docapp' }, ` - ${t.app}`)),
              h('div', { class: 'xl-title-right' },
                slot('account', 'xl-slot-account'),
                h('button', {
                  type: 'button',
                  class: 'xl-win-btn',
                  'data-act': 'ribbon',
                  title: '功能区显示选项（折叠/展开）',
                  'aria-label': '功能区显示选项',
                }, art('ribbonOpts', 13)),
                slot('util', 'xl-slot-util'),
                slot('corner', 'xl-slot-corner'),
              ),
            ),
            h('div', { class: 'xl-tabs', role: 'tablist' },
              tabButtons,
              h('button', { type: 'button', class: 'xl-tellme', 'data-act': 'find', title: '搜索会话与指令 (Alt+Q)' },
                art('bulb', 14), h('span', {}, t.tellMe)),
              h('button', { type: 'button', class: 'xl-share-btn', 'data-act': 'menu', 'data-value': 'share', title: '复制或导出当前工作簿' },
                art('share', 13), h('span', {}, t.share), h('span', { class: 'xl-caret' }, '▾')),
            ),
            h('div', { class: 'xl-ribbon', 'data-xl-ribbon': '' },
              tabGroups,
              h('div', { class: 'xl-groups xl-groups-fixed' },
                bookGroup,
                modeGroup,
                modelGroup,
              ),
              ribbonToggle,
            ),
            h('div', { class: 'xl-formula' },
              h('button', { type: 'button', class: 'xl-namebox', 'data-act': 'menu', 'data-value': 'namebox', title: t.nameBox },
                nameText, h('span', { class: 'xl-caret' }, '▾')),
              h('div', { class: 'xl-fdots', 'aria-hidden': 'true' }, '⋮'),
              h('div', { class: 'xl-factions' },
                cancelBtn,
                h('div', { class: 'xl-f-act xl-f-send-wrap', title: '发送消息 (Enter)' }, slot('send', 'xl-slot-send')),
                fxBtn,
              ),
              h('div', { class: 'xl-finput-wrap' },
                h('div', { class: 'xl-slot xl-slot-composer', 'data-xl-slot': 'composer' },
                  h('span', { class: 'xl-formula-empty' }, t.noEditor)),
                h('div', { class: 'xl-finput-tools' },
                  slot('add', 'xl-slot-mini'),
                  slot('mic', 'xl-slot-mini'),
                  expandBtn,
                ),
              ),
            ),
            queueStrip,
          ),
          colhead: h('div', { class: 'xl-colhead', 'data-xl-chrome': 'colhead' }, cornerBtn, colsWrap),
          rowhead: h('div', { class: 'xl-rowhead', 'data-xl-chrome': 'rowhead' }, rows),
          colsWrap,
          rows,
          clip: h('div', { class: 'xl-sheet-clip', 'data-xl-chrome': 'clip' }),
          selection: h('div', { class: 'xl-selection', 'data-xl-chrome': 'selection' }),
          bottom: h('div', { class: 'xl-bottom', 'data-xl-chrome': 'bottom' },
            h('div', { class: 'xl-sheettabs' },
              h('div', { class: 'xl-s-arrows' },
                h('button', { type: 'button', class: 'xl-s-arrow', 'data-act': 'sheet-prev', title: t.prev }, '◂'),
                h('button', { type: 'button', class: 'xl-s-arrow', 'data-act': 'sheet-next', title: t.next }, '▸'),
              ),
              sheetList,
              h('button', { type: 'button', class: 'xl-s-add', 'data-act': 'new', title: t.addSheet, 'aria-label': t.addSheet }, art('addCircle', 16)),
              h('div', { class: 'xl-s-split', 'aria-hidden': 'true' }, '⋮'),
              h('div', { class: 'xl-hscroll' },
                h('button', { type: 'button', class: 'xl-h-arrow', 'data-act': 'sheet-prev', 'aria-label': t.prev }, '◂'),
                hTrack,
                h('button', { type: 'button', class: 'xl-h-arrow', 'data-act': 'sheet-next', 'aria-label': t.next }, '▸'),
              ),
            ),
            h('div', { class: 'xl-statusbar' },
              h('span', { class: 'xl-st-item xl-st-ready' }, statusText),
              h('span', { class: 'xl-st-sep' }),
              slot('stats', 'xl-slot-stats'),
              usageBtn,
              h('div', { class: 'xl-st-spacer' }),
              selSummary,
              h('div', { class: 'xl-st-views-wrap' },
                slot('views', 'xl-slot-views'),
                h('div', { class: 'xl-st-views-fallback' },
                  h('button', { type: 'button', class: 'xl-st-view is-active', 'data-act': 'cell-mode', 'data-value': 'cell', title: '普通视图（单元格模式）' }, art('viewNormal', 13, 13, '0 0 14 14')),
                  h('button', { type: 'button', class: 'xl-st-view', 'data-act': 'cell-mode', 'data-value': 'reading', title: '页面布局（舒适阅读）' }, art('viewPage', 13, 13, '0 0 14 14')),
                  h('button', { type: 'button', class: 'xl-st-view', 'data-act': 'right-pane', title: '侧边任务窗格' }, art('viewBreak', 13, 13, '0 0 14 14')),
                ),
              ),
              h('div', { class: 'xl-zoom', role: 'group', 'aria-label': t.zoomLabel },
                h('button', { type: 'button', class: 'xl-z-btn', 'data-act': 'zoom-out', title: '缩小显示比例' }, '−'),
                zoomTrack,
                h('button', { type: 'button', class: 'xl-z-btn', 'data-act': 'zoom-in', title: '放大显示比例' }, '+'),
                zoomValue,
              ),
            ),
          ),
          menu: menuEl,
          backstage,
          drawerScrim,
        }
        el.clip.append(el.selection)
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
        const headings = h('div', { 'data-xl-host': 'headings' })
        const overlays = h('div', { 'data-xl-host': 'overlays' })
        doc.body.append(headings, overlays)
        ownLayers.push(headings, overlays)
        headings.append(el.clip, el.colhead, el.rowhead)
        overlays.append(el.drawerScrim, el.backstage, el.menu)
        disposers.push(() => {
          for (const node of ownLayers) node.remove()
          for (const node of Object.values(el)) node.remove()
        })

        /* ---------- Authentic 0px-radius Excel Popover Menus ---------- */

        function closeMenu() {
          if (!state.menuKind) return
          state.menuKind = null
          menuEl.hidden = true
          menuEl.replaceChildren()
        }

        function openMenu(kind, anchorEl, contentNodes, opts = {}) {
          if (state.menuKind === kind) {
            closeMenu()
            return
          }
          state.menuKind = kind
          menuEl.replaceChildren(...contentNodes)
          menuEl.className = `xl-menu${opts.cls ? ` ${opts.cls}` : ''}`
          menuEl.hidden = false
          const rect = anchorEl.getBoundingClientRect()
          const menuW = opts.width || Math.max(168, Math.round(rect.width))
          const left = clamp(
            opts.alignRight ? rect.right - menuW : rect.left,
            6,
            Math.max(6, html.clientWidth - menuW - 8),
          )
          const top = Math.min(rect.bottom + 2, html.clientHeight - 240)
          menuEl.style.left = `${left}px`
          menuEl.style.top = `${top}px`
          menuEl.style.minWidth = `${menuW}px`
        }

        const menuHeader = (label) => h('div', { class: 'xl-menu-hdr' }, label)
        const menuSep = () => h('div', { class: 'xl-menu-sep' })
        const menuItem = ({ label, sub, checked, fontCss, act, value, onPick }) => {
          const btn = h(
            'button',
            {
              type: 'button',
              class: `xl-menu-item${checked ? ' is-checked' : ''}`,
              role: 'menuitem',
              'data-act': act,
              'data-value': value,
            },
            h('span', { class: 'xl-menu-chk' }, checked ? '✓' : ''),
            h('span', { class: 'xl-menu-lbl' }, label),
            sub ? h('span', { class: 'xl-menu-sub' }, sub) : null,
          )
          if (fontCss) btn.querySelector('.xl-menu-lbl').style.fontFamily = fontCss
          if (onPick) btn.addEventListener('click', () => { closeMenu(); onPick() })
          return btn
        }

        function openDropdownMenu(kind, anchorEl) {
          if (kind === 'namebox') {
            const port = scrollEl()
            const geo = state.geo
            const rowH = state.rowH
            const turns = [...rootEl.querySelectorAll('[data-chat-flow-kind="user"]')]
            const items = [menuHeader('工作表命名区域（会话轮次跳转）')]
            if (turns.length === 0) {
              items.push(h('div', { class: 'xl-menu-empty' }, '当前空白工作表暂无提问记录'))
            } else {
              turns.forEach((node, idx) => {
                const box = node.getBoundingClientRect()
                const rowIdx = geo && port ? Math.max(1, Math.round((box.top - geo.top + port.scrollTop) / rowH) + 1) : idx * 12 + 2
                const bodyNode = node.querySelector('[data-dsh-part="message-body"]')
                let rawText = bodyNode ? (bodyNode.textContent || '') : (node.textContent || '')
                rawText = rawText.replace(/(?:\d{1,2}月\d{1,2}日\s*)?\d{1,2}:\d{2}\s*$/, '')
                const snippet = rawText.replace(/\s+/g, ' ').trim().slice(0, 24) || `第 ${idx + 1} 轮提问`
                items.push(menuItem({
                  label: snippet,
                  sub: `B${rowIdx}`,
                  onPick: () => {
                    node.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    setTimeout(() => {
                      const b = node.getBoundingClientRect()
                      const p = scrollEl()
                      if (state.geo && p) {
                        select({
                          c0: Math.max(1, Math.round((b.left - state.geo.left) / state.colW) + 1),
                          c1: Math.max(1, Math.round((b.right - state.geo.left) / state.colW)),
                          r0: Math.max(1, Math.round((b.top - state.geo.top + p.scrollTop) / state.rowH) + 1),
                          r1: Math.max(1, Math.round((b.bottom - state.geo.top + p.scrollTop) / state.rowH)),
                          chars: (node.textContent || '').trim().length,
                          text: (node.innerText || node.textContent || '').trim(),
                        })
                      }
                    }, 260)
                  },
                }))
              })
            }
            items.push(menuSep())
            items.push(menuItem({ label: '定位到顶部首行', sub: 'A1', onPick: () => scrollEl()?.scrollTo({ top: 0, behavior: 'smooth' }) }))
            items.push(menuItem({ label: '定位到底部最新消息', sub: 'End', onPick: () => { const p = scrollEl(); if (p) p.scrollTo({ top: p.scrollHeight, behavior: 'smooth' }) } }))
            openMenu(kind, anchorEl, items, { width: 270 })
            return
          }

          if (kind === 'font') {
            openMenu(kind, anchorEl, [
              menuHeader('工作表正文与网格字体'),
              ...FONT_FAMILIES.map((f) => menuItem({
                label: f.label,
                fontCss: f.css,
                checked: prefs.fontFamily === f.id,
                onPick: () => setPref('fontFamily', f.id),
              })),
            ], { width: 170 })
            return
          }

          if (kind === 'fontsize') {
            openMenu(kind, anchorEl, [
              menuHeader('正文字号 (pt)'),
              ...FONT_SIZES.map((sz) => menuItem({
                label: `${sz}`,
                sub: sz === 11 ? '默认' : '',
                checked: prefs.fontSize === sz,
                onPick: () => setPref('fontSize', sz),
              })),
            ], { width: 112 })
            return
          }

          if (kind === 'fill') {
            const grid = h('div', { class: 'xl-swatch-grid' }, ...ACCENT_SWATCHES.map((sw) => {
              const btn = h('button', {
                type: 'button',
                class: `xl-swatch${prefs.accentStyle === sw.id ? ' is-active' : ''}`,
                title: sw.label,
                onClick: () => { closeMenu(); setPref('accentStyle', sw.id); flashStatus(`已切换主题色：${sw.label}`) },
              }, h('span', { class: 'xl-swatch-dot' }), h('span', { class: 'xl-swatch-lbl' }, sw.label))
              btn.querySelector('.xl-swatch-dot').style.background = sw.color
              btn.querySelector('.xl-swatch-dot').style.borderColor = sw.border
              return btn
            }))
            openMenu(kind, anchorEl, [menuHeader('提问单元格与表头配色'), grid], { width: 224 })
            return
          }

          if (kind === 'styles') {
            openMenu(kind, anchorEl, [
              menuHeader('工作表排版样式'),
              menuItem({ label: '标准单元格模式', sub: '推荐', checked: prefs.cellMode === 'cell', onPick: () => setPref('cellMode', 'cell') }),
              menuItem({ label: '舒适阅读模式', checked: prefs.cellMode === 'reading', onPick: () => setPref('cellMode', 'reading') }),
              menuSep(),
              menuHeader('行高密度'),
              menuItem({ label: '紧凑行高 (19px · 真 Excel)', checked: prefs.density === 'compact', onPick: () => setPref('density', 'compact') }),
              menuItem({ label: '标准行高 (21px)', checked: prefs.density === 'standard', onPick: () => setPref('density', 'standard') }),
              menuItem({ label: '宽松行高 (24px)', checked: prefs.density === 'comfortable', onPick: () => setPref('density', 'comfortable') }),
            ], { width: 220 })
            return
          }

          if (kind === 'insert') {
            openMenu(kind, anchorEl, [
              menuItem({ label: '插入新工作表（新建会话）', onPick: () => native.newSession() }),
              menuSep(),
              menuItem({ label: '插入 Markdown 表格模板', onPick: () => insertIntoEditor('\n| 列1 | 列2 | 列3 |\n| --- | --- | --- |\n|  |  |  |\n') }),
              menuItem({ label: '插入代码块', onPick: () => insertIntoEditor('\n```\n\n```\n') }),
              menuItem({ label: '插入附件', onPick: () => cardEl()?.querySelector('[class*="tools"] > button')?.click() }),
            ], { width: 205 })
            return
          }

          if (kind === 'clear') {
            openMenu(kind, anchorEl, [
              menuItem({ label: '清除编辑栏草稿', onPick: () => { clearEditor(); flashStatus('已清空编辑栏') } }),
              menuItem({ label: '清除单元格选区', onPick: () => select({ c0: 1, c1: 1, r0: 1, r1: 1, chars: 0, text: '' }) }),
              menuSep(),
              menuItem({ label: '恢复全部默认排版设置', onPick: () => resetAllPrefs() }),
            ], { width: 190 })
            return
          }

          if (kind === 'find') {
            openMenu(kind, anchorEl, [
              menuItem({ label: '查找会话…', sub: 'Alt+Q', onPick: () => native.find() }),
              menuItem({ label: '定位到活动编辑栏', sub: 'F2', onPick: () => focusEditor() }),
              menuSep(),
              menuItem({ label: '跳转至首条消息', sub: 'Home', onPick: () => scrollEl()?.scrollTo({ top: 0, behavior: 'smooth' }) }),
              menuItem({ label: '跳转至最新消息', sub: 'End', onPick: () => { const p = scrollEl(); if (p) p.scrollTo({ top: p.scrollHeight, behavior: 'smooth' }) } }),
            ], { width: 200, alignRight: true })
            return
          }

          if (kind === 'share') {
            openMenu(kind, anchorEl, [
              menuHeader('导出与分享工作簿'),
              menuItem({ label: '复制当前会话全文 (Markdown)', onPick: () => copyConversationText() }),
              menuItem({ label: '复制当前选中单元格文本', onPick: () => copySelectionText() }),
              menuSep(),
              menuItem({ label: '导出为 Markdown (.md)', onPick: () => exportConversation('md') }),
              menuItem({ label: '导出为 Excel 表格 (.csv)', onPick: () => exportConversation('csv') }),
            ], { width: 224, alignRight: true })
          }
        }

        /* ---------- Ribbon tab builders (ALL 8 non-File tabs rich & authentic) ---------- */

        const currentFont = () => FONT_FAMILIES.find((f) => f.id === prefs.fontFamily) ?? FONT_FAMILIES[0]

        const homeGroups = () => [
          group(t.groups.clipboard, [
            rBig({ icon: 'pasteBig', label: t.paste, hint: '从剪贴板粘贴到编辑栏', act: 'paste', down: true }),
            h('div', { class: 'xl-rcol' },
              rIcon({ icon: 'cut', hint: '剪切选中文本', act: 'exec-cut' }),
              rIcon({ icon: 'copy', hint: '复制当前选中文本', act: 'exec-copy' }),
              rIcon({ icon: 'brush', hint: '切换单元格/阅读格式', act: 'toggle-cell-mode' }),
            ),
          ], { id: 'clipboard', launcher: true }),

          group(t.groups.font, [
            h('div', { class: 'xl-rcol xl-rcol-2' },
              h('div', { class: 'xl-rline' },
                rCombo({ cls: 'xl-combo-font', label: currentFont().label, act: 'menu', value: 'font', hint: '选择工作表字体' }),
                rCombo({ cls: 'xl-combo-size', label: String(prefs.fontSize), act: 'menu', value: 'fontsize', hint: '选择正文字号' }),
                rIcon({ html: '<span class="xl-font-up">A<sup>▲</sup></span>', hint: '增大字号', act: 'font-grow' }),
                rIcon({ html: '<span class="xl-font-dn">A<sup>▼</sup></span>', hint: '减小字号', act: 'font-shrink' }),
              ),
              h('div', { class: 'xl-rline' },
                rIcon({ text: 'B', cls: 'xl-b', hint: '在编辑栏插入加粗 (**文字**)', act: 'md-wrap', value: '**' }),
                rIcon({ text: 'I', cls: 'xl-i', hint: '在编辑栏插入斜体 (*文字*)', act: 'md-wrap', value: '*' }),
                rIcon({ text: 'U', cls: 'xl-u', hint: '在编辑栏插入行内代码 (`代码`)', act: 'md-wrap', value: '`', down: true }),
                h('span', { class: 'xl-rsep' }),
                rIcon({ icon: 'border', hint: '显示/隐藏网格线', act: 'toggle', value: 'gridlines', down: true }),
                h('span', { class: 'xl-rsep' }),
                rIcon({ icon: 'fill', hint: '选择单元格填充配色', act: 'menu', value: 'fill', down: true }),
                rIcon({ icon: 'fontColor', hint: '显示/隐藏批注红角标记', act: 'toggle', value: 'showCommentMark', down: true }),
              ),
            ),
          ], { id: 'font', launcher: true }),

          group(t.groups.align, [
            h('div', { class: 'xl-rcol xl-rcol-2' },
              h('div', { class: 'xl-rline' },
                rIcon({ icon: 'alignTop', hint: '紧凑行高 (19px)', act: 'density', value: 'compact', on: prefs.density === 'compact' }),
                rIcon({ icon: 'alignMid', hint: '标准行高 (21px)', act: 'density', value: 'standard', on: prefs.density === 'standard' }),
                rIcon({ icon: 'alignBot', hint: '宽松行高 (24px)', act: 'density', value: 'comfortable', on: prefs.density === 'comfortable' }),
                h('span', { class: 'xl-rsep' }),
                rRow({ icon: 'wrap', label: t.wrapText, hint: '展开/收起多行编辑栏', act: 'formula-expand', on: prefs.formulaExpanded }),
              ),
              h('div', { class: 'xl-rline' },
                rIcon({ icon: 'alignLeft', hint: t.narrow, act: 'layout', value: 'narrow', on: prefs.width === 'narrow' }),
                rIcon({ icon: 'alignCenter', hint: t.standard, act: 'layout', value: 'standard', on: prefs.width === 'standard' }),
                rIcon({ icon: 'alignRight', hint: t.wide, act: 'layout', value: 'wide', on: prefs.width === 'wide' }),
                h('span', { class: 'xl-rsep' }),
                rRow({ icon: 'merge', label: t.mergeCenter, hint: '切换单元格/阅读模式', act: 'toggle-cell-mode', down: true }),
              ),
            ),
          ], { id: 'align', launcher: true }),

          group(t.groups.number, [
            h('div', { class: 'xl-rcol xl-rcol-2' },
              h('div', { class: 'xl-rline' },
                rCombo({ cls: 'xl-combo-num', label: t.general, act: 'usage', hint: '查看今日 Token 与消费汇总' }),
              ),
              h('div', { class: 'xl-rline' },
                rIcon({ text: '¥', cls: 'xl-num-yen', hint: '打开消费与余额统计', act: 'usage', down: true }),
                rIcon({ text: '%', hint: '恢复 100% 显示比例', act: 'zoom-reset' }),
                rIcon({ text: ',', cls: 'xl-b', hint: '显示/隐藏网格线', act: 'toggle', value: 'gridlines' }),
                h('span', { class: 'xl-rsep' }),
                rIcon({ text: '.00', cls: 'xl-num-dec', hint: '增大显示比例 (+10%)', act: 'zoom-in' }),
              ),
            ),
          ], { id: 'number', launcher: true }),

          group(t.groups.styles, [
            h('div', { class: 'xl-rcol' },
              rRow({ icon: 'condFmt', label: t.condFmt, hint: '切换纯净工作表（隐藏第三方浮标）', act: 'toggle', value: 'cleanMode', down: true }),
              rRow({ icon: 'tblFmt', label: t.tblFmt, hint: '选择排版与行高样式', act: 'menu', value: 'styles', down: true }),
              rRow({ icon: 'cellStyle', label: t.cellStyle, hint: '选择主题配色板', act: 'menu', value: 'fill', down: true }),
            ),
          ], { id: 'styles' }),

          group(t.groups.cells, [
            h('div', { class: 'xl-rcol' },
              rRow({ icon: 'insertCell', label: t.insert, hint: '插入新工作表或模板', act: 'menu', value: 'insert', down: true }),
              rRow({ icon: 'deleteCell', label: t.del, hint: '清空编辑栏草稿', act: 'clear-input', down: true }),
              rRow({ icon: 'formatCell', label: t.format, hint: '行高与单元格格式', act: 'menu', value: 'styles', down: true }),
            ),
          ], { id: 'cells' }),

          group(t.groups.editing, [
            h('div', { class: 'xl-rcol' },
              rIcon({ text: 'Σ', cls: 'xl-sigma', hint: '跳转到底部最新消息', act: 'jump-bottom', down: true }),
              rIcon({ icon: 'fillDown', hint: '跳转到顶部首条消息', act: 'jump-top', down: true }),
              rIcon({ icon: 'eraser', hint: '清除菜单', act: 'menu', value: 'clear', down: true }),
            ),
            h('div', { class: 'xl-rcol' },
              rIcon({ icon: 'filter', hint: '打开工作区会话导航窗格', act: 'drawer', down: true }),
              rIcon({ icon: 'search', hint: '查找和选择菜单', act: 'menu', value: 'find', down: true }),
            ),
          ], { id: 'editing' }),
        ]

        const insertGroups = () => [
          group(t.groups.insertInput, [
            rBig({ icon: 'attachBig', label: '附件文件', hint: '上传本地文件或图片到编辑栏', act: 'native-add' }),
            h('div', { class: 'xl-rcol' },
              rRow({ icon: 'search', label: '插入 @ 引用', hint: '在编辑栏输入 @ 引用文件或会话', act: 'insert-text', value: '@' }),
              rRow({ icon: 'fillDown', label: '插入 / 指令', hint: '在编辑栏输入 / 唤起命令菜单', act: 'insert-slash' }),
              rRow({ icon: 'paste', label: '粘贴剪贴板', act: 'paste' }),
            ),
          ], { id: 'ins-input' }),
          group(t.groups.insertTpl, [
            rBig({ icon: 'tableBig', label: '数据表格', hint: '插入 Markdown 对比表模板', act: 'insert-table' }),
            rBig({ icon: 'codeBig', label: '代码块', hint: '插入多行代码块框架', act: 'insert-code' }),
            h('div', { class: 'xl-rcol' },
              rRow({ icon: 'formatCell', label: '要点清单', act: 'insert-text', value: '\n- 要点 1：\n- 要点 2：\n- 要点 3：\n' }),
              rRow({ icon: 'condFmt', label: '对比分析框架', act: 'insert-text', value: '请以表格形式对比优缺点，并给出明确结论与建议：' }),
            ),
          ], { id: 'ins-tpl' }),
          group(t.groups.insertSheet, [
            rBig({ icon: 'viewBig', label: '新工作表', hint: '新建会话', act: 'new' }),
          ], { id: 'ins-sheet' }),
        ]

        const layoutGroups = () => [
          group(t.groups.layoutTheme, [
            rBig({ icon: 'themeBig', label: '配色主题', hint: '打开主题配色板', act: 'menu', value: 'fill', down: true }),
            h('div', { class: 'xl-rcol' },
              rRow({ icon: 'cellStyle', label: '经典绿', act: 'accent', value: 'green', on: prefs.accentStyle === 'green' }),
              rRow({ icon: 'tblFmt', label: '商务蓝', act: 'accent', value: 'blue', on: prefs.accentStyle === 'blue' }),
              rRow({ icon: 'formatCell', label: '极简灰', act: 'accent', value: 'neutral', on: prefs.accentStyle === 'neutral' }),
            ),
          ], { id: 'lay-theme' }),
          group(t.groups.layoutPage, [
            h('div', { class: 'xl-rcol' },
              rRow({ icon: 'alignLeft', label: t.narrow, act: 'layout', value: 'narrow', on: prefs.width === 'narrow' }),
              rRow({ icon: 'alignCenter', label: t.standard, act: 'layout', value: 'standard', on: prefs.width === 'standard' }),
              rRow({ icon: 'alignRight', label: t.wide, act: 'layout', value: 'wide', on: prefs.width === 'wide' }),
            ),
            h('div', { class: 'xl-rcol' },
              rRow({ icon: 'alignTop', label: '紧凑行高 (19px)', act: 'density', value: 'compact', on: prefs.density === 'compact' }),
              rRow({ icon: 'alignMid', label: '标准行高 (21px)', act: 'density', value: 'standard', on: prefs.density === 'standard' }),
              rRow({ icon: 'alignBot', label: '宽松行高 (24px)', act: 'density', value: 'comfortable', on: prefs.density === 'comfortable' }),
            ),
          ], { id: 'lay-width' }),
          group(t.groups.layoutOpts, [
            h('div', { class: 'xl-rcol' },
              rCheck({ label: t.gridlines, value: 'gridlines', on: prefs.gridlines }),
              rCheck({ label: t.headings, value: 'headings', on: prefs.headings }),
              rCheck({ label: t.formulaBar, value: 'formulaBar', on: prefs.formulaBar }),
            ),
          ], { id: 'lay-show' }),
        ]

        const formulaGroups = () => [
          group(t.groups.formulaLib, [
            rBig({ icon: 'fxBig', label: '插入函数', hint: '在编辑栏输入 / 唤起全部指令', act: 'insert-slash' }),
            h('div', { class: 'xl-rcol' },
              rRow({ icon: 'search', label: '引用文件 (@)', act: 'insert-text', value: '@' }),
              rRow({ icon: 'eraser', label: '清空编辑栏', act: 'clear-input' }),
              rRow({ icon: 'usage', label: t.usageBtn, act: 'usage' }),
            ),
          ], { id: 'fm-lib' }),
          group(t.groups.formulaPrompt, [
            h('div', { class: 'xl-rcol' },
              rRow({ icon: 'table', label: '汇总成对比表', act: 'insert-text', value: '请把以上内容整理成清晰的对比表格，标出关键差异。' }),
              rRow({ icon: 'condFmt', label: '核对异常与风险', act: 'insert-text', value: '请逐项核查潜在异常、边界问题与风险点，按优先级列出。' }),
              rRow({ icon: 'formatCell', label: '精简提炼要点', act: 'insert-text', value: '请用 3–5 条简明要点总结核心结论。' }),
            ),
          ], { id: 'fm-prompt' }),
          group(t.groups.formulaAudit, [
            h('div', { class: 'xl-rcol' },
              rCheck({ label: t.formulaBar, value: 'formulaBar', on: prefs.formulaBar }),
              rCheck({ label: '多行展开编辑栏', value: 'formulaExpanded', on: prefs.formulaExpanded }),
              rRow({ icon: 'filter', label: '轮次命名区域跳转', act: 'menu', value: 'namebox' }),
            ),
          ], { id: 'fm-audit' }),
        ]

        const dataGroups = () => [
          group(t.groups.dataQuery, [
            rBig({ icon: 'viewBig', label: '导航窗格', hint: '展开全部工作区与历史会话', act: 'drawer', on: state.drawerOpen }),
            h('div', { class: 'xl-rcol' },
              rRow({ icon: 'search', label: '搜索全部会话', act: 'find' }),
              rRow({ icon: 'usage', label: t.usageBtn, act: 'usage' }),
              rRow({ icon: 'rightPane', label: t.rightPane, act: 'right-pane' }),
            ),
          ], { id: 'data-q' }),
          group(t.groups.dataExport, [
            rBig({ icon: 'exportBig', label: '导出 MD', hint: '将当前对话导出为 Markdown 文件', act: 'export-md' }),
            rBig({ icon: 'tableBig', label: '导出 CSV', hint: '将当前对话导出为 Excel CSV 表格', act: 'export-csv' }),
            h('div', { class: 'xl-rcol' },
              rRow({ icon: 'copy', label: '复制会话全文', act: 'copy-md' }),
              rRow({ icon: 'copy', label: '复制选中单元格', act: 'copy-sel' }),
            ),
          ], { id: 'data-exp' }),
        ]

        const reviewGroups = () => [
          group(t.groups.reviewProof, [
            h('div', { class: 'xl-rcol' },
              rCheck({ label: '单元格化排版', value: 'cellModeToggle', on: prefs.cellMode === 'cell' }),
              rCheck({ label: t.commentMark, value: 'showCommentMark', on: prefs.showCommentMark }),
              rCheck({ label: t.alwaysActions, value: 'alwaysActions', on: prefs.alwaysActions }),
            ),
          ], { id: 'rev-proof' }),
          group(t.groups.reviewProtect, [
            rBig({ icon: 'shieldBig', label: t.cleanMode, hint: '一键隐藏/恢复第三方悬浮图标（观看浏览器/桌面宠物等）', act: 'toggle', value: 'cleanMode', on: prefs.cleanMode }),
            h('div', { class: 'xl-rcol' },
              rRow({ icon: 'rightPane', label: t.rightPane, act: 'right-pane' }),
              rRow({ icon: 'eraser', label: '恢复默认排版', act: 'reset-prefs' }),
            ),
          ], { id: 'rev-clean' }),
        ]

        const viewGroups = () => [
          group(t.groups.viewMode, [
            rBig({ icon: 'tableBig', label: '普通视图', hint: '单元格合并视图', act: 'cell-mode', value: 'cell', on: prefs.cellMode === 'cell' }),
            rBig({ icon: 'viewBig', label: '页面布局', hint: '舒适阅读视图', act: 'cell-mode', value: 'reading', on: prefs.cellMode === 'reading' }),
          ], { id: 'view-mode' }),
          group(t.groups.viewShow, [
            h('div', { class: 'xl-rcol' },
              rCheck({ label: t.gridlines, value: 'gridlines', on: prefs.gridlines }),
              rCheck({ label: t.formulaBar, value: 'formulaBar', on: prefs.formulaBar }),
              rCheck({ label: t.headings, value: 'headings', on: prefs.headings }),
            ),
          ], { id: 'view-show' }),
          group(t.groups.viewZoom, [
            h('div', { class: 'xl-rcol' },
              rRow({ icon: 'zoom100', label: `恢复 100% (当前 ${zoomLabel()})`, act: 'zoom-reset' }),
              rRow({ icon: 'insertCell', label: '放大字号 (+10%)', act: 'zoom-in' }),
              rRow({ icon: 'deleteCell', label: '缩小字号 (−10%)', act: 'zoom-out' }),
            ),
          ], { id: 'view-zoom' }),
          group(t.groups.viewWindow, [
            h('div', { class: 'xl-rcol' },
              rRow({ icon: 'sidebar', label: t.navPane, act: 'drawer', on: state.drawerOpen }),
              rRow({ icon: 'rightPane', label: t.rightPane, act: 'right-pane' }),
              rCheck({ label: t.cleanMode, value: 'cleanMode', on: prefs.cleanMode }),
            ),
          ], { id: 'view-win' }),
        ]

        const addinGroups = () => {
          addinNodes.length = 0
          footerToolNodes.length = 0
          const items = queryAddinButtons()
          for (const item of items) addinNodes.push(item.node)
          const fItems = queryFooterActionButtons()
          for (const item of fItems) footerToolNodes.push(item.node)

          const panelBtns = items.length
            ? items.map((item, idx) => rBig({
              icon: 'pluginBig',
              svgHtml: item.svg || '',
              label: item.label.slice(0, 8),
              hint: item.label,
              act: 'addin',
              value: String(idx),
            }))
            : [rRow({ icon: 'plugin', label: '打开导航窗格查看插件', act: 'drawer' })]

          const toolRows = [
            rCheck({ label: '隐藏第三方浮标', value: 'cleanMode', on: prefs.cleanMode }),
            rRow({ icon: 'usage', label: t.usageBtn, act: 'usage' }),
            ...fItems.slice(0, 2).map((item, idx) => rRow({ icon: 'plugin', label: item.label.slice(0, 12), act: 'footer-tool', value: String(idx) })),
          ]
          return [
            group(t.groups.addinsPanels, panelBtns, { id: 'addins-main' }),
            group(t.groups.addinsFloat, h('div', { class: 'xl-rcol' }, ...toolRows.slice(0, 3)), { id: 'addins-tools' }),
          ]
        }

        const GROUPS = {
          home: homeGroups,
          insert: insertGroups,
          layout: layoutGroups,
          formula: formulaGroups,
          data: dataGroups,
          review: reviewGroups,
          view: viewGroups,
          addins: addinGroups,
        }

        function renderTab() {
          for (const btn of tabButtons) {
            const isFile = btn.dataset.xlTab === 'file'
            btn.setAttribute('aria-selected', String(!isFile && btn.dataset.xlTab === state.tab))
            btn.classList.toggle('is-active', !isFile && btn.dataset.xlTab === state.tab)
          }
          tabGroups.replaceChildren(...(GROUPS[state.tab] ?? homeGroups)())
          ribbonToggle.title = prefs.ribbonCollapsed ? t.expand : t.collapse
          ribbonToggle.setAttribute('aria-label', ribbonToggle.title)
          ribbonToggle.textContent = prefs.ribbonCollapsed ? '∨' : '^'
        }

        function applyPrefs() {
          const baseRowH = ROW_H_MAP[prefs.density] ?? 19
          state.colW = Math.max(46, Math.round(COL_W * prefs.zoom))
          state.rowH = Math.max(14, Math.round(baseRowH * prefs.zoom))
          state.rowHeadW = Math.round(clamp(ROW_HEAD_W * (0.85 + 0.15 * prefs.zoom), 32, 46))
          body.dataset.xlGrid = prefs.gridlines ? 'on' : 'off'
          body.dataset.xlHeadings = prefs.headings ? 'on' : 'off'
          body.dataset.xlFormula = prefs.formulaBar ? 'on' : 'off'
          body.dataset.xlFormulaExpand = prefs.formulaExpanded ? 'on' : 'off'
          body.dataset.xlRibbon = prefs.ribbonCollapsed ? 'collapsed' : 'expanded'
          body.dataset.xlDrawer = state.drawerOpen ? 'open' : 'closed'
          body.dataset.xlCellMode = prefs.cellMode === 'reading' ? 'reading' : 'cell'
          body.dataset.xlAccent = prefs.accentStyle || 'green'
          body.dataset.xlClean = prefs.cleanMode ? 'on' : 'off'
          body.dataset.xlComment = prefs.showCommentMark ? 'on' : 'off'
          body.dataset.xlActions = prefs.alwaysActions ? 'always' : 'hover'
          body.dataset.xlWrap = prefs.wrapText ? 'on' : 'off'

          const fontCss = currentFont().css
          const effectivePx = Math.round(prefs.fontSize * 1.18 * prefs.zoom * 10) / 10
          const tablePx = Math.round(effectivePx * 0.94 * 10) / 10
          const codePx = Math.round(effectivePx * 0.9 * 10) / 10
          const headPx = Math.round(clamp(11.5 * (0.8 + 0.2 * prefs.zoom), 10, 14) * 10) / 10

          setVar('--xl-row-h', `${state.rowH}px`)
          setVar('--xl-col-w', `${state.colW}px`)
          setVar('--xl-row-head', `${state.rowHeadW}px`)
          setVar('--xl-col-head', `${COL_HEAD_H}px`)
          setVar('--xl-col-head-live', prefs.headings ? `${COL_HEAD_H}px` : '0px')
          setVar('--xl-head-size', `${headPx}px`)
          setVar('--xl-zoom', String(prefs.zoom))
          setVar('--xl-font-grid', fontCss)
          setVar('--xl-body-size', `${effectivePx}px`)
          setVar('--xl-table-size', `${tablePx}px`)
          setVar('--xl-code-size', `${codePx}px`)

          /* Sync official DSH Markdown & content font tokens so every <p>/<li>/<td>/<code>
             scales genuinely with Zoom Slider and Font / Font Size controls! */
          setVar('--dsh-content-font-size', `${effectivePx}px`)
          setVar('--dsh-code-font-size', `${codePx}px`)
          setVar('--dsw-font-markdown-base-font-size', `${effectivePx}px`)
          setVar('--dsw-font-markdown-base-strong-font-size', `${effectivePx}px`)
          setVar('--dsw-font-markdown-base-italic-font-size', `${effectivePx}px`)
          setVar('--dsw-font-markdown-table-font-size', `${tablePx}px`)
          setVar('--dsw-font-markdown-table-head-font-size', `${tablePx}px`)
          setVar('--dsw-font-markdown-code-font-size', `${codePx}px`)
          setVar('--dsw-font-markdown-code-block-font-size', `${codePx}px`)
          setVar('--dsw-font-markdown-small-font-size', `${codePx}px`)
          setVar('--dsw-font-base-16-font-size', `${effectivePx}px`)
          setVar('--dsw-font-s-14-font-size', `${effectivePx}px`)
          setVar('--dsw-font-xs-13-font-size', `${tablePx}px`)
          setVar('--dsw-font-markdown-base-font-family', fontCss)
          setVar('--dsw-font-markdown-base-strong-font-family', fontCss)
          setVar('--dsw-font-markdown-table-font-family', fontCss)
          setVar('--dsw-font-markdown-table-head-font-family', fontCss)
          setVar('--dsw-font-markdown-h1-font-family', fontCss)
          setVar('--dsw-font-markdown-h2-font-family', fontCss)
          setVar('--dsw-font-markdown-h3-font-family', fontCss)

          setVar('--xl-zoom-pos', `${clamp(((prefs.zoom - ZOOM_MIN) / (ZOOM_MAX - ZOOM_MIN)) * 100, 0, 100)}%`)
          zoomValue.textContent = zoomLabel()
          expandBtn.textContent = prefs.formulaExpanded ? '^' : '∨'
          el.backstage.hidden = !state.backstageOpen
          el.drawerScrim.hidden = !state.drawerOpen

          for (const btn of el.bottom.querySelectorAll('.xl-st-views-fallback [data-act="cell-mode"]')) {
            btn.classList.toggle('is-active', btn.dataset.value === prefs.cellMode)
          }
        }

        function setPref(key, value) {
          prefs = { ...prefs, [key]: value }
          savePrefs(prefs)
          applyPrefs()
          renderTab()
          schedule()
        }

        function resetAllPrefs() {
          prefs = { ...DEFAULT_PREFS }
          savePrefs(prefs)
          applyPrefs()
          renderTab()
          schedule()
          flashStatus('已恢复默认排版设置')
        }

        function setDrawer(open) {
          closeMenu()
          state.drawerOpen = Boolean(open)
          if (state.drawerOpen) state.backstageOpen = false
          applyPrefs()
          renderTab()
          schedule()
        }

        function setBackstage(open) {
          closeMenu()
          state.backstageOpen = Boolean(open)
          if (state.backstageOpen) state.drawerOpen = false
          applyPrefs()
          schedule()
        }

        /* ---------- editor, clipboard & export helpers ---------- */

        function focusEditor() {
          const editor = rootEl.querySelector('[data-composer-input]')
          if (editor) editor.focus()
          return editor
        }

        function insertIntoEditor(text) {
          const editor = focusEditor()
          if (!editor || !text) return
          const ensureCaret = () => {
            const sel = window.getSelection?.()
            if (sel && sel.rangeCount > 0 && editor.contains(sel.anchorNode)) return
            const range = doc.createRange()
            range.selectNodeContents(editor)
            range.collapse(false)
            if (sel) {
              sel.removeAllRanges()
              sel.addRange(range)
            }
          }
          ensureCaret()
          doc.dispatchEvent(new Event('selectionchange'))
          const beforeText = editor.textContent || ''
          setTimeout(() => {
            if (disposed || !editor.isConnected) return
            editor.focus()
            ensureCaret()
            try {
              editor.dispatchEvent(new InputEvent('beforeinput', { bubbles: true, cancelable: true, inputType: 'insertText', data: text }))
            } catch { /* ignore */ }
            if ((editor.textContent || '') === beforeText) {
              try { document.execCommand('insertText', false, text) } catch { /* ignore */ }
            }
            schedule()
          }, 16)
        }

        function clearEditor() {
          const editor = focusEditor()
          if (!editor) return
          const selectAll = () => {
            const range = doc.createRange()
            range.selectNodeContents(editor)
            const sel = window.getSelection?.()
            if (sel) {
              sel.removeAllRanges()
              sel.addRange(range)
            }
          }
          selectAll()
          doc.dispatchEvent(new Event('selectionchange'))
          setTimeout(() => {
            if (disposed || !editor.isConnected) return
            editor.focus()
            selectAll()
            try {
              editor.dispatchEvent(new InputEvent('beforeinput', { bubbles: true, cancelable: true, inputType: 'deleteContentBackward' }))
            } catch { /* ignore */ }
            if ((editor.textContent || '').trim()) {
              try {
                document.execCommand('selectAll', false)
                document.execCommand('delete', false)
              } catch { /* ignore */ }
            }
            schedule()
          }, 16)
        }

        async function pasteIntoComposer() {
          const editor = focusEditor()
          if (!editor) return
          try {
            const text = await navigator.clipboard.readText()
            if (text) insertIntoEditor(text)
          } catch { /* fallback to Ctrl+V */ }
        }

        function buildMarkdownExport() {
          const blocks = [...rootEl.querySelectorAll('[data-chat-flow-kind]:not([data-chat-flow-kind="turn-tail"]):not([data-chat-flow-kind="turn-trigger"])')]
          const parts = [`# ${state.title || t.workbook}\n`]
          blocks.forEach((b) => {
            const kind = b.getAttribute('data-chat-flow-kind') || ''
            const txt = (b.innerText || b.textContent || '').trim()
            if (!txt) return
            parts.push(kind === 'user' ? `## 提问\n\n${txt}\n` : `${txt}\n`)
          })
          return parts.join('\n---\n\n')
        }

        async function copyConversationText() {
          try {
            await navigator.clipboard.writeText(buildMarkdownExport())
            flashStatus('已复制当前会话全文到剪贴板')
          } catch {
            flashStatus('剪贴板权限受限，请使用导出 Markdown')
          }
        }

        async function copySelectionText() {
          const text = state.sel.text || window.getSelection?.()?.toString?.() || ''
          if (!text) {
            flashStatus('请先点击一个消息单元格或划选文本')
            return
          }
          try {
            await navigator.clipboard.writeText(text)
            flashStatus(`已复制选中区域 (${text.length} 字符)`)
          } catch {
            flashStatus('剪贴板写入受限')
          }
        }

        function exportConversation(format) {
          const blocks = [...rootEl.querySelectorAll('[data-chat-flow-kind]:not([data-chat-flow-kind="turn-tail"]):not([data-chat-flow-kind="turn-trigger"])')]
          const title = (state.title || t.workbook).replace(/[\\/:*?"<>|]/g, '_')
          let content = ''
          let mime = 'text/markdown;charset=utf-8'
          let ext = 'md'
          if (format === 'csv') {
            mime = 'text/csv;charset=utf-8'
            ext = 'csv'
            const rowsOut = ['\ufeff序号,角色,内容']
            blocks.forEach((b, idx) => {
              const kind = b.getAttribute('data-chat-flow-kind') || 'cell'
              const txt = (b.innerText || b.textContent || '').trim().replace(/"/g, '""')
              if (txt) rowsOut.push(`${idx + 1},"${kind}","${txt}"`)
            })
            content = rowsOut.join('\n')
          } else {
            content = buildMarkdownExport()
          }
          const blob = new Blob([content], { type: mime })
          const url = URL.createObjectURL(blob)
          const a = h('a', { href: url, download: `${title}.${ext}` })
          doc.body.append(a)
          a.click()
          a.remove()
          setTimeout(() => URL.revokeObjectURL(url), 1000)
          flashStatus(`已导出 ${title}.${ext}`)
        }

        /* ---------- event handlers ---------- */

        const onClick = (event) => {
          const target = event.target instanceof Element ? event.target.closest('[data-act]') : null
          if (!target) {
            if (state.menuKind && !menuEl.contains(event.target)) closeMenu()
            return
          }
          if (!(el.top.contains(target) || el.bottom.contains(target) || el.backstage.contains(target) || el.drawerScrim.contains(target))) return
          const { act, value } = target.dataset
          if (act === 'menu') {
            event.stopPropagation()
            openDropdownMenu(value, target)
            return
          }
          closeMenu()
          switch (act) {
            case 'tab':
              state.backstageOpen = false
              state.tab = target.dataset.xlTab
              prefs = { ...prefs, tab: state.tab, ribbonCollapsed: false }
              savePrefs(prefs)
              applyPrefs()
              renderTab()
              schedule()
              break
            case 'backstage': setBackstage(!state.backstageOpen); break
            case 'backstage-close': setBackstage(false); break
            case 'bs-new': setBackstage(false); native.newSession(); break
            case 'bs-open': setDrawer(true); break
            case 'bs-usage': setBackstage(false); native.usage(); break
            case 'bs-desktop-menu': setBackstage(false); native.desktopMenu(); break
            case 'bs-settings': setBackstage(false); native.account(); break
            case 'reset-prefs': setBackstage(false); resetAllPrefs(); break
            case 'drawer': setDrawer(!state.drawerOpen); break
            case 'drawer-close': setDrawer(false); break
            case 'new': native.newSession(); break
            case 'find': native.find(); break
            case 'right-pane': native.rightPane(); break
            case 'usage': native.usage(); break
            case 'paste': pasteIntoComposer(); break
            case 'exec-copy': try { document.execCommand('copy'); flashStatus('已复制') } catch {} break
            case 'exec-cut': try { document.execCommand('cut') } catch {} break
            case 'copy-md': setBackstage(false); copyConversationText(); break
            case 'copy-sel': copySelectionText(); break
            case 'undo': focusEditor(); try { document.execCommand('undo') } catch {} break
            case 'redo': focusEditor(); try { document.execCommand('redo') } catch {} break
            case 'clear-input': clearEditor(); flashStatus('已清空编辑栏'); break
            case 'cancel-or-stop':
              if (state.busy) native.stop()
              else { clearEditor(); flashStatus('已清空编辑栏') }
              break
            case 'insert-slash': insertIntoEditor('/'); break
            case 'insert-text': insertIntoEditor(value || ''); break
            case 'insert-table': insertIntoEditor('\n| 列1 | 列2 | 列3 |\n| --- | --- | --- |\n|  |  |  |\n'); break
            case 'insert-code': insertIntoEditor('\n```\n\n```\n'); break
            case 'md-wrap': insertIntoEditor(`${value || '**'}${value || '**'}`); break
            case 'native-add': cardEl()?.querySelector('[class*="tools"] > button')?.click(); break
            case 'formula-expand': setPref('formulaExpanded', !prefs.formulaExpanded); break
            case 'layout': setPref('width', value); break
            case 'density': setPref('density', value); break
            case 'font-grow': {
              const next = FONT_SIZES.find((s) => s > prefs.fontSize) ?? FONT_SIZES[FONT_SIZES.length - 1]
              setPref('fontSize', next)
              break
            }
            case 'font-shrink': {
              const prev = [...FONT_SIZES].reverse().find((s) => s < prefs.fontSize) ?? FONT_SIZES[0]
              setPref('fontSize', prev)
              break
            }
            case 'accent': setPref('accentStyle', value); break
            case 'cell-mode': setPref('cellMode', value); break
            case 'toggle-cell-mode': setPref('cellMode', prefs.cellMode === 'cell' ? 'reading' : 'cell'); break
            case 'toggle':
              if (value === 'cellModeToggle') setPref('cellMode', prefs.cellMode === 'cell' ? 'reading' : 'cell')
              else setPref(value, !prefs[value])
              break
            case 'ribbon': setPref('ribbonCollapsed', !prefs.ribbonCollapsed); break
            case 'zoom-in': setPref('zoom', clamp(Math.round((prefs.zoom + ZOOM_STEP) * 10) / 10, ZOOM_MIN, ZOOM_MAX)); break
            case 'zoom-out': setPref('zoom', clamp(Math.round((prefs.zoom - ZOOM_STEP) * 10) / 10, ZOOM_MIN, ZOOM_MAX)); break
            case 'zoom-reset': setPref('zoom', 1); break
            case 'jump-bottom': {
              const port = scrollEl()
              if (port) port.scrollTo({ top: port.scrollHeight, behavior: 'smooth' })
              break
            }
            case 'jump-top': {
              const port = scrollEl()
              if (port) port.scrollTo({ top: 0, behavior: 'smooth' })
              break
            }
            case 'export-md': setBackstage(false); exportConversation('md'); break
            case 'export-csv': setBackstage(false); exportConversation('csv'); break
            case 'sheet-prev': sheetList.scrollBy({ left: -180, behavior: 'smooth' }); break
            case 'sheet-next': sheetList.scrollBy({ left: 180, behavior: 'smooth' }); break
            case 'sheet': sheetRows.get(target.dataset.key)?.click(); break
            case 'addin': addinNodes[Number(value)]?.click(); break
            case 'footer-tool': footerToolNodes[Number(value)]?.click(); break
            default: break
          }
        }

        const onDocPointerDown = (event) => {
          if (!state.menuKind) return
          const target = event.target instanceof Element ? event.target : null
          if (target && (menuEl.contains(target) || target.closest('[data-act="menu"]'))) return
          closeMenu()
        }

        const onContext = (event) => {
          const tab = event.target instanceof Element ? event.target.closest('[data-act="sheet"]') : null
          const row = tab ? sheetRows.get(tab.dataset.key) : undefined
          if (!row) return
          event.preventDefault()
          row.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: event.clientX, clientY: event.clientY }))
        }

        /* Real draggable Zoom / Font-size Slider (instant 60fps grid + text rescale!) */
        let draggingZoom = false
        const applyZoomFromClientX = (clientX) => {
          const rect = zoomTrack.getBoundingClientRect()
          if (rect.width <= 0) return
          const ratio = clamp((clientX - rect.left) / rect.width, 0, 1)
          let z = ZOOM_MIN + ratio * (ZOOM_MAX - ZOOM_MIN)
          if (Math.abs(z - 1) < 0.035) z = 1
          z = Math.round(z * 20) / 20
          const next = clamp(z, ZOOM_MIN, ZOOM_MAX)
          if (next !== prefs.zoom) {
            prefs = { ...prefs, zoom: next }
            savePrefs(prefs)
            applyPrefs()
            syncSheet()
            syncGrid()
            syncFlow()
            syncSelection(true)
            schedule()
          }
        }
        const onZoomDown = (event) => {
          if (event.button !== 0) return
          draggingZoom = true
          applyZoomFromClientX(event.clientX)
          event.preventDefault()
        }

        /* Blank-cell Excel range drag selection (B2:E6) */
        let dragAnchor = null
        let didRangeDrag = false
        const cellAtPoint = (clientX, clientY) => {
          const geo = state.geo
          if (!geo) return null
          return {
            col: clamp(Math.floor((clientX - geo.left) / state.colW) + 1, 1, 16384),
            row: Math.max(1, Math.floor((clientY - geo.top + geo.scrollTop) / state.rowH) + 1),
          }
        }
        const onSheetPointerDown = (event) => {
          if (event.button !== 0 || !(event.target instanceof Element) || !state.geo) return
          const port = scrollEl()
          if (!port || !port.contains(event.target)) return
          if (event.target.closest('[data-chat-flow-kind], [data-composer-seat], ' + INTERACTIVE)) return
          const cell = cellAtPoint(event.clientX, event.clientY)
          if (!cell) return
          dragAnchor = cell
          didRangeDrag = false
          select({ c0: cell.col, c1: cell.col, r0: cell.row, r1: cell.row, chars: 0, text: '' })
        }

        const onPointerMove = (event) => {
          if (draggingZoom) {
            applyZoomFromClientX(event.clientX)
          } else if (draggingHScroll) {
            applyHScrollFromClientX(event.clientX)
          } else if (dragAnchor) {
            const cur = cellAtPoint(event.clientX, event.clientY)
            if (cur && (cur.col !== dragAnchor.col || cur.row !== dragAnchor.row)) {
              didRangeDrag = true
              select({
                c0: Math.min(dragAnchor.col, cur.col),
                c1: Math.max(dragAnchor.col, cur.col),
                r0: Math.min(dragAnchor.row, cur.row),
                r1: Math.max(dragAnchor.row, cur.row),
                chars: 0,
                text: '',
              })
            }
          }
        }
        const onPointerUp = () => {
          draggingZoom = false
          draggingHScroll = false
          dragAnchor = null
        }

        /* Ctrl + Wheel smooth worksheet zoom (exact Excel muscle memory) */
        const onSheetWheel = (event) => {
          if (!event.ctrlKey) return
          const port = scrollEl()
          if (!port || !(event.target instanceof Node) || !port.contains(event.target)) return
          event.preventDefault()
          const dir = event.deltaY < 0 ? 1 : -1
          const next = clamp(Math.round((prefs.zoom + dir * ZOOM_STEP) * 10) / 10, ZOOM_MIN, ZOOM_MAX)
          if (next !== prefs.zoom) {
            setPref('zoom', next)
            flashStatus(`显示比例：${Math.round(next * 100)}%`)
          }
        }

        /* Clickable Column Headers, Row Numbers & ◢ Select-All Corner */
        const onHeaderClick = (event) => {
          const target = event.target instanceof Element ? event.target : null
          if (!target) return
          closeMenu()
          if (target.closest('[data-act="select-all"]')) {
            const r0 = Math.max(1, state.rowOffset + 1)
            select({ c0: 1, c1: Math.max(1, state.colCount - 1), r0, r1: r0 + Math.max(1, state.rowCount - 2), chars: 0, text: '' })
            return
          }
          const colEl = target.closest('.xl-col')
          if (colEl) {
            const col = Number(colEl.dataset.col) || 1
            const r0 = Math.max(1, state.rowOffset + 1)
            select({ c0: col, c1: col, r0, r1: r0 + Math.max(1, state.rowCount - 2), chars: 0, text: '' })
            return
          }
          const rowEl = target.closest('.xl-row')
          if (rowEl) {
            const row = Number(rowEl.textContent) || 1
            select({ c0: 1, c1: Math.max(1, state.colCount - 1), r0: row, r1: row, chars: 0, text: '' })
          }
        }

        /* Real clickable/draggable Horizontal Scrollbar */
        let draggingHScroll = false
        const applyHScrollFromClientX = (clientX) => {
          const rect = hTrack.getBoundingClientRect()
          const range = sheetList.scrollWidth - sheetList.clientWidth
          if (rect.width <= 0 || range <= 0) return
          const ratio = clamp((clientX - rect.left) / rect.width, 0, 1)
          sheetList.scrollLeft = ratio * range
          syncHscroll()
        }
        const onHScrollDown = (event) => {
          if (event.button !== 0) return
          draggingHScroll = true
          applyHScrollFromClientX(event.clientX)
          event.preventDefault()
        }

        const onKeyDown = (event) => {
          if (event.key === 'Escape') {
            if (state.menuKind) { closeMenu(); return }
            if (state.backstageOpen) { setBackstage(false); return }
            if (state.drawerOpen) { setDrawer(false); return }
          }
          if (event.altKey && (event.key === 'q' || event.key === 'Q')) {
            event.preventDefault()
            native.find()
            return
          }
          /* Excel's iconic F2 shortcut focuses the Formula Bar editor from anywhere! */
          if (event.key === 'F2' && !event.ctrlKey && !event.altKey && !event.metaKey) {
            const active = doc.activeElement
            if (!active || !active.closest?.('[role="dialog"]')) {
              event.preventDefault()
              focusEditor()
            }
            return
          }
          /* Excel worksheet Arrow / Shift+Arrow cell navigation when not editing text */
          if (!event.ctrlKey && !event.altKey && !event.metaKey
            && (event.key === 'ArrowUp' || event.key === 'ArrowDown' || event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
            const active = doc.activeElement
            const isEditable = active && active !== doc.body && (
              active.isContentEditable
              || /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(active.tagName)
              || active.closest?.('[contenteditable="true"], [role="dialog"], [role="menu"], [role="listbox"], .xl-menu')
            )
            if (!isEditable && !state.menuKind && !state.backstageOpen && !state.drawerOpen && state.geo) {
              event.preventDefault()
              const dc = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
              const dr = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
              if (event.shiftKey) {
                select({
                  c0: state.sel.c0,
                  c1: clamp(state.sel.c1 + dc, state.sel.c0, 16384),
                  r0: state.sel.r0,
                  r1: Math.max(state.sel.r0, state.sel.r1 + dr),
                  chars: 0,
                  text: '',
                })
              } else {
                const nc = clamp(state.sel.c0 + dc, 1, 16384)
                const nr = Math.max(1, state.sel.r0 + dr)
                select({ c0: nc, c1: nc, r0: nr, r1: nr, chars: 0, text: '' })
              }
            }
          }
        }

        const INTERACTIVE = ['a', 'button', 'input', 'textarea', 'select', 'summary', '[contenteditable="true"]', '[role="button"]', '[role="tab"]',
          '[role="menuitem"]', '[role="link"]', '[role="checkbox"]', '[role="radio"]', '[role="textbox"]', '[role="switch"]', 'pre', 'svg'].join(',')
        const onSheetClick = (event) => {
          if (event.button !== 0 || !(event.target instanceof Element) || !state.geo) return
          const port = scrollEl()
          if (!port || !port.contains(event.target) || event.target.closest('[data-composer-seat]')) return
          const block = event.target.closest('[data-chat-flow-kind]')
          if (event.target.closest(INTERACTIVE) || (block && event.target.closest('[class*="actions"], [class*="toolbar"], [class*="collapse"]'))) return
          const selection = window.getSelection?.()
          if (selection && !selection.isCollapsed) return
          if (didRangeDrag) {
            didRangeDrag = false
            return
          }
          const geo = state.geo
          const colW = state.colW
          const rowH = state.rowH
          if (block) {
            const box = block.getBoundingClientRect()
            const txt = (block.innerText || block.textContent || '').trim()
            select({
              c0: Math.max(1, Math.round((box.left - geo.left) / colW) + 1),
              c1: Math.max(1, Math.round((box.right - geo.left) / colW)),
              r0: Math.max(1, Math.round((box.top - geo.top + geo.scrollTop) / rowH) + 1),
              r1: Math.max(1, Math.round((box.bottom - geo.top + geo.scrollTop) / rowH)),
              chars: txt.length,
              text: txt,
            })
            return
          }
          const col = clamp(Math.floor((event.clientX - geo.left) / colW) + 1, 1, 16384)
          const row = Math.max(1, Math.floor((event.clientY - geo.top + geo.scrollTop) / rowH) + 1)
          select({ c0: col, c1: col, r0: row, r1: row, chars: 0, text: '' })
        }

        const onSheetDblClick = (event) => {
          if (!(event.target instanceof Element)) return
          const port = scrollEl()
          if (!port || !port.contains(event.target)) return
          if (event.target.closest('[data-chat-flow-kind], [data-composer-seat], button, a, input')) return
          focusEditor()
        }

        const onRootClick = (event) => {
          if (state.drawerOpen && event.target instanceof Element && event.target.closest('[data-sidebar-toggle]')) {
            event.preventDefault()
            event.stopPropagation()
            setDrawer(false)
            return
          }
          onSheetClick(event)
        }

        /* 120fps dedicated lightweight scroll fast-path (~0.1ms per frame; zero dock scans!) */
        let scrollFrame = 0
        const scrollSync = () => {
          scrollFrame = 0
          if (disposed) return
          const port = scrollEl()
          if (!port || !state.geo) return
          state.geo.scrollTop = port.scrollTop
          syncGrid()
          syncRowLabels()
          syncSelection()
        }
        const onScroll = (event) => {
          if (event.target !== scrollEl()) return
          if (state.menuKind) closeMenu()
          if (!scrollFrame) scrollFrame = requestAnimationFrame(scrollSync)
        }

        const onVisibility = () => {
          if (doc.visibilityState === 'hidden') {
            cancelAnimationFrame(frame)
            cancelAnimationFrame(scrollFrame)
            clearTimeout(timer)
            scheduled = false
            scrollFrame = 0
          } else {
            schedule()
          }
        }

        function select(range) {
          state.sel = range
          syncSelection(true)
        }

        /* ---------- docking & 6-phase batched layout (R5 compliant) ---------- */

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
              if (def.id === 'composer' || def.id === 'queue') resizer.unobserve(dock.node)
              docks.delete(def.id)
              dock = undefined
            }
            if (node && !dock) {
              docks.set(def.id, { ...def, node, parked: false })
              node.setAttribute('data-xl-dock', def.id)
              ensureAboveChrome(node)
              if (def.id === 'composer' || def.id === 'queue') resizer.observe(node)
            }
          }
          bookGroup.hidden = !(docks.has('workspace') || docks.has('preset'))
          modeGroup.hidden = !docks.has('mode')
          modelGroup.hidden = !docks.has('models')
          queueStrip.hidden = !docks.has('queue')
          el.bottom.classList.toggle('has-native-views', Boolean(docks.get('views') && !docks.get('views').parked))
        }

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

        function placeDocks() {
          const active = []
          const toPark = []

          for (const [id, dock] of docks) {
            const slotEl = slots.get(id)
            if (!slotEl || !slotEl.isConnected || slotEl.getClientRects().length === 0) {
              toPark.push(dock)
            } else {
              active.push({ id, dock, slotEl })
            }
          }

          for (const dock of toPark) {
            if (!dock.parked) {
              for (const prop of DOCK_PROPS) dock.node.style.removeProperty(prop)
              dock.parked = true
            }
            dock.node.setAttribute('data-xl-parked', '')
          }

          const slotWidths = active.map(({ dock, slotEl }) => (dock.fill ? slotEl.getBoundingClientRect().width : 0))
          for (let i = 0; i < active.length; i += 1) {
            const { dock } = active[i]
            dock.parked = false
            dock.node.removeAttribute('data-xl-parked')
            const s = dock.node.style
            s.setProperty('position', 'fixed', 'important')
            s.setProperty('z-index', DOCK_Z, 'important')
            s.setProperty('margin', '0', 'important')
            s.setProperty('right', 'auto', 'important')
            s.setProperty('bottom', 'auto', 'important')
            s.setProperty('top', '0px', 'important')
            s.setProperty('left', '0px', 'important')
            if (dock.fill) s.setProperty('width', `${slotWidths[i]}px`, 'important')
            else if (dock.maxWidth) s.setProperty('width', `${dock.maxWidth}px`, 'important')
            else if (dock.hug) s.setProperty('width', 'max-content', 'important')
            else s.removeProperty('width')
          }

          const intrinsicWidths = active.map(({ dock }) => {
            if (dock.fill) return 0
            if (dock.maxWidth) return dock.maxWidth
            return Math.ceil(dock.node.getBoundingClientRect().width)
          })
          for (let i = 0; i < active.length; i += 1) {
            if (!active[i].dock.fill) active[i].slotEl.style.width = `${intrinsicWidths[i]}px`
          }

          const measurements = active.map(({ dock, slotEl }) => ({
            dock,
            box: slotEl.getBoundingClientRect(),
            size: dock.node.getBoundingClientRect(),
            origin: blockOrigin(dock),
          }))

          const placedCoords = []
          for (const m of measurements) {
            const left = m.box.left + (m.dock.fill ? 0 : Math.round((m.box.width - m.size.width) / 2))
            const top = m.box.top + (m.dock.fill ? 0 : Math.round((m.box.height - m.size.height) / 2))
            m.targetLeft = left
            m.targetTop = top
            m.dock.node.style.setProperty('left', `${left - (m.origin?.x ?? 0)}px`, 'important')
            m.dock.node.style.setProperty('top', `${top - (m.origin?.y ?? 0)}px`, 'important')
            placedCoords.push(`${Math.round(left)},${Math.round(top)}`)
          }

          const retries = []
          for (const m of measurements) {
            const actual = m.dock.node.getBoundingClientRect()
            if (Math.abs(actual.left - m.targetLeft) > 1.5 || Math.abs(actual.top - m.targetTop) > 1.5) {
              m.dock.cb = undefined
              retries.push({ m, origin: blockOrigin(m.dock) })
            }
          }
          for (const { m, origin } of retries) {
            m.dock.node.style.setProperty('left', `${m.targetLeft - (origin?.x ?? 0)}px`, 'important')
            m.dock.node.style.setProperty('top', `${m.targetTop - (origin?.y ?? 0)}px`, 'important')
          }

          el.top.classList.toggle('no-composer', !docks.get('composer') || docks.get('composer').parked)
          el.bottom.classList.toggle('has-native-views', Boolean(docks.get('views') && !docks.get('views').parked))

          const topH = Math.round(el.top.getBoundingClientRect().height)
          const botH = Math.round(el.bottom.getBoundingClientRect().height)
          const signature = `${topH}x${botH}|${placedCoords.join(';')}|${[...docks.values()].map((d) => `${d.id}${d.parked ? 'p' : ''}`).join(',')}`
          const moved = signature !== state.dockSig
          state.dockSig = signature
          return moved
        }

        function syncPlatform() {
          const isWinTitle = html.hasAttribute('data-windows-titlebar')
          const isFullscreen = html.hasAttribute('data-fullscreen')
          const isDarwin = html.dataset.platform === 'darwin'
          let wcoRight = 0
          let wcoLeft = 0
          let titleH = 34
          if (isWinTitle && !isFullscreen) {
            const winH = parseFloat(html.style.getPropertyValue('--dsh-windows-titlebar-height'))
            titleH = Number.isFinite(winH) && winH >= 34 ? Math.round(winH) : 40
            try {
              const rect = navigator.windowControlsOverlay?.visible ? navigator.windowControlsOverlay.getTitlebarAreaRect() : null
              wcoRight = rect ? Math.max(138, Math.round(html.clientWidth - rect.right)) : 140
            } catch {
              wcoRight = 140
            }
          }
          if (isDarwin && !isFullscreen) wcoLeft = 74
          bsDesktopMenuBtn.hidden = !doc.querySelector('[data-windows-menu]')
          setVar('--xl-title-h', `${titleH}px`)
          setVar('--xl-wco-right', `${wcoRight}px`)
          setVar('--xl-wco-left', `${wcoLeft}px`)
        }

        function syncShell() {
          const frame = rootEl.querySelector('[data-dsh-frame]')
          const center = rootEl.querySelector('[data-pane="conversation"]')
          const bottomRow = rootEl.querySelector('[data-shell-bottom]')
          if (!frame || !center) return false
          syncPlatform()
          const topH = Math.round(el.top.getBoundingClientRect().height)
          const bottomH = Math.round(el.bottom.getBoundingClientRect().height)
          const lift = bottomRow ? Math.round(bottomRow.getBoundingClientRect().height) : 0
          const box = center.getBoundingClientRect()
          const rightbar = rootEl.querySelector('[data-sidebar-right-panel][data-sidebar-right-open]')
            ?? rootEl.querySelector('[data-rightbar-col], [data-pane="details"]')
          const rbBox = rightbar?.getBoundingClientRect()
          const rightPaneW = rbBox && rbBox.width > 12 ? Math.round(rbBox.width) : 0
          const sheetRight = Math.max(0, Math.round(html.clientWidth - box.right), rightPaneW)
          const colHeadLive = prefs.headings ? COL_HEAD_H : 0
          setVar('--xl-frame-top', `${topH}px`)
          setVar('--xl-frame-top-total', `${topH + colHeadLive}px`)
          setVar('--xl-frame-bottom', `${bottomH + lift}px`)
          setVar('--xl-sheet-left', `${Math.max(0, Math.round(box.left))}px`)
          setVar('--xl-sheet-right', `${sheetRight}px`)
          setVar('--xl-lift', `${lift}px`)
          return true
        }

        function syncSheet() {
          const port = scrollEl()
          const portBox = port?.getBoundingClientRect()
          const frameTop = parseFloat(body.style.getPropertyValue('--xl-frame-top')) || 0
          const frameBottom = parseFloat(body.style.getPropertyValue('--xl-frame-bottom')) || 0
          const sheetLeft = parseFloat(body.style.getPropertyValue('--xl-sheet-left')) || 0
          const sheetRight = parseFloat(body.style.getPropertyValue('--xl-sheet-right')) || 0
          const offset = prefs.headings ? state.rowHeadW : 0
          const colH = prefs.headings ? COL_HEAD_H : 0
          const top = frameTop + colH
          const colW = state.colW
          const rowH = state.rowH
          state.geo = {
            left: portBox ? portBox.left : sheetLeft + offset,
            top: portBox ? portBox.top : top,
            scrollTop: port?.scrollTop ?? 0,
          }
          const cols = Math.max(1, Math.ceil((html.clientWidth - sheetLeft - sheetRight - offset) / colW) + 1)
          if (cols !== state.colCount) {
            state.colCount = cols
            colsWrap.replaceChildren(...Array.from({ length: cols }, (_, index) => h('span', { class: 'xl-col', 'data-col': index + 1 }, columnLabel(index))))
          }
          const rowsNeeded = Math.max(1, Math.ceil((html.clientHeight - top - frameBottom) / rowH) + 2)
          if (rowsNeeded !== state.rowCount) {
            state.rowCount = rowsNeeded
            state.rowOffset = -1
            el.rows.replaceChildren(...Array.from({ length: rowsNeeded }, () => h('span', { class: 'xl-row' })))
          }
          syncRowLabels()
        }

        function syncRowLabels() {
          const rowH = state.rowH
          const offset = Math.floor((state.geo?.scrollTop ?? 0) / rowH)
          if (offset === state.rowOffset) return
          state.rowOffset = offset
          const labels = el.rows.children
          for (let index = 0; index < labels.length; index += 1) {
            labels[index].textContent = String(offset + index + 1)
          }
        }

        function syncGrid() {
          const port = scrollEl()
          if (!port) return
          const rowH = state.rowH
          setVar('--xl-phase', `${-(((port.scrollTop % rowH) + rowH) % rowH)}px`)
        }

        function syncFlow() {
          const flow = rootEl.querySelector('[data-chat-flow]')
          if (!flow?.parentElement) return
          const parent = flow.parentElement
          const sheetRight = parseFloat(body.style.getPropertyValue('--xl-sheet-right')) || 0
          const colW = state.colW
          const cols = LAYOUT_COLS[prefs.width] ?? LAYOUT_COLS.standard
          const key = `${parent.clientWidth}|${Math.round(state.geo?.left ?? 0)}|${Math.round(sheetRight)}|${cols}|${colW}`
          if (key === state.flowKey && state.flowEl === flow) return
          state.flowKey = key
          state.flowEl = flow
          for (const prop of ['width', 'max-width', 'margin-left', 'margin-right']) flow.style.removeProperty(prop)
          const parentRect = parent.getBoundingClientRect()
          const parentStyle = getComputedStyle(parent)
          const origin = parentRect.left + parseFloat(parentStyle.paddingLeft)
          const rightLimit = Math.min(
            parentRect.right - parseFloat(parentStyle.paddingRight),
            html.clientWidth - sheetRight - 8,
          )
          const available = rightLimit - origin
          const fit = Math.min(cols, Math.floor(available / colW))
          if (fit < 4) return
          const natural = flow.getBoundingClientRect().left
          const snapped = state.geo ? state.geo.left + Math.max(colW, Math.round((natural - state.geo.left) / colW) * colW) : natural
          const maxLeft = state.geo ? state.geo.left + Math.max(0, Math.floor((available - fit * colW) / colW)) * colW : snapped
          const target = Math.max(origin, Math.min(snapped, maxLeft))
          const safeCols = Math.max(4, Math.min(fit, Math.floor((rightLimit - target) / colW)))
          flow.style.setProperty('width', `${safeCols * colW}px`, 'important')
          flow.style.setProperty('max-width', 'none', 'important')
          flow.style.setProperty('margin-left', `${Math.max(0, target - origin)}px`, 'important')
          flow.style.setProperty('margin-right', '0', 'important')
        }

        function syncComposerAndQueueHeights() {
          let changed = false
          const slotEl = slots.get('composer')
          const card = cardEl()
          if (!slotEl || !slotEl.getClientRects().length) {
            if (state.formulaH !== -1) {
              state.formulaH = -1
              body.style.removeProperty('--xl-composer-h')
              body.style.removeProperty('--xl-composer-inner-h')
              vars.delete('--xl-composer-h')
              vars.delete('--xl-composer-inner-h')
              changed = true
            }
          } else {
            const scrollArea = card?.querySelector('[data-input-scroll]')
            const attachArea = card?.querySelector('[data-slot="conversation.input.attachments"]')
            const parkedRow = card?.querySelector(':scope > div:last-child:not([data-input-scroll]):has([data-xl-parked])')
            const attachH = attachArea ? Math.ceil(attachArea.getBoundingClientRect().height) : 0
            const scrollH = scrollArea ? Math.ceil(scrollArea.getBoundingClientRect().height) : 22
            const parkedH = parkedRow ? Math.ceil(parkedRow.getBoundingClientRect().height) : 0
            const contentH = scrollH + attachH + parkedH + 2
            const minH = prefs.formulaExpanded ? 76 : 26
            const innerH = clamp(Math.max(minH, contentH), 26, 188)
            /* border-box on .xl-formula: totalH = innerH + 5px top + 4px bottom + 1px border */
            const totalH = innerH + 10
            if (totalH !== state.formulaH) {
              state.formulaH = totalH
              setVar('--xl-composer-h', `${totalH}px`)
              setVar('--xl-composer-inner-h', `${innerH}px`)
              changed = true
            }
          }
          const qDock = docks.get('queue')
          const qH = qDock && !qDock.parked ? Math.max(24, Math.ceil(qDock.node.getBoundingClientRect().height) + 4) : 0
          if (qH !== state.queueH) {
            state.queueH = qH
            setVar('--xl-queue-h', `${qH}px`)
            changed = true
          }
          return changed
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
          const fallbackTitle = state.title || t.workbook
          const signature = sheets
            ? sheets.map((s) => `${s.key}:${s.selected ? 1 : 0}:${s.title}`).join('|')
            : `__fallback__:${fallbackTitle}`
          if (signature === state.sheetsSig) return
          state.sheetsSig = signature
          sheetRows.clear()
          if (!sheets) {
            sheetList.replaceChildren(h('button', {
              type: 'button',
              class: 'xl-sheet is-active',
              role: 'tab',
              'data-act': 'drawer',
              'aria-selected': 'true',
              title: `${fallbackTitle}（点击打开工作区导航）`,
            }, h('span', { class: 'xl-sheet-name' }, fallbackTitle)))
            syncHscroll()
            return
          }
          sheetList.replaceChildren(...sheets.map((sheet) => {
            sheetRows.set(sheet.key, sheet.row)
            return h('button', {
              type: 'button',
              class: `xl-sheet${sheet.selected ? ' is-active' : ''}`,
              role: 'tab',
              'data-act': 'sheet',
              'data-key': sheet.key,
              'aria-selected': String(sheet.selected),
              title: sheet.title,
            }, h('span', { class: 'xl-sheet-name' }, sheet.title))
          }))
          sheetList.querySelector('.is-active')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
          syncHscroll()
        }

        function syncHscroll() {
          const thumb = hTrack.querySelector('.xl-hthumb')
          if (!thumb) return
          const range = sheetList.scrollWidth - sheetList.clientWidth
          if (range <= 1) {
            thumb.style.width = '58%'
            thumb.style.left = '0%'
            return
          }
          const width = clamp((sheetList.clientWidth / sheetList.scrollWidth) * 100, 14, 82)
          thumb.style.width = `${width}%`
          thumb.style.left = `${(sheetList.scrollLeft / range) * (100 - width)}%`
        }

        function syncHeroBrand() {
          const headline = rootEl.querySelector('[data-phase="hero"] [class*="headline"]')
          if (headline && !headline.hasAttribute('data-xl-hero-brand')) {
            headline.setAttribute('data-xl-hero-brand', '')
          }
        }

        function syncTitle() {
          syncHeroBrand()
          const title = hero()
            ? t.workbook
            : headerEl()?.querySelector('nav [class*="crumbCurrent"]')?.textContent.trim() || t.workbook
          if (title === state.title) return
          state.title = title
          docTitle.textContent = title
          docTitle.title = title
          doc.title = `${title} - ${t.app}`
        }

        function syncStatus() {
          const busy = Boolean(cardEl()?.querySelector('button[aria-label*="停止"], button[aria-label*="Stop"]'))
          if (busy !== state.busy) {
            state.busy = busy
            if (!toastTimer) statusText.textContent = busy ? t.busy : t.ready
            cancelBtn.classList.toggle('is-busy', busy)
          }
        }

        function syncUsage() {
          const card = rootEl.querySelector('[data-dsh-usage-foot-card]')
          if (!card) {
            if (state.usageSig !== '') {
              state.usageSig = ''
              usageBtn.hidden = true
            }
            return
          }
          const raw = (card.textContent || '').replace(/\s+/g, ' ').trim()
          const costMatch = raw.match(/(今日消费|Today)[^¥$]*([¥$]\s?[\d.,]+)/i)
          const balMatch = raw.match(/(Account|余额|Balance)[^¥$]*([¥$]\s?[\d.,]+)/i)
          const summary = costMatch && balMatch
            ? `今日 ${costMatch[2].replace(/\s+/g, '')} · 余额 ${balMatch[2].replace(/\s+/g, '')}`
            : costMatch
              ? `今日 ${costMatch[2].replace(/\s+/g, '')}`
              : raw.slice(0, 26)
          if (summary === state.usageSig) return
          state.usageSig = summary
          usageBtn.textContent = summary
          usageBtn.hidden = !summary
        }

        function syncAddins() {
          if (state.tab !== 'addins') return
          const signature = queryAddinButtons().map((item) => item.label).join('|')
          if (signature === state.addinsSig) return
          state.addinsSig = signature
          renderTab()
        }

        function syncSelection(force = false) {
          const { sel, geo } = state
          if (!geo) return
          const colW = state.colW
          const rowH = state.rowH
          const name = sel.c0 === sel.c1 && sel.r0 === sel.r1
            ? `${columnLabel(sel.c0 - 1)}${sel.r0}`
            : `${columnLabel(sel.c0 - 1)}${sel.r0}:${columnLabel(sel.c1 - 1)}${sel.r1}`
          if (nameText.textContent !== name) nameText.textContent = name

          const style = el.selection.style
          style.left = `${(sel.c0 - 1) * colW}px`
          style.top = `${(sel.r0 - 1) * rowH - geo.scrollTop}px`
          style.width = `${(sel.c1 - sel.c0 + 1) * colW}px`
          style.height = `${(sel.r1 - sel.r0 + 1) * rowH}px`
          el.selection.classList.toggle('is-range', sel.c1 > sel.c0 || sel.r1 > sel.r0)

          const rowSpan = sel.r1 - sel.r0 + 1
          selSummary.textContent = sel.chars > 0
            ? `行数: ${rowSpan}　字符数: ${sel.chars}`
            : (rowSpan > 1 || sel.c1 > sel.c0 ? `计数: ${rowSpan}×${sel.c1 - sel.c0 + 1}` : '')

          if (force) {
            const cols = colsWrap.children
            for (let index = 0; index < cols.length; index += 1) {
              cols[index].classList.toggle('is-active', index + 1 >= sel.c0 && index + 1 <= sel.c1)
            }
          }
          const rowsNodes = el.rows.children
          for (let index = 0; index < rowsNodes.length; index += 1) {
            const rowNumber = state.rowOffset + index + 1
            rowsNodes[index].classList.toggle('is-active', rowNumber >= sel.r0 && rowNumber <= sel.r1)
          }
        }

        /* ---------- single rAF + timer scheduler (R3 compliant) ---------- */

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
            if (syncComposerAndQueueHeights() && syncShell()) {
              syncSheet()
              moved = placeDocks() || moved
            }
            syncSheets()
            syncTitle()
            syncStatus()
            syncUsage()
            syncAddins()
            syncSelection(true)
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

        const observer = new MutationObserver((records) => {
          for (const rec of records) {
            const target = rec.target instanceof Element ? rec.target : rec.target?.parentElement
            if (target?.closest?.('[data-streaming="true"]')) continue
            schedule()
            return
          }
        })

        /* ---------- wire up & symmetric cleanup (R6 compliant) ---------- */

        body.setAttribute('data-xl-workbook', '')
        applyPrefs()
        renderTab()
        el.top.addEventListener('click', onClick)
        el.bottom.addEventListener('click', onClick)
        el.backstage.addEventListener('click', onClick)
        el.drawerScrim.addEventListener('click', onClick)
        el.colhead.addEventListener('click', onHeaderClick)
        el.rowhead.addEventListener('click', onHeaderClick)
        sheetList.addEventListener('contextmenu', onContext)
        sheetList.addEventListener('scroll', syncHscroll, { passive: true })
        zoomTrack.addEventListener('pointerdown', onZoomDown)
        hTrack.addEventListener('pointerdown', onHScrollDown)
        window.addEventListener('pointermove', onPointerMove)
        window.addEventListener('pointerup', onPointerUp)
        window.addEventListener('keydown', onKeyDown)
        window.addEventListener('resize', schedule)
        doc.addEventListener('pointerdown', onDocPointerDown)
        doc.addEventListener('visibilitychange', onVisibility)
        rootEl.addEventListener('click', onRootClick, { capture: true })
        rootEl.addEventListener('pointerdown', onSheetPointerDown)
        rootEl.addEventListener('dblclick', onSheetDblClick)
        rootEl.addEventListener('wheel', onSheetWheel, { passive: false })
        rootEl.addEventListener('scroll', onScroll, { capture: true, passive: true })

        observer.observe(rootEl, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['aria-selected', 'data-phase', 'data-row-key', 'hidden', 'data-sidebar-collapsed', 'data-sidebar-right-open'],
        })
        for (const node of [el.top, el.bottom, ...rootEl.querySelectorAll('[data-dsh-frame], [data-pane="conversation"], [data-rightbar-col], [data-sidebar-right-panel], [data-conversation-scroll], [data-shell-bottom]')]) {
          resizer.observe(node)
        }

        disposers.push(() => {
          observer.disconnect()
          resizer.disconnect()
          cancelAnimationFrame(frame)
          cancelAnimationFrame(scrollFrame)
          clearTimeout(timer)
          clearTimeout(toastTimer)
          el.top.removeEventListener('click', onClick)
          el.bottom.removeEventListener('click', onClick)
          el.backstage.removeEventListener('click', onClick)
          el.drawerScrim.removeEventListener('click', onClick)
          el.colhead.removeEventListener('click', onHeaderClick)
          el.rowhead.removeEventListener('click', onHeaderClick)
          sheetList.removeEventListener('contextmenu', onContext)
          sheetList.removeEventListener('scroll', syncHscroll)
          zoomTrack.removeEventListener('pointerdown', onZoomDown)
          hTrack.removeEventListener('pointerdown', onHScrollDown)
          window.removeEventListener('pointermove', onPointerMove)
          window.removeEventListener('pointerup', onPointerUp)
          window.removeEventListener('keydown', onKeyDown)
          window.removeEventListener('resize', schedule)
          doc.removeEventListener('pointerdown', onDocPointerDown)
          doc.removeEventListener('visibilitychange', onVisibility)
          rootEl.removeEventListener('click', onRootClick, { capture: true })
          rootEl.removeEventListener('pointerdown', onSheetPointerDown)
          rootEl.removeEventListener('dblclick', onSheetDblClick)
          rootEl.removeEventListener('wheel', onSheetWheel)
          rootEl.removeEventListener('scroll', onScroll, { capture: true })
          for (const node of rootEl.querySelectorAll('[data-xl-hero-brand]')) node.removeAttribute('data-xl-hero-brand')
          for (const dock of docks.values()) undock(dock.node)
          for (const [owner, saved] of raised) {
            if (saved.position) owner.style.setProperty('position', saved.position)
            else owner.style.removeProperty('position')
            if (saved.z) owner.style.setProperty('z-index', saved.z)
            else owner.style.removeProperty('z-index')
          }
          if (state.flowEl) {
            for (const prop of ['width', 'max-width', 'margin-left', 'margin-right']) {
              state.flowEl.style.removeProperty(prop)
            }
          }
          for (const slotEl of slots.values()) slotEl.style.removeProperty('width')
          for (const name of vars) {
            if (savedVars.has(name)) {
              const prev = savedVars.get(name)
              if (prev) body.style.setProperty(name, prev)
              else body.style.removeProperty(name)
            } else {
              body.style.removeProperty(name)
            }
          }
          for (const name of [
            'data-xl-workbook', 'data-xl-grid', 'data-xl-headings', 'data-xl-formula',
            'data-xl-formula-expand', 'data-xl-ribbon', 'data-xl-drawer', 'data-xl-cell-mode',
            'data-xl-accent', 'data-xl-clean', 'data-xl-comment', 'data-xl-actions', 'data-xl-wrap',
          ]) body.removeAttribute(name)
          doc.title = originalDocTitle
        })

        const cleanup = () => {
          disposed = true
          for (const dispose of disposers.splice(0).reverse()) {
            try { dispose() } catch { /* ignore */ }
          }
        }
        window.__deepcelWorkbook = { state, docks, slots, layout, schedule, setDrawer, closeMenu, dispose: cleanup, version: 3.2 }
        disposers.push(() => {
          if (window.__deepcelWorkbook?.layout === layout) delete window.__deepcelWorkbook
        })
        schedule()
      }
    },
  }
}
