import { expect, test, vi } from 'vitest'

import stateModelFactory from '../MsaViewPanel/model'
import LaunchMsaViewExtensionPointF from './index'

import type PluginManager from '@jbrowse/core/PluginManager'
import type { AbstractSessionModel } from '@jbrowse/core/util'

vi.mock('@jbrowse/core/util', async importOriginal => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getSession: () => ({ views: [], hovered: undefined }),
}))
vi.mock('../MsaViewPanel/msaDataStore', () => ({
  cleanupOldData: vi.fn(async () => {}),
  generateDataStoreId: vi.fn(),
  retrieveMsaData: vi.fn(),
  storeMsaData: vi.fn(async () => true),
}))

async function launch(
  args: Record<string, unknown>,
  create: (snapshot: Record<string, unknown>) => object = () => ({
    id: 'view-1',
  }),
) {
  let run: ((args: unknown) => unknown) | undefined
  LaunchMsaViewExtensionPointF({
    addToExtensionPoint(_name: string, cb: (args: unknown) => unknown) {
      run = cb
    },
  } as unknown as PluginManager)
  const added: Record<string, unknown>[] = []
  const session = {
    async launchView(_type: string, snapshot: Record<string, unknown>) {
      added.push(snapshot)
      return create(snapshot)
    },
  } as unknown as AbstractSessionModel
  await run!({ session, ...args })
  return added[0]!
}

async function launchedView(args: Record<string, unknown>) {
  const views: ReturnType<ReturnType<typeof stateModelFactory>['create']>[] = []
  await launch(args, snapshot => {
    const view = stateModelFactory().create({ ...snapshot, type: 'MsaView' })
    views.push(view)
    return view
  })
  return views[0]!
}

test('inline data carries no init, which the panel would read as a launch in flight', async () => {
  const snapshot = await launch({ data: { msa: '>a\nMEEP' } })
  expect('init' in snapshot).toBe(false)
})

test('a file location travels through init', async () => {
  const snapshot = await launch({
    msaFileLocation: { uri: 'http://example.com/a.fa' },
  })
  expect(snapshot.init).toEqual({
    msaUrl: 'http://example.com/a.fa',
    msaIndexedLocation: undefined,
    msaName: undefined,
    querySeqName: undefined,
  })
})

test('searchParams is a source, stored under the name the dialog uses', async () => {
  const snapshot = await launch({
    searchParams: {
      searchProgram: 'phmmer',
      blastDatabase: 'rp15',
      accession: 'P04637',
    },
    connectedViewId: 'lgv1',
    connectedTranscript: 'NM_000546.6',
  })
  expect(snapshot.blastParams).toEqual({
    searchProgram: 'phmmer',
    blastDatabase: 'rp15',
    accession: 'P04637',
  })
  expect('searchParams' in snapshot).toBe(false)
  expect(snapshot.connectedTranscript).toBe('NM_000546.6')
})

test('a launch naming no source at all is refused', async () => {
  await expect(launch({ connectedViewId: 'lgv1' })).rejects.toThrow(
    /blastParams/,
  )
})

test('region and the data-layer keys reach the view as snapshot properties', async () => {
  const region = { row: 'Human', start: 245, end: 249 }
  const clades = [{ mrca: ['Human', 'Mouse'], tips: 2, mark: 'bracket' }]
  const snapshot = await launch({
    data: { msa: '>Human\nMEEP' },
    region,
    clades,
    relativeTo: 'Human',
    gffFilehandle: { uri: 'http://example.com/a.gff' },
  })
  expect(snapshot.region).toEqual(region)
  expect(snapshot.clades).toEqual(clades)
  expect(snapshot.relativeTo).toBe('Human')
  expect(snapshot.gffFilehandle).toEqual({ uri: 'http://example.com/a.gff' })
})

test('one field set is enough to need init', async () => {
  const snapshot = await launch({
    data: { msa: '>a\nMEEP' },
    querySeqName: 'QUERY',
  })
  expect(snapshot.init).toEqual({
    msaUrl: undefined,
    msaIndexedLocation: undefined,
    msaName: undefined,
    querySeqName: 'QUERY',
  })
})

test('msa and tree urls reach the plugin sources, query the query row', async () => {
  const snapshot = await launch({
    msa: 'https://example.com/p53.afa',
    tree: 'https://example.com/p53.nh',
    query: 'Human',
  })
  expect(snapshot.init).toMatchObject({
    msaUrl: 'https://example.com/p53.afa',
    querySeqName: 'Human',
  })
  expect(snapshot.treeFilehandle).toEqual({
    uri: 'https://example.com/p53.nh',
    locationType: 'UriLocation',
  })
  expect(snapshot.relativeTo).toBe('Human')
  expect('msa' in snapshot || 'query' in snapshot).toBe(false)
})

// the row is written to FASTA, where a name ends at the first space
test("a search's query row is named without spaces", async () => {
  const blastParams = {
    blastDatabase: 'uniprotkb_swissprot',
    msaAlgorithm: 'browser',
    proteinSequence: 'MEEP',
  } as const
  const searched = await launch({ query: 'Homo sapiens', blastParams })
  expect(searched.init).toMatchObject({ querySeqName: 'Homo_sapiens' })
  expect(searched.relativeTo).toBe('Homo_sapiens')
  const view = await launchedView({ query: 'Homo sapiens', blastParams })
  expect(view.notices).toContainEqual(
    expect.stringMatching(/^The query row is named Homo_sapiens/),
  )
  const loaded = await launch({
    query: 'Homo sapiens',
    msa: 'https://example.com/p53.afa',
  })
  expect(loaded.init).toMatchObject({ querySeqName: 'Homo sapiens' })
})

test('inline msa and newick text become inline data', async () => {
  const snapshot = await launch({ msa: '>a\nMEEP\n>b\nMEEP', tree: '(a,b);' })
  expect(snapshot.data).toEqual({ msa: '>a\nMEEP\n>b\nMEEP', tree: '(a,b);' })
  expect('init' in snapshot).toBe(false)
})

test('highlights, region and column tracks expand onto the query row', async () => {
  const snapshot = await launch({
    msa: 'https://example.com/p53.afa',
    query: 'Human',
    highlights: ['102-292 DNA-binding', 175],
    region: '170-290',
    columnTracks: [{ name: 'ClinVar', start: 3, values: [2, 1] }],
  })
  expect(snapshot.highlights).toEqual([
    { row: 'Human', start: 102, end: 292, label: 'DNA-binding' },
    { row: 'Human', start: 175, end: 175, label: '{residue}{position}' },
  ])
  expect(snapshot.region).toEqual({ row: 'Human', start: 170, end: 290 })
  expect(snapshot.columnTracks).toEqual([
    {
      id: 'clinvar',
      name: 'ClinVar',
      mark: 'bar',
      row: 'Human',
      values: [null, null, 2, 1],
    },
  ])
})

const msa = '>Human\nMEEPQSDPSV\n>Mouse\nMEE-QSDPSV\n'

test('a launch in the current spellings, naming plugin keys, opens with no notice', async () => {
  const view = await launchedView({
    msa,
    query: 'Human',
    displayName: 'p53',
    connectedViewId: 'lgv1',
    querySeqOffset: 3,
    domainsOnGenome: true,
    zoomToBaseLevel: true,
    embeddedMode: false,
    placement: 'stack',
    allowedGappyness: 80,
    highlights: [3],
    residues: {
      encoding: { fill: { scale: { scheme: 'percent_identity_dynamic' } } },
    },
    nodes: { show: false },
    labels: { align: 'right' },
    branches: { lengths: false },
    tracks: { conservation: { show: false } },
  })
  expect(view.labelsAlign).toBe('right')
  expect(view.nodesShown).toBe(false)
  expect(view.branchLengths).toBe(false)
  expect(view.notices).toEqual([])
})

test('an 11.x-spelled launch opens as before and notes each 11.x key under its current spelling', async () => {
  const view = await launchedView({
    msa,
    residueColor: { scale: { scheme: 'percent_identity_dynamic' } },
    drawNodeBubbles: false,
    labelsAlignRight: true,
    showBranchLen: false,
  })
  expect(view.residues).toEqual({
    encoding: { fill: { scale: { scheme: 'percent_identity_dynamic' } } },
  })
  expect(view.labelsAlign).toBe('right')
  expect(view.nodesShown).toBe(false)
  expect(view.branchLengths).toBe(false)
  expect(view.notices).toEqual(
    [
      ['residueColor', 'residues'],
      ['drawNodeBubbles', 'nodes.show'],
      ['showBranchLen', 'branches.lengths'],
      ['labelsAlignRight', 'labels.align'],
    ].map(
      ([from, to]) =>
        `${from} is react-msaview's earlier spelling of ${to}, which the view read: docs/launching.md lists the current parameters`,
    ),
  )
})

test('each long form of a source is read with a notice naming its one spelling', async () => {
  const view = await launchedView({
    data: { msa },
    treeFileLocation: { uri: 'https://example.com/t.nh' },
    searchParams: { blastDatabase: 'rp15', accession: 'P04637' },
  })
  expect(view.notices).toEqual([
    'data.msa is the long form of msa, which the launch read: write msa',
    'treeFileLocation is the long form of tree, which the launch read: write tree',
    'searchParams is the long form of blastParams, which the launch read: write blastParams',
  ])
})

test('querySeqName names the connected row alone, as 5.24 read it, and query the row the spec is about', async () => {
  const connected = await launch({ msa, querySeqName: 'Human' })
  expect(connected.init).toMatchObject({ querySeqName: 'Human' })
  expect('relativeTo' in connected).toBe(false)
  const view = await launchedView({
    msa,
    query: 'Mouse',
    querySeqName: 'Human',
  })
  expect(view.relativeTo).toBe('Mouse')
  expect(view.notices).toEqual([
    'querySeqName Human is the row connected to the genome, and query Mouse the row relativeTo, the highlights, the region and the column tracks read',
  ])
})

test('two spellings of one source naming different values refuse the launch, and alike in any key order they read as one', async () => {
  await expect(
    launch({ msa, msaFileLocation: { uri: 'https://example.com/a.fa' } }),
  ).rejects.toThrow(
    'msa and msaFileLocation name different sources: write msa alone',
  )
  await expect(
    launch({
      msa,
      connectedTranscript: 'NM_1',
      connectedFeature: { id: 'NM_2' },
    }),
  ).rejects.toThrow('name different transcripts')
  const versioned = await launch({
    msa,
    connectedTranscript: 'NM_000546.6',
    connectedFeature: { name: 'NM_000546' },
  })
  expect(versioned.connectedTranscript).toBe('NM_000546.6')
  const searched = await launch({
    blastParams: { blastDatabase: 'rp15', accession: 'P04637' },
    searchParams: { accession: 'P04637', blastDatabase: 'rp15' },
  })
  expect(searched.blastParams).toEqual({
    blastDatabase: 'rp15',
    accession: 'P04637',
  })
})

test('a launch key nothing reads is a notice', async () => {
  const view = await launchedView({ msa, colourScheme: 'clustal' })
  expect(view.notices).toEqual([
    'colourScheme is no property of the view, so nothing reads it',
  ])
})

test('highlightColumns is read as alignment-column highlights, off the query row, with a notice', async () => {
  const view = await launchedView({
    msa,
    query: 'Human',
    highlightColumns: [2],
  })
  expect(view.highlights).toEqual([{ start: 3, end: 3 }])
  expect(view.notices).toEqual([
    'highlightColumns names visible column indices, which the launch read as alignment columns in highlights: write highlights',
  ])
})
