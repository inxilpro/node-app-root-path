import test from 'node:test'
import assert from 'node:assert'
import { createRequire } from 'node:module'
import { cpSync, existsSync, mkdtempSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const require = createRequire(import.meta.url)

// lib/resolve.js finds the root by splitting on node_modules, so the entry has
// to be exercised from a real consumer layout instead of from the repo itself.
function installFixture () {
  // realpath: on macOS tmpdir() is /var, while import.meta.url yields /private/var
  const app = realpathSync(mkdtempSync(join(tmpdir(), 'app-root-path-')))
  const dest = join(app, 'node_modules', 'app-root-path')
  cpSync(repoRoot, dest, {
    recursive: true,
    filter: (src) => !src.split(sep).includes('node_modules') && !src.endsWith('.git')
  })
  writeFileSync(join(app, 'package.json'), '{"name":"fixture"}\n')
  return { app, dest }
}

test('the ESM entry imports and resolves the consumer root', async () => {
  const { app, dest } = installFixture()
  const mod = await import(join(dest, 'index.mjs'))

  assert.strictEqual(typeof mod.default.path, 'string')
  assert.strictEqual(mod.default.path, app)
  assert.strictEqual(mod.default.toString(), app)
})

test('the ESM entry exposes the CJS interface', async () => {
  const { app, dest } = installFixture()
  const { default: root } = await import(join(dest, 'index.mjs'))
  const cjs = require(join(dest, 'index.js'))

  assert.strictEqual(root.path, cjs.path)
  assert.ok(existsSync(root.resolve('package.json')))
  assert.strictEqual(root.resolve('package.json'), join(app, 'package.json'))
  assert.strictEqual(typeof root.setPath, 'function')
})
