// Writes schema/jbrowse-plugin-msaview.manifest.json, the types the built
// bundle registers and their config slots, with jbrowse-components'
// generateConfigManifest.ts. `jbrowse validate config.json --plugin-manifest
// schema/jbrowse-plugin-msaview.manifest.json` checks a config against it.
//
//   pnpm build
//   JBROWSE_COMPONENTS=../jbrowse-components pnpm schema:manifest

import { formatter, writeFiles } from '@jbrowse/autogen'
import { configManifest } from '@jbrowse/autogen/config-manifest'

writeFiles([
  formatter('node_modules/.bin/oxfmt')(
    configManifest({
      bundle: 'dist/jbrowse-plugin-msaview.esm.js',
      out: 'schema/jbrowse-plugin-msaview.manifest.json',
    }),
  ),
])
