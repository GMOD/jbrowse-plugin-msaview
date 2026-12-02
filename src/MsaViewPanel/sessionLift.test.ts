import { getSnapshot } from '@jbrowse/mobx-state-tree'
import { expect, test, vi } from 'vitest'

import stateModelFactory from './model'

vi.mock('@jbrowse/core/util', async importOriginal => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getSession: () => ({ views: [], hovered: undefined }),
}))
vi.mock('./msaDataStore', () => ({
  cleanupOldData: vi.fn(async () => {}),
  generateDataStoreId: vi.fn(),
  retrieveMsaData: vi.fn(),
  storeMsaData: vi.fn(async () => true),
}))

const savedOn5_21_0: { type: 'MsaView' } & Record<string, unknown> = {
  id: 'msaview1',
  type: 'MsaView',
  displayName: 'TP53 orthologs',
  minimized: false,
  connectedViewId: 'lgv1',
  querySeqName: 'Human',
  querySeqOffset: 2,
  zoomToBaseLevel: true,
  embeddedMode: false,
  launchCompleted: true,
  colWidth: 10,
  rowHeight: 12,
  data: {
    msa: '>Human\nMEEPQSDPSV\n>Mouse\nMEE-QSDPSV\n>Fish\nMDE-QSDPSI\n',
    tree: '((Human:1,Mouse:1):1,Fish:2);',
    treeMetadata: JSON.stringify({
      Human: { clade: 'mammal' },
      Mouse: { clade: 'mammal' },
      Fish: { clade: 'fish' },
    }),
  },
  residueColor: { scale: { scheme: 'percent_identity_dynamic' } },
  encodings: [
    { channel: 'tipLabel', field: 'clade' },
    { channel: 'rowTint', field: 'clade', scale: { scheme: 'tableau' } },
  ],
  turnedOffTracks: { conservation: true },
  trackHeights: { logo: 60 },
  drawNodeBubbles: false,
  labelsAlignRight: true,
  showBranchLen: false,
  showTreeOverview: true,
}

const elevenXKeys = [
  'residueColor',
  'encodings',
  'turnedOffTracks',
  'trackHeights',
  'drawNodeBubbles',
  'labelsAlignRight',
  'showBranchLen',
  'showTreeOverview',
]

test('a session saved on 5.21.0 opens in the 12.0 parts, with no notice', () => {
  const view = stateModelFactory().create(savedOn5_21_0)

  expect(view.residues).toEqual({
    encoding: { fill: { scale: { scheme: 'percent_identity_dynamic' } } },
  })
  expect(view.labels).toEqual({
    align: 'right',
    encoding: { color: { field: 'clade' } },
  })
  expect(view.rows).toEqual({
    color: { field: 'clade', scale: { scheme: 'tableau' } },
  })
  expect(view.nodesShown).toBe(false)
  expect(view.labelsAlign).toBe('right')
  expect(view.branchLengths).toBe(false)
  expect(view.overviewShown).toBe(true)
  expect(view.tracks.get('conservation')?.show).toBe(false)
  expect(view.tracks.get('sequence-logo')?.height).toBe(60)

  expect(view.querySeqName).toBe('Human')
  expect(view.querySeqOffset).toBe(2)
  expect(view.connectedViewId).toBe('lgv1')
  expect(view.zoomToBaseLevel).toBe(true)
  expect(view.embeddedMode).toBe(false)
  expect(view.launchCompleted).toBe(true)
  expect(view.displayName).toBe('TP53 orthologs')

  expect(view.notices).toEqual([])
})

test('the next snapshot of a lifted session writes no 11.x key', () => {
  const snapshot = getSnapshot(stateModelFactory().create(savedOn5_21_0))
  for (const key of [...elevenXKeys, 'snapshotInput']) {
    expect(snapshot).not.toHaveProperty(key)
  }
  expect(snapshot).toMatchObject({
    residues: {
      encoding: { fill: { scale: { scheme: 'percent_identity_dynamic' } } },
    },
    nodes: { show: false },
    branches: { lengths: false },
    querySeqName: 'Human',
  })
})

test('a top-level key no property reads is a notice, and no plugin property is', () => {
  const stray: Record<string, unknown> = { colourScheme: 'clustal' }
  const view = stateModelFactory().create({ ...savedOn5_21_0, ...stray })
  expect(view.notices).toEqual([
    'colourScheme is no property of the view, so nothing reads it',
  ])
})
