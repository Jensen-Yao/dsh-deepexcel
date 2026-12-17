#!/usr/bin/env node
/* Static checks cannot see runtime mistakes such as an undefined variable in
   a layout pass, and the skin-center only reports them as a rejected promise.
   This smoke test runs hooks.mjs against a permissive fake DOM: every lookup
   succeeds, animation frames and timers fire synchronously, so mount, a full
   layout pass and cleanup all execute. Any thrown error or console.error is a
   failure.
 *
 *     node tools/smoke.mjs
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const here = (path) => fileURLToPath(new URL(path, import.meta.url))
const source = readFileSync(here('../hooks.mjs'), 'utf8').replace(
  'export default function defineSkinHooks',
  'function defineSkinHooks',
) + '\nglobalThis.defineSkinHooks = defineSkinHooks\n'

class Node {}
class Element extends Node {}

/* Stubs coerce to 1280 so size arithmetic behaves like a 1280px viewport.
   Every node shares one short ancestor chain that ends at the app root, so
   "walk up to #root" loops terminate the way they do in a real document. */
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
      if (key in overrides) return overrides[key]
      if (key === 'parentElement' || key === 'parentNode') return topAncestor
      if (key === 'length') return 1
      if (!(key in props)) props[key] = stub(`${name}.${String(key)}`)
      return props[key]
    },
    set() {
      return true
    },
    has() {
      return true
    },
    apply() {
      return stub(`${name}()`)
    },
    construct() {
      return stub(`new ${name}()`)
    },
    getPrototypeOf() {
      return Element.prototype
    },
  })
  return node
}

const errors = []
const cleanups = []
const sandbox = {
  Node,
  Element,
  console: { ...console, error: (...args) => errors.push(args.map(String).join(' ')) },
  document: stub('document', {
    getElementById: (id) => (id === 'root' ? rootEl : null),
    body: bodyEl,
    documentElement: stub('html'),
  }),
  navigator: stub('navigator'),
  localStorage: stub('localStorage'),
  getComputedStyle: () => stub('computedStyle'),
  requestAnimationFrame: (callback) => {
    callback()
    return 1
  },
  cancelAnimationFrame: () => {},
  setTimeout: (callback) => {
    callback()
    return 1
  },
  clearTimeout: () => {},
  MutationObserver: stub('MutationObserver'),
  ResizeObserver: stub('ResizeObserver'),
  MouseEvent: class MouseEvent {},
  Promise,
}
sandbox.window = stub('window')
const context = vm.createContext(sandbox)
vm.runInContext(source, context, { filename: 'hooks.mjs' })

let failed = false
const check = (label, run) => {
  try {
    run()
    console.log(`ok    ${label}`)
  } catch (error) {
    failed = true
    console.log(`FAIL  ${label}\n      ${error?.stack ?? error}`)
  }
}

check('mount + layout pass', () => {
  context.defineSkinHooks().apply({
    layers: { top: stub('layer.top'), bottom: stub('layer.bottom') },
    onCleanup: (callback) => cleanups.push(callback),
  })
})
check('no console.error during apply', () => {
  if (errors.length) throw new Error(errors.join('\n      '))
})
check('cleanup', () => {
  for (const callback of cleanups.splice(0)) callback()
  for (const callback of cleanups.splice(0)) callback()
})
check('apply without skin-center layers (fallback host)', () => {
  errors.length = 0
  context.defineSkinHooks().apply({ onCleanup: (callback) => cleanups.push(callback) })
  for (const callback of cleanups.splice(0)) callback()
  if (errors.length) throw new Error(errors.join('\n      '))
})
process.exit(failed ? 1 : 0)
