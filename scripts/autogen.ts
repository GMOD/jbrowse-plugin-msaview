// Every generated file, in one run; `--check` writes nothing and fails on a
// stale one. `pnpm autogen [--check] [name...]`

import { runAutogen } from '@jbrowse/autogen'

const node = [
  'node',
  '--experimental-strip-types',
  '--disable-warning=MODULE_TYPELESS_PACKAGE_JSON',
]

runAutogen([
  { name: 'schema', argv: [...node, 'scripts/autogen/schema.ts'] },
  {
    name: 'state-model docs',
    argv: [...node, 'scripts/autogen/stateModelDocs.ts'],
  },
])
