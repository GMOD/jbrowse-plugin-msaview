// Writes schema/*.schema.json and schema/*.md from the types of the MsaView
// snapshot and the session spec. scripts/tsconfig.schema.json points
// react-msaview at the source the npm package ships, which keeps its members'
// defaults and doc comments.

import fs from 'node:fs'

import { formatter, writeFiles } from '@jbrowse/autogen'
import {
  generateSchemas,
  schemaMarkdown,
} from '@jbrowse/autogen/snapshot-schema'

const expandedPackages = ['/react-msaview/', '/msa-parsers/']

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * each key react-msaview's shipped MsaView schema marks deprecated, with its
 * description, so the plugin's schema retires what the model it composes lifts
 */
function retiredKeysOf(file: string) {
  const parsed: unknown = JSON.parse(fs.readFileSync(file, 'utf8'))
  const properties = isRecord(parsed) ? parsed.properties : undefined
  return Object.fromEntries(
    Object.entries(isRecord(properties) ? properties : {}).flatMap(
      ([key, property]) =>
        isRecord(property) &&
        property.deprecated === true &&
        typeof property.description === 'string'
          ? [[key, `react-msaview: ${property.description}`]]
          : [],
    ),
  )
}

const retiredKeys = retiredKeysOf(
  'node_modules/react-msaview/schema/MsaView.schema.json',
)

const generated = generateSchemas('scripts/tsconfig.schema.json', [
  {
    name: 'MsaView',
    file: 'src/MsaViewPanel/model.ts',
    typeName: 'JBrowsePluginMsaViewStateModel',
    member: 'CreationType',
    title: 'MsaView view snapshot',
    description:
      "A snapshot of the plugin's MsaView model: a `views` entry of a JBrowse session, and what `session.addView('MsaView', snapshot)` takes. It holds react-msaview's MsaView members and the plugin's own (the connected genome view, the launch parameters). The model reads a retired react-msaview spelling into its current key on load and lists it in `liftedSpellings`, and reads no other key it does not declare, which `dataWarnings` names, so the schema rejects them.",
    retiredKeys,
    omit: ['snapshotInput'],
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

/**
 * the snapshot members a launch reads as a long form with a notice, marked
 * deprecated in the spec as the launch's own long forms are, which the
 * generator leaves unmarked where the base declares the member
 */
const launchLongForms = new Set(['highlightColumns', 'connectedFeature'])

function withLaunchLongForms(entry: (typeof generated)[number]) {
  const properties = entry.schema.properties ?? {}
  return entry.target.name === 'MsaViewSessionSpec'
    ? {
        ...entry,
        schema: {
          ...entry.schema,
          properties: Object.fromEntries(
            Object.entries(properties).map(([key, property]) => [
              key,
              launchLongForms.has(key)
                ? { ...property, deprecated: true }
                : property,
            ]),
          ),
        },
      }
    : entry
}

const entries = generated.map(withLaunchLongForms)

writeFiles(
  entries
    .flatMap(entry => [
      {
        file: `schema/${entry.target.name}.schema.json`,
        content: `${JSON.stringify(entry.schema, null, 2)}\n`,
      },
      {
        file: `schema/${entry.target.name}.md`,
        content: schemaMarkdown(
          entry,
          'pnpm autogen',
          entries.find(base => base.target.name === entry.target.extends),
        ),
      },
    ])
    .map(formatter('node_modules/.bin/oxfmt')),
)
