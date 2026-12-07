#!/usr/bin/env node
/**
 * Optimise public/models/robot.glb pour le web :
 * dedup, prune, weld, simplification quasi sans perte, textures redimensionnées à 1024 px max (WebP), géométrie compressée meshopt.
 * L'original est sauvegardé dans .cache/robot.source.glb (non versionné).
 *
 * Usage : npm run optimize:glb
 */
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, renameSync, rmSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = join(root, 'public/models/robot.glb')
const tmp = join(root, 'public/models/.robot.tmp.glb')
const backup = join(root, '.cache/robot.source.glb')
const bin = join(root, 'node_modules/.bin', process.platform === 'win32' ? 'gltf-transform.cmd' : 'gltf-transform')
const LIMIT = 5 * 1024 * 1024
const mb = (b) => `${(b / 1024 / 1024).toFixed(2)} Mo`

if (!existsSync(src)) {
  console.error('✗ public/models/robot.glb introuvable. Copiez d’abord votre modèle à cet emplacement.')
  process.exit(1)
}

const before = statSync(src).size
mkdirSync(dirname(backup), { recursive: true })
copyFileSync(src, backup)

console.log(`→ Optimisation de robot.glb (${mb(before)})…`)
try {
  execFileSync(
    bin,
    [
      'optimize', src, tmp,
      '--compress', 'meshopt',
      '--texture-compress', 'webp',
      '--texture-size', '1024',
    ],
    { stdio: 'inherit', shell: process.platform === 'win32' },
  )
} catch {
  rmSync(tmp, { force: true })
  console.error('✗ Échec de l’optimisation. Le fichier d’origine est intact.')
  process.exit(1)
}

renameSync(tmp, src)
const after = statSync(src).size
console.log(`✓ robot.glb : ${mb(before)} → ${mb(after)} (original sauvegardé dans .cache/robot.source.glb)`)

if (after > LIMIT) {
  console.warn(
    `⚠ Le fichier dépasse 5 Mo. Pour l'alléger, simplifiez la géométrie :\n` +
      `  npx gltf-transform simplify public/models/robot.glb public/models/robot.glb --ratio 0.5 --error 0.001\n` +
      `  puis relancez npm run optimize:glb`,
  )
}
