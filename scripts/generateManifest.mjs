// Writes schema/jbrowse-plugin-msaview.manifest.json, the types the built
// bundle registers and their config slots, with jbrowse-components'
// generateConfigManifest.ts. `jbrowse validate config.json --plugin-manifest
// schema/jbrowse-plugin-msaview.manifest.json` checks a config against it.
//
//   pnpm build
//   JBROWSE_COMPONENTS=../jbrowse-components pnpm schema:manifest

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const checkout = process.env.JBROWSE_COMPONENTS
const bundle = 'dist/jbrowse-plugin-msaview.esm.js'
const out = 'schema/jbrowse-plugin-msaview.manifest.json'

if (!checkout) {
  console.error(
    'Set JBROWSE_COMPONENTS to a jbrowse-components checkout, whose scripts/generateConfigManifest.ts writes the manifest',
  )
  process.exit(1)
} else if (!fs.existsSync(bundle)) {
  console.error(`${bundle} is missing: run \`pnpm build\` first`)
  process.exit(1)
} else {
  execFileSync(
    'node',
    [
      path.join(checkout, 'scripts/generateConfigManifest.ts'),
      '--plugin',
      bundle,
      '--out',
      out,
    ],
    { stdio: 'inherit' },
  )
  execFileSync('node_modules/.bin/oxfmt', [out], { stdio: 'inherit' })
}
