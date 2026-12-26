import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { doLaunchBlast } from './doLaunchBlast'
import { loadProteinDomains } from './loadProteinDomains'
import stateModelFactory from './model'

const lgv = {
  id: 'lgv1',
  type: 'LinearGenomeView',
  initialized: true,
  showLoading: false,
  assemblyNames: [] as string[],
  tracks: [],
  displayedRegions: [],
}

vi.mock('@jbrowse/core/util', async importOriginal => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getSession: () => ({
    views: [lgv],
    hovered: undefined,
    assemblyManager: { get: () => undefined },
  }),
}))
vi.mock('./doLaunchBlast', () => ({ doLaunchBlast: vi.fn() }))
vi.mock('./loadProteinDomains', () => ({ loadProteinDomains: vi.fn() }))
vi.mock('../utils/domainCache', () => ({
  getCachedDomains: vi.fn(async () => []),
  saveDomains: vi.fn(async () => {}),
}))
vi.mock('./msaDataStore', () => ({
  cleanupOldData: vi.fn(async () => {}),
  generateDataStoreId: vi.fn(),
  retrieveMsaData: vi.fn(),
  storeMsaData: vi.fn(),
}))

const MSA = '>QUERY\nMKV-\n>mouse\nMKIL\n'

const HBB_LIKE = {
  uniqueId: 'tx1',
  name: 'TX-201',
  refName: 'chr11',
  strand: 1,
  start: 0,
  end: 9,
  subfeatures: [{ type: 'CDS', start: 0, end: 9, phase: 0 }],
}

const settle = () => new Promise(res => setTimeout(res, 0))

beforeEach(() => {
  vi.clearAllMocks()
  lgv.showLoading = false
  lgv.assemblyNames = []
  vi.mocked(doLaunchBlast).mockReturnValue(new Promise(() => {}))
  vi.mocked(loadProteinDomains).mockReturnValue(new Promise(() => {}))
})

describe('view.report', () => {
  test('an inline alignment on its own', () => {
    const model = stateModelFactory().create({
      type: 'MsaView',
      data: { msa: MSA },
    })
    expect(model.report).toEqual({
      loading: false,
      error: undefined,
      notices: [],
      source: { kind: 'inline' },
      rows: 2,
      columns: 4,
      domainAnnotations: 0,
      uniprotId: undefined,
      queryRow: { name: 'QUERY', found: true, offset: 0 },
      connection: undefined,
    })
  })

  test('a search names its program, database and job while it runs', () => {
    const model = stateModelFactory().create({
      type: 'MsaView',
      blastParams: {
        searchProgram: 'phmmer',
        blastDatabase: 'swissprot',
        proteinSequence: 'MKVL',
        maxHits: 50,
      },
    })
    model.setRid('hmmer3_phmmer-R20261104-000000-0000-1-p1m')
    expect(model.report).toMatchObject({
      loading: true,
      source: {
        kind: 'phmmer',
        database: 'swissprot',
        maxHits: 50,
        queryLength: 4,
        jobId: 'hmmer3_phmmer-R20261104-000000-0000-1-p1m',
        completed: false,
      },
      rows: 0,
      columns: 0,
    })
  })

  test('an ortholog launch names its source and taxon', () => {
    const model = stateModelFactory().create({
      type: 'MsaView',
      orthologParams: {
        taxId: 9606,
        source: 'uniref',
        identity: 90,
        geneCandidates: ['TP53'],
        msaAlgorithm: 'clustalo',
      },
      launchCompleted: true,
      data: { msa: MSA },
    })
    expect(model.report.source).toMatchObject({
      kind: 'orthologs',
      orthologSource: 'uniref',
      taxId: 9606,
      identity: 90,
      geneCandidates: ['TP53'],
      completed: true,
    })
  })

  test('an error is reported as its message', () => {
    const model = stateModelFactory().create({ type: 'MsaView' })
    model.setError(new Error('No alignment named X in msa.fa.gz'))
    expect(model.report.error).toBe('No alignment named X in msa.fa.gz')
  })

  test('is plain JSON', () => {
    const model = stateModelFactory().create({
      type: 'MsaView',
      data: { msa: MSA },
      connectedViewId: 'lgv1',
      connectedFeature: HBB_LIKE,
    })
    expect(JSON.parse(JSON.stringify(model.report))).toEqual(model.report)
    expect(model.report.connection).toEqual({
      viewId: 'lgv1',
      viewOpen: true,
      transcript: 'TX-201',
      refName: 'chr11',
      mapped: true,
      unmappedBecause: undefined,
    })
  })
})

describe('notices', () => {
  test('a query row the alignment lacks, on a linked view', () => {
    const model = stateModelFactory().create({
      type: 'MsaView',
      data: { msa: MSA },
      connectedViewId: 'lgv1',
      connectedFeature: HBB_LIKE,
      querySeqName: 'human',
    })
    expect(model.notices).toEqual([
      'No row is named "human", the query row, so the alignment is not linked to the genome',
    ])
    expect(model.report.queryRow.found).toBe(false)
    expect(model.report.connection).toMatchObject({
      mapped: false,
      unmappedBecause: 'no row is named "human"',
    })
  })

  test('no query-row notice for an alignment linked to nothing', () => {
    const model = stateModelFactory().create({
      type: 'MsaView',
      data: { msa: MSA },
      querySeqName: 'human',
    })
    expect(model.notices).toEqual([])
  })

  test('the warning chip shows and dismisses them with the load warnings', () => {
    const model = stateModelFactory().create({
      type: 'MsaView',
      data: { msa: MSA },
      connectedViewId: 'lgv1',
      connectedFeature: { ...HBB_LIKE, strand: 0 },
    })
    model.addWarning('3 of 40 hits have no species name')
    expect(model.warnings).toEqual([
      '3 of 40 hits have no species name',
      'The linked transcript is not mapped to the genome: its strand is 0, not 1 or -1',
    ])
    expect(model.notices).toEqual(model.warnings)

    model.clearWarnings()
    expect(model.notices).toEqual([])
  })
})

describe('the domain auto-load', () => {
  function accessionAlignment() {
    return stateModelFactory().create({
      type: 'MsaView',
      data: {
        msa: MSA,
        treeMetadata: JSON.stringify({
          QUERY: { Accession: 'NP_1' },
          mouse: { Accession: 'NP_2' },
        }),
      },
    })
  }

  test('holds the view loading until it settles', async () => {
    const model = accessionAlignment()
    expect(loadProteinDomains).toHaveBeenCalledTimes(1)
    expect(model.showLoading).toBe(true)
    expect(model.report.loading).toBe(true)
  })

  test('a failure is a notice and ends the loading', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.mocked(loadProteinDomains).mockRejectedValue(
      new Error('HTTP 429 fetching efetch'),
    )
    const model = accessionAlignment()
    await settle()
    expect(model.showLoading).toBe(false)
    expect(model.error).toBeUndefined()
    expect(model.notices).toEqual([
      'Protein domains did not load from NCBI: HTTP 429 fetching efetch',
    ])
  })

  test('a half failure is a notice beside the domains that loaded', async () => {
    vi.mocked(loadProteinDomains).mockResolvedValue(
      'Protein domains loaded for 1 of 2 proteins; NCBI failed on the rest: HTTP 429',
    )
    const model = accessionAlignment()
    await settle()
    expect(model.showLoading).toBe(false)
    expect(model.notices).toEqual([
      'Protein domains loaded for 1 of 2 proteins; NCBI failed on the rest: HTTP 429',
    ])
  })
})

describe('a domain fetch NCBI never answers', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  test('times out into the failure notice and ends the loading', async () => {
    const actual = await vi.importActual<{
      loadProteinDomains: typeof loadProteinDomains
    }>('./loadProteinDomains')
    vi.mocked(loadProteinDomains).mockImplementation(actual.loadProteinDomains)
    vi.useFakeTimers()
    vi.spyOn(AbortSignal, 'timeout').mockImplementation(ms => {
      const controller = new AbortController()
      setTimeout(() => {
        controller.abort(new DOMException('signal timed out', 'TimeoutError'))
      }, ms)
      return controller.signal
    })
    vi.stubGlobal(
      'fetch',
      (_url: string, init?: RequestInit) =>
        new Promise((_, reject) => {
          const signal = init?.signal
          signal?.addEventListener('abort', () => {
            const { reason } = signal
            reject(reason instanceof Error ? reason : new Error('aborted'))
          })
        }),
    )
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(console, 'error').mockImplementation(() => {})

    const model = stateModelFactory().create({
      type: 'MsaView',
      data: {
        msa: MSA,
        treeMetadata: JSON.stringify({
          QUERY: { Accession: 'NP_1' },
          mouse: { Accession: 'NP_2' },
        }),
      },
    })
    await vi.advanceTimersByTimeAsync(29_000)
    expect(model.showLoading).toBe(true)

    await vi.advanceTimersByTimeAsync(2000)
    expect(model.loadingDomains).toBe(false)
    expect(model.showLoading).toBe(false)
    expect(model.notices).toEqual([
      'Protein domains did not load from NCBI: NCBI did not answer within 30 s',
    ])
  })
})

describe('domainsOnGenome', () => {
  function domainsAsked() {
    const model = stateModelFactory().create({
      type: 'MsaView',
      data: { msa: MSA },
      connectedViewId: 'lgv1',
      connectedFeature: HBB_LIKE,
      domainsOnGenome: true,
    })
    model.setAnnotations([
      {
        id: 'QUERY',
        accession: 'cd1',
        name: 'P53',
        description: 'a domain',
        start: 1,
        end: 3,
      },
    ])
    return model
  }

  test('holds the view loading while the genome view it waits on loads', () => {
    lgv.showLoading = true
    const model = domainsAsked()
    expect(model.connectedDomains.features).toHaveLength(1)
    expect(model.domainsOnGenome).toBe(true)
    expect(model.showLoading).toBe(true)
  })

  test('the menu item says why it is disabled while the query row has none', () => {
    const model = domainsAsked()
    const item = () =>
      model
        .menuItems()
        .find(i => 'label' in i && i.label === 'Show domains on the genome')
    expect(item()).toMatchObject({ disabled: false })
    model.setAnnotations([])
    expect(item()).toMatchObject({
      disabled: true,
      disabledHelpText: expect.stringContaining('shown on QUERY'),
    })
  })

  test('does not hold it once that view has settled', () => {
    const model = domainsAsked()
    expect(model.domainsOnGenome).toBe(true)
    expect(model.showLoading).toBe(false)
  })
})
