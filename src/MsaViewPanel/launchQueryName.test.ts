import { expect, test, vi } from 'vitest'

import { doLaunchBlast } from './doLaunchBlast'
import stateModelFactory from './model'
import { getUniprotIdFromAlphaFoldUrl } from './util'

import type { JBrowsePluginMsaViewModel } from './model'

vi.mock('@jbrowse/core/util', async importOriginal => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getSession: () => ({ views: [], hovered: undefined }),
}))
vi.mock('./doLaunchBlast', () => ({ doLaunchBlast: vi.fn() }))
vi.mock('./msaDataStore', () => ({
  cleanupOldData: vi.fn(async () => {}),
  generateDataStoreId: vi.fn(),
  retrieveMsaData: vi.fn(),
  storeMsaData: vi.fn(),
}))

// a spec carries the row's name in `init`, and a search that started before it
// was read called the row QUERY, which the view then could not find
test('a search launched with a name for its query row starts knowing it', () => {
  const names: string[] = []
  vi.mocked(doLaunchBlast).mockImplementation(
    ({ self }: { self: JBrowsePluginMsaViewModel }) => {
      names.push(self.querySeqName)
      return new Promise(() => {})
    },
  )
  stateModelFactory().create({
    type: 'MsaView',
    id: 'msa1',
    init: { querySeqName: 'human' },
    blastParams: {
      blastDatabase: 'uniprotkb_swissprot',
      msaAlgorithm: 'browser',
      proteinSequence: 'MKV',
    },
  })
  expect(names).toEqual(['human'])
})

test("an AlphaFold url names its entry, and an isoform's its isoform", () => {
  const id = (file: string) =>
    getUniprotIdFromAlphaFoldUrl(
      `https://alphafold.ebi.ac.uk/files/msa/${file}`,
    )
  expect(id('AF-P04637-F1-msa_v6.a3m')).toBe('P04637')
  expect(id('AF-P04637-4-F1-msa_v6.a3m')).toBe('P04637-4')
})
