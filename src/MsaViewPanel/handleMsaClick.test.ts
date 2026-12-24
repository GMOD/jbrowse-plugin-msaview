import { describe, expect, test, vi } from 'vitest'

import stateModelFactory from './model'

const aliases: Record<string, string> = { chr1: '1' }

vi.mock('@jbrowse/core/util', async importOriginal => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getSession: () => session,
}))

const centerAtCalls: [number, string][] = []
const navToLocations = vi.fn(async () => {})

const connectedView = (displayedRefName: string) => ({
  id: 'lgv1',
  type: 'LinearGenomeView',
  assemblyNames: ['hg38'] as string[],
  displayedRegions: [{ refName: displayedRefName, start: 0, end: 1000 }],
  centerAt: (coord: number, refName: string) => {
    centerAtCalls.push([coord, refName])
  },
  navTo: vi.fn(),
  navToLocations,
  width: 800,
  bpPerPx: 1,
})

let session = {
  views: [connectedView('1')],
  hovered: undefined,
  assemblyManager: {
    get: () => ({
      initialized: true,
      getCanonicalRefName: (refName: string) => aliases[refName] ?? refName,
    }),
  },
}

function clickColumn({
  displayed,
  refName,
}: {
  displayed: string | (typeof session)['views'][number]
  refName: string
}) {
  centerAtCalls.length = 0
  session = {
    ...session,
    views: [
      typeof displayed === 'string' ? connectedView(displayed) : displayed,
    ],
  }
  const model = stateModelFactory().create({
    type: 'MsaView',
    id: 'msaview1',
    connectedViewId: 'lgv1',
    querySeqName: 'hg38.chr1',
    mafRegion: { refName, start: 500, end: 510, assemblyName: 'hg38' },
  })
  model.setMSA('>hg38.chr1\nACGTACGTAC')
  model.handleMsaClick(3)
  return centerAtCalls
}

describe('clicking an alignment column recenters the connected view', () => {
  test('on the name the view displays when the feature uses an alias', () => {
    expect(clickColumn({ displayed: '1', refName: 'chr1' })).toEqual([
      [503, '1'],
    ])
  })

  test('on the feature name when it is already a displayed region', () => {
    expect(clickColumn({ displayed: 'chr1', refName: 'chr1' })).toEqual([
      [503, 'chr1'],
    ])
  })

  test('not at all while the view shows nothing', () => {
    navToLocations.mockClear()
    const empty = {
      ...connectedView('1'),
      assemblyNames: [],
      displayedRegions: [],
    }
    expect(clickColumn({ displayed: empty, refName: 'chr1' })).toEqual([])
    expect(navToLocations).not.toHaveBeenCalled()
  })

  test('on the chromosome of the codon when the view displays another, at the zoom it has', () => {
    expect(clickColumn({ displayed: '2', refName: 'chr1' })).toEqual([])
    expect(navToLocations).toHaveBeenLastCalledWith(
      [{ refName: 'chr1', start: 103, end: 904 }],
      'hg38',
    )
  })
})

describe('zooming to base level', () => {
  const exon = (start: number, end: number) => ({ refName: 'chr1', start, end })
  function click(displayedRegions: ReturnType<typeof exon>[], col: number) {
    const view = {
      ...connectedView('chr1'),
      displayedRegions,
      navToMultiple: vi.fn(),
    }
    navToLocations.mockClear()
    session = { ...session, views: [view] }
    const model = stateModelFactory().create({
      type: 'MsaView',
      id: 'msaview1',
      connectedViewId: 'lgv1',
      zoomToBaseLevel: true,
      querySeqName: 'q',
      // residue 2's codon is one base of the first exon and two of the second
      connectedFeature: {
        refName: 'chr1',
        strand: 1,
        start: 100,
        end: 208,
        subfeatures: [
          { type: 'CDS', start: 100, end: 104, phase: 0 },
          { type: 'CDS', start: 200, end: 208, phase: 0 },
        ],
      },
      data: { msa: '>q\nMKVL\n>r\nMKIL\n' },
    })
    model.handleMsaClick(col)
    return view
  }

  test('spans the intron a codon is split by, and joins its pieces where the view leaves the intron out', () => {
    const whole = click([exon(0, 1000)], 1)
    expect(whole.navTo).toHaveBeenCalledWith(exon(103, 202))
    const collapsed = click([exon(90, 104), exon(200, 220)], 1)
    expect(collapsed.navTo).not.toHaveBeenCalled()
    expect(collapsed.navToMultiple).toHaveBeenCalledWith([
      exon(103, 104),
      exon(200, 202),
    ])
  })

  test('displays the chromosome when the view is elsewhere', () => {
    const view = click([{ refName: 'chr2', start: 0, end: 1000 }], 0)
    expect(view.navTo).not.toHaveBeenCalled()
    expect(navToLocations).toHaveBeenCalledWith([exon(100, 103)], 'hg38')
  })
})
