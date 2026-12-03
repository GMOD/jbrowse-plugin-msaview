// Writes docs/models/<Model>.md from the #stateModel, #property, #volatile,
// #getter, #method and #action doc comments in src.

import { formatter, writeFiles } from '@jbrowse/autogen'
import { gitFiles, stateModelPages } from '@jbrowse/autogen/state-model-docs'

writeFiles(
  stateModelPages({
    files: gitFiles('src'),
    outDir: 'docs/models',
    sourceUrl: file =>
      `https://github.com/GMOD/jbrowse-plugin-msaview/blob/main/${file}`,
    links: [
      '- [Launching](../launching.md) — every parameter a session spec or the launch dialog takes',
      "- [react-msaview's MsaView](https://github.com/GMOD/react-msaview/blob/main/packages/lib/apidocs/MsaView.md) — the members this view inherits",
      '- [Snapshot schema](../../schema/MsaView.md) — every snapshot member with its type and default',
    ],
  }).map(formatter('node_modules/.bin/oxfmt')),
  { prune: { dir: 'docs/models', extension: '.md' } },
)
