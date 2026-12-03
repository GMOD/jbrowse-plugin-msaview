// Writes schema/*.schema.json and schema/*.md from the types of the MsaView
// snapshot and the session spec. `--check` writes nothing and fails on a stale
// file.
//
//   pnpm schema
//   pnpm schema:check
//
// scripts/tsconfig.schema.json points react-msaview at the source the npm
// package ships, which keeps its members' defaults and doc comments.

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

import * as ts from 'typescript'

import { generateSchemas, schemaMarkdown } from './snapshotSchema.ts'

const OUT_DIR = 'schema'
const REGENERATE = 'pnpm schema'
const expandedPackages = ['/react-msaview/', '/msa-parsers/']

function liftedKeys() {
  const file = 'node_modules/react-msaview/src/liftSpellings.ts'
  const source = ts.createSourceFile(
    file,
    fs.readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  )
  const keys: string[] = []
  const visit = (node: ts.Node) => {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === 'liftedKeys'
    ) {
      const collect = (inner: ts.Node) => {
        if (ts.isStringLiteral(inner)) {
          keys.push(inner.text)
        }
        ts.forEachChild(inner, collect)
      }
      collect(node)
    } else {
      ts.forEachChild(node, visit)
    }
  }
  visit(source)
  return keys
}

const retiredKeys = Object.fromEntries(
  liftedKeys().map(key => [
    key,
    "A react-msaview 11.x spelling: the model reads it into its 12.0 key on load (react-msaview's src/liftSpellings.ts). Write the 12.0 key.",
  ]),
)

const generated = generateSchemas('scripts/tsconfig.schema.json', [
  {
    name: 'MsaView',
    file: 'src/MsaViewPanel/model.ts',
    typeName: 'JBrowsePluginMsaViewStateModel',
    member: 'CreationType',
    title: 'MsaView view snapshot',
    description:
      "A snapshot of the plugin's MsaView model: a `views` entry of a JBrowse session, and what `session.addView('MsaView', snapshot)` takes. It holds react-msaview's MsaView members and the plugin's own (the connected genome view, the launch parameters). Keys the model does not declare are dropped on load without an error, so the schema rejects them.",
    retiredKeys,
    expandedPackages,
  },
  {
    name: 'MsaViewSessionSpec',
    file: 'src/LaunchMsaViewExtensionPoint/index.ts',
    typeName: 'MsaViewSessionSpec',
    title: 'MsaView session spec',
    description:
      "A `{type: 'MsaView', ...}` view in a JBrowse session spec, which the `LaunchView-MsaView` extension point reads: its own launch parameters (docs/launching.md), react-msaview's short forms (`msa`, `tree`, `query`, string highlights and regions), and every other member of the MsaView snapshot, passed through.",
    extends: 'MsaView',
    expandedPackages,
  },
])

function formatted(file: string, content: string) {
  return execFileSync('node_modules/.bin/oxfmt', [`--stdin-filepath=${file}`], {
    input: content,
    encoding: 'utf8',
  })
}

const outputs = generated
  .flatMap(entry => [
    {
      file: path.join(OUT_DIR, `${entry.target.name}.schema.json`),
      content: `${JSON.stringify(entry.schema, null, 2)}\n`,
    },
    {
      file: path.join(OUT_DIR, `${entry.target.name}.md`),
      content: schemaMarkdown(
        entry,
        REGENERATE,
        generated.find(base => base.target.name === entry.target.extends),
      ),
    },
  ])
  .map(({ file, content }) => ({ file, content: formatted(file, content) }))

if (process.argv.includes('--check')) {
  const stale = outputs.filter(
    ({ file, content }) =>
      !fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== content,
  )
  for (const { file } of stale) {
    console.error(`${file} is stale: run \`${REGENERATE}\``)
  }
  process.exitCode = stale.length > 0 ? 1 : 0
} else {
  fs.mkdirSync(OUT_DIR, { recursive: true })
  for (const { file, content } of outputs) {
    fs.writeFileSync(file, content)
    console.log(file)
  }
}
