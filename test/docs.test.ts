import { readFileSync, readdirSync } from 'node:fs'

import { expect, test } from 'vitest'

const read = (file: string) => readFileSync(file, 'utf8')
const sorted = (names: Iterable<string>) => [...new Set(names)].toSorted()

const section = (page: string, heading: string) =>
  page.split(`\n${heading}\n`)[1]?.split(/\n#{2,3} /)[0] ?? ''

const rowNames = (text: string) =>
  [...text.matchAll(/^\| `(\w+)`/gm)].map(([, name = '']) => name)

interface Properties {
  properties?: Record<string, { deprecated?: boolean }>
}
interface Schema extends Properties {
  $defs: Record<string, Properties & { anyOf?: Properties[] }>
}

const spec: Schema = JSON.parse(read('schema/MsaViewSessionSpec.schema.json'))
const launching = read('docs/launching.md')
const keysOf = ({ properties = {} }: Properties) => Object.keys(properties)
const fieldsOf = (name: string) => {
  const def = spec.$defs[name] ?? {}
  return sorted([...keysOf(def), ...(def.anyOf ?? []).flatMap(keysOf)])
}

test('every parameter docs/launching.md tabulates is one the session spec schema takes in its current spelling', () => {
  const current = new Set(
    Object.entries(spec.properties ?? {})
      .filter(([, property]) => !property.deprecated)
      .map(([key]) => key),
  )
  expect(
    [
      ...rowNames(section(launching, '### Sources')),
      ...rowNames(section(launching, '### Everything else')),
    ].filter(name => !current.has(name)),
  ).toEqual([])
})

test.each([
  ['orthologParams', 'OrthologParams'],
  ['searchParams', 'BlastParams'],
])(
  'the %s table in docs/launching.md has a row for every field of %s, and for no other',
  (key, type) => {
    expect(sorted(rowNames(section(launching, `### \`${key}\``)))).toEqual(
      fieldsOf(type),
    )
  },
)

test('DEVELOPING.md names every suite in test/ that an environment variable turns on, beside the variable', () => {
  const developing = read('DEVELOPING.md')
  expect(
    readdirSync('test')
      .filter(file => file.endsWith('.test.ts'))
      .flatMap(file =>
        [...read(`test/${file}`).matchAll(/process\.env\.([A-Z_]+)/g)]
          .map(([, variable = '']) => variable)
          .filter(variable => variable !== 'NODE_ENV')
          .map(variable => ({
            variable,
            suite: file.replace('.test.ts', ''),
          })),
      )
      .filter(
        ({ variable, suite }) =>
          !developing
            .split('\n')
            .some(
              line =>
                line.includes(`\`${variable}=1\``) && line.includes(suite),
            ),
      ),
  ).toEqual([])
})
