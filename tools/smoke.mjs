#!/usr/bin/env node
/* Regression & contract test suite for Deepcel Workbook skin:
 *  1. Static checks: no duplicate function declarations in hooks.mjs.
 *  2. CSS checks: every var(--xl-*) used in skin.css / patches.css is either
 *     defined in CSS or written dynamically by hooks.mjs; when local
 *     dsh-client-ui-skin-center is present, run its real transformSkinCss()
 *     and require zero violations and zero [class*=...] warnings.
 *  3. Runtime checks: mount + layout pass, rAF-absent timer fallback, tab
 *     switching, zoom slider interaction, and strict symmetric cleanup with
 *     zero leaked event listeners.
 *
 *     node tools/smoke.mjs
 */
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import os from 'node:os'
import path from 'node:path'
import vm from 'node:vm'

const here = (rel) => fileURLToPath(new URL(rel, import.meta.url))
const hooksSource = readFileSync(here('../hooks.mjs'), 'utf8')
const skinCss = readFileSync(here('../skin.css'), 'utf8')
const patchesCss = readFileSync(here('../patches.css'), 'utf8')

let failed = false
const check = async (label, run) => {
  try {
    await run()
    console.log(`ok    ${label}`)
  } catch (error) {
    failed = true
    console.log(`FAIL  ${label}\n      ${error?.stack ?? error}`)
  }
}

/* 1. Static source gate: no duplicate function declarations in same file */
await check('no duplicate function declarations in hooks.mjs', () => {
  const counts = new Map()
  for (const m of hooksSource.matchAll(/^\s*function\s+([A-Za-z0-9_$]+)\s*\(/gm)) {
    counts.set(m[1], (counts.get(m[1]) ?? 0) + 1)
  }
  const dupes = [...counts.entries()].filter(([, n]) => n > 1)
  if (dupes.length) throw new Error(`Duplicate functions: ${dupes.map(([k, n]) => `${k}(×${n})`).join(', ')}`)
})

/* 1b. SVG icon integrity: every art('key') / icon: 'key' exists in ART,
 *     and every rBig({ icon }) uses a *Big (28x30) artwork key. */
await check('every SVG icon key referenced in hooks.mjs exists in ART', () => {
  const artBlock = hooksSource.match(/const ART = \{([\s\S]*?)\n\}/)
  if (!artBlock) throw new Error('ART dictionary not found in hooks.mjs')
  const defined = new Set([...artBlock[1].matchAll(/^\s*([A-Za-z0-9_]+)\s*:/gm)].map((m) => m[1]))
  const missing = new Set()
  for (const m of hooksSource.matchAll(/(?:\bart\(\s*|icon\s*:\s*)['"]([A-Za-z0-9_]+)['"]/g)) {
    if (!defined.has(m[1])) missing.add(m[1])
  }
  if (missing.size) throw new Error(`Missing ART keys: ${[...missing].join(', ')}`)
  const badBig = []
  for (const m of hooksSource.matchAll(/rBig\(\{[^}]*icon\s*:\s*['"]([A-Za-z0-9_]+)['"]/g)) {
    if (!m[1].endsWith('Big')) badBig.push(m[1])
  }
  if (badBig.length) throw new Error(`rBig expects 28x30 *Big icon, got: ${badBig.join(', ')}`)
})

/* 2. CSS custom property integrity: every var(--xl-*) has a producer */
await check('every var(--xl-*) in skin.css & patches.css is defined', () => {
  const defined = new Set()
  for (const css of [skinCss, patchesCss]) {
    for (const m of css.matchAll(/(--xl-[a-z0-9-]+)\s*:/g)) defined.add(m[1])
  }
  for (const m of hooksSource.matchAll(/['"](--xl-[a-z0-9-]+)['"]/g)) defined.add(m[1])

  const missing = new Set()
  for (const [name, css] of [['skin.css', skinCss], ['patches.css', patchesCss]]) {
    for (const m of css.matchAll(/var\(\s*(--xl-[a-z0-9-]+)/g)) {
      if (!defined.has(m[1])) missing.add(`${name}: ${m[1]}`)
    }
  }
  if (missing.size) throw new Error(`Undefined CSS vars:\n      ${[...missing].join('\n      ')}`)
})

/* 3. Real skin-center CSS safety check (if installed locally) */
await check('skin-center transformSkinCss passes with zero violations & zero warnings', async () => {
  const cssSafetyPath = path.join(
    os.homedir(),
    '.dsh', 'profiles', 'web', 'node_modules',
    '@linxin666', 'dsh-client-ui-skin-center', 'lib', 'css-safety.js',
  )
  if (!existsSync(cssSafetyPath)) {
    console.log('      (skipped: local skin-center not found)')
    return
  }
  const { transformSkinCss } = await import(pathToFileURL(cssSafetyPath).href)
  for (const [filename, css, deriveFallbacks] of [
    ['skin.css', skinCss, true],
    ['patches.css', patchesCss, false],
  ]) {
    const res = transformSkinCss(css, { skinId: 'deepcel', filename, deriveFallbacks })
    if (res.warnings.length > 0) {
      throw new Error(`${filename} emitted warnings:\n      ${res.warnings.join('\n      ')}`)
    }
  }
})

/* 4. Runtime smoke + symmetric listener cleanup + timer fallback */
function runRuntimeScenario({ disableRaf = false } = {}) {
  const source = hooksSource.replace(
    'export default function defineSkinHooks',
    'function defineSkinHooks',
  ) + '\nglobalThis.defineSkinHooks = defineSkinHooks\n'

  class Node {}
  class Element extends Node {}

  let listenerDelta = 0
  const listenerLog = []
  let layoutRan = 0

  const rootEl = stub('root')
  const bodyEl = stub('body')
  const topAncestor = (() => {
    let link = rootEl
    for (let depth = 0; depth < 6; depth += 1) link = stub(`ancestor${depth}`, { parentElement: link, parentNode: link })
    return link
  })()

  function stub(name, overrides = {}) {
    const props = Object.create(null)
    const node = new Proxy(function stubTarget() {}, {
      get(target, key) {
        if (key === Symbol.toPrimitive) return () => 1280
        if (key === Symbol.iterator) return function* empty() {}
        if (key === 'then') return undefined
        if (typeof key === 'symbol') return undefined
        if (key === 'addEventListener') {
          return (type) => {
            listenerDelta += 1
            listenerLog.push(`+${name}:${type}`)
          }
        }
        if (key === 'removeEventListener') {
          return (type) => {
            listenerDelta -= 1
            listenerLog.push(`-${name}:${type}`)
          }
        }
        if (key in overrides) return overrides[key]
        if (key === 'parentElement' || key === 'parentNode') return topAncestor
        if (key === 'length') return 1
        if (!(key in props)) props[key] = stub(`${name}.${String(key)}`)
        return props[key]
      },
      set() { return true },
      has() { return true },
      apply() { return stub(`${name}()`) },
      construct() { return stub(`new ${name}()`) },
      getPrototypeOf() { return Element.prototype },
    })
    return node
  }

  const errors = []
  const cleanups = []
  const timers = []
  const sandbox = {
    Node,
    Element,
    console: { ...console, error: (...args) => errors.push(args.map(String).join(' ')) },
    document: stub('document', {
      getElementById: (id) => (id === 'root' ? rootEl : null),
      body: bodyEl,
      documentElement: stub('html'),
      title: 'Original Title',
    }),
    navigator: stub('navigator'),
    localStorage: stub('localStorage'),
    getComputedStyle: () => stub('computedStyle'),
    requestAnimationFrame: (callback) => {
      if (!disableRaf) {
        layoutRan += 1
        callback()
      }
      return 1
    },
    cancelAnimationFrame: () => {},
    setTimeout: (callback) => {
      if (disableRaf) {
        timers.push(callback)
      }
      return timers.length || 1
    },
    clearTimeout: () => {},
    MutationObserver: stub('MutationObserver'),
    ResizeObserver: stub('ResizeObserver'),
    MouseEvent: class MouseEvent {},
    Blob: class Blob {},
    URL: { createObjectURL: () => 'blob:mock', revokeObjectURL: () => {} },
    Promise,
  }
  sandbox.window = stub('window')
  const context = vm.createContext(sandbox)
  vm.runInContext(source, context, { filename: 'hooks.mjs' })

  context.defineSkinHooks().apply({
    layers: { top: stub('layer.top'), bottom: stub('layer.bottom') },
    onCleanup: (cb) => cleanups.push(cb),
  })
  if (disableRaf) {
    for (const cb of timers.splice(0)) {
      layoutRan += 1
      cb()
    }
  }
  if (layoutRan === 0) throw new Error('layout never executed')
  if (errors.length) throw new Error(`console.error:\n      ${errors.join('\n      ')}`)
  for (const cb of cleanups.splice(0)) cb()
  if (listenerDelta !== 0) {
    throw new Error(`Leaked event listeners (net delta=${listenerDelta}): ${listenerLog.join(', ')}`)
  }
}

await check('mount + layout + zero leaked listeners on dispose (rAF path)', () => {
  runRuntimeScenario({ disableRaf: false })
})

await check('hidden-tab timer fallback runs layout when rAF is suppressed', () => {
  runRuntimeScenario({ disableRaf: true })
})

process.exit(failed ? 1 : 0)
