import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const lockfile = JSON.parse(
  await readFile(new URL('../package-lock.json', import.meta.url), 'utf8'),
)
const manifest = JSON.parse(
  await readFile(new URL('../package.json', import.meta.url), 'utf8'),
)

const atLeast = (actual, minimum) => {
  const left = actual.split('.').map(Number)
  const right = minimum.split('.').map(Number)
  for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
    const difference = (left[index] ?? 0) - (right[index] ?? 0)
    if (difference !== 0) return difference > 0
  }
  return true
}

test('cross-spawn is locked past GHSA-ghv9-86vm-4v8m', () => {
  const entry = lockfile.packages['node_modules/cross-spawn']
  assert.ok(entry, 'cross-spawn must be present in the lockfile')
  assert.ok(
    atLeast(entry.version, '7.1.0'),
    `cross-spawn ${entry.version} is affected by GHSA-ghv9-86vm-4v8m; expected 7.1.0 or newer`,
  )

  const override = manifest.overrides?.['cross-spawn']
  assert.equal(
    typeof override,
    'string',
    'package.json must pin cross-spawn so a fresh install cannot resolve below 7.1.0',
  )
  const overrideVersion = override.replace(/^[^\d]*/, '')
  assert.ok(
    atLeast(overrideVersion, '7.1.0'),
    `cross-spawn override ${override} allows a version affected by GHSA-ghv9-86vm-4v8m; expected 7.1.0 or newer`,
  )
})
