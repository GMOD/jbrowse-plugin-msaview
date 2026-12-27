import { getSession } from '@jbrowse/core/util'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { genomeToMSA } from './genomeToMSA'

// Mock getSession
vi.mock('@jbrowse/core/util', () => ({
  getSession: vi.fn(),
}))

const mockGetSession = vi.mocked(getSession)

// What the assembly calls each chromosome. Empty means every name is already
// canonical, which is the config where the raw comparison this replaced
// happened to work.
let aliases: Record<string, string> = {}

// core's assembly throws from getCanonicalRefName until its aliases load, and
// answers `initialized` false until then -- so the stand-in throws too, or the
// guard is asserted against a method that never had the failure mode
let assemblyInitialized = true

function mockSession(session: { hovered: unknown }) {
  mockGetSession.mockReturnValue({
    assemblyManager: {
      get: () => ({
        get initialized() {
          return assemblyInitialized
        },
        getCanonicalRefName: (refName: string) => {
          if (!assemblyInitialized) {
            throw new Error('aliases not loaded')
          }
          return aliases[refName] ?? refName
        },
      }),
    },
    ...session,
  } as any)
}

describe('genomeToMSA', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    aliases = {}
    assemblyInitialized = true
  })

  test('returns undefined when connectedView is not initialized', () => {
    mockSession({
      hovered: {
        hoverFeature: {},
        hoverPosition: { coord: 1005, refName: 'chr1' },
      },
    })

    const model = {
      querySeqName: 'hg38.chr1',
      rowSequence: (name: string) =>
        name === 'hg38.chr1' ? 'ACGTACGTAC' : undefined,
      transcriptToMsaMap: undefined,
      mafRegion: {
        refName: 'chr1',
        start: 1000,
        end: 1010,
        assemblyName: 'hg38',
      },
      connectedView: { initialized: false, assemblyNames: ['hg38'] },
      seqPosToVisibleCol: vi.fn(),
    } as any

    const result = genomeToMSA({ model })
    expect(result).toBeUndefined()
  })

  test('returns undefined when hovered is not valid', () => {
    mockSession({
      hovered: null,
    })

    const model = {
      querySeqName: 'hg38.chr1',
      rowSequence: (name: string) =>
        name === 'hg38.chr1' ? 'ACGTACGTAC' : undefined,
      transcriptToMsaMap: undefined,
      mafRegion: {
        refName: 'chr1',
        start: 1000,
        end: 1010,
        assemblyName: 'hg38',
      },
      connectedView: { initialized: true, assemblyNames: ['hg38'] },
      seqPosToVisibleCol: vi.fn(),
    } as any

    const result = genomeToMSA({ model })
    expect(result).toBeUndefined()
  })

  describe('mafRegion mapping', () => {
    test('returns visible column for valid hover within mafRegion', () => {
      mockSession({
        hovered: {
          hoverFeature: {},
          hoverPosition: { coord: 1005, refName: 'chr1' },
        },
      })

      const mockSeqPosToVisibleCol = vi.fn().mockReturnValue(5)

      const model = {
        querySeqName: 'hg38.chr1',
        rowSequence: (name: string) =>
          name === 'hg38.chr1' ? 'ACGTACGTAC' : undefined,
        transcriptToMsaMap: undefined,
        mafRegion: {
          refName: 'chr1',
          start: 1000,
          end: 1010,
          assemblyName: 'hg38',
        },
        connectedView: {
          initialized: true,
          assemblyNames: ['hg38'],
        },
        seqPosToVisibleCol: mockSeqPosToVisibleCol,
        visibleColToSeqPos: () => 4,
      } as any

      const result = genomeToMSA({ model })

      // hover coord 1005 is 1-based, so the 0-based genome position is 1004,
      // which is ungapped position 4 of a region starting at 1000
      expect(mockSeqPosToVisibleCol).toHaveBeenCalledWith('hg38.chr1', 4)
      expect(result).toBe(5)
    })

    test('a position past the end of the row lights nothing', () => {
      mockSession({
        hovered: {
          hoverFeature: {},
          hoverPosition: { coord: 1009, refName: 'chr1' },
        },
      })

      // react-msaview answers one column past the end for a residue the row
      // does not have, and that column maps back to no residue
      const model = {
        querySeqName: 'hg38.chr1',
        rowSequence: (name: string) =>
          name === 'hg38.chr1' ? 'ACGTACG' : undefined,
        transcriptToMsaMap: undefined,
        mafRegion: {
          refName: 'chr1',
          start: 1000,
          end: 1010,
          assemblyName: 'hg38',
        },
        connectedView: {
          initialized: true,
          assemblyNames: ['hg38'],
        },
        seqPosToVisibleCol: () => 7,
        visibleColToSeqPos: () => undefined,
      } as any

      expect(genomeToMSA({ model })).toBeUndefined()
    })

    test('returns undefined when hover refName does not match mafRegion', () => {
      mockSession({
        hovered: {
          hoverFeature: {},
          hoverPosition: { coord: 1005, refName: 'chr2' },
        },
      })

      const model = {
        querySeqName: 'hg38.chr1',
        rowSequence: (name: string) =>
          name === 'hg38.chr1' ? 'ACGTACGTAC' : undefined,
        transcriptToMsaMap: undefined,
        mafRegion: {
          refName: 'chr1',
          start: 1000,
          end: 1010,
          assemblyName: 'hg38',
        },
        connectedView: {
          initialized: true,
          assemblyNames: ['hg38'],
        },
        seqPosToVisibleCol: vi.fn(),
      } as any

      const result = genomeToMSA({ model })
      expect(result).toBeUndefined()
    })

    test('returns undefined when hover coord is before mafRegion start', () => {
      // 1-based coord 1000 is the 0-based base 999, one before the region
      mockSession({
        hovered: {
          hoverFeature: {},
          hoverPosition: { coord: 1000, refName: 'chr1' },
        },
      })

      const model = {
        querySeqName: 'hg38.chr1',
        rowSequence: (name: string) =>
          name === 'hg38.chr1' ? 'ACGTACGTAC' : undefined,
        transcriptToMsaMap: undefined,
        mafRegion: {
          refName: 'chr1',
          start: 1000,
          end: 1010,
          assemblyName: 'hg38',
        },
        connectedView: {
          initialized: true,
          assemblyNames: ['hg38'],
        },
        seqPosToVisibleCol: vi.fn(),
      } as any

      const result = genomeToMSA({ model })
      expect(result).toBeUndefined()
    })

    test('returns undefined when hover coord is at or after mafRegion end', () => {
      // 1-based coord 1011 is the 0-based base 1010, one past the region
      mockSession({
        hovered: {
          hoverFeature: {},
          hoverPosition: { coord: 1011, refName: 'chr1' },
        },
      })

      const model = {
        querySeqName: 'hg38.chr1',
        rowSequence: (name: string) =>
          name === 'hg38.chr1' ? 'ACGTACGTAC' : undefined,
        transcriptToMsaMap: undefined,
        mafRegion: {
          refName: 'chr1',
          start: 1000,
          end: 1010,
          assemblyName: 'hg38',
        },
        connectedView: {
          initialized: true,
          assemblyNames: ['hg38'],
        },
        seqPosToVisibleCol: vi.fn(),
      } as any

      const result = genomeToMSA({ model })
      expect(result).toBeUndefined()
    })

    test('returns undefined when assembly does not match', () => {
      mockSession({
        hovered: {
          hoverFeature: {},
          hoverPosition: { coord: 1005, refName: 'chr1' },
        },
      })

      const model = {
        querySeqName: 'hg38.chr1',
        rowSequence: (name: string) =>
          name === 'hg38.chr1' ? 'ACGTACGTAC' : undefined,
        transcriptToMsaMap: undefined,
        mafRegion: {
          refName: 'chr1',
          start: 1000,
          end: 1010,
          assemblyName: 'hg38',
        },
        connectedView: {
          initialized: true,
          assemblyNames: ['mm39'], // Different assembly
        },
        seqPosToVisibleCol: vi.fn(),
      } as any

      const result = genomeToMSA({ model })
      expect(result).toBeUndefined()
    })
  })

  describe('transcriptToMsaMap mapping (original behavior)', () => {
    test('returns visible column using g2p mapping', () => {
      mockSession({
        hovered: {
          hoverFeature: {},
          hoverPosition: { coord: 1005, refName: 'chr1' },
        },
      })

      const mockSeqPosToVisibleCol = vi.fn().mockReturnValue(10)

      const model = {
        querySeqName: 'QUERY',
        querySeqOffset: 0,
        rowSequence: (name: string) =>
          name === 'QUERY' ? 'MKVLTAEEK' : undefined,
        transcriptToMsaMap: {
          refName: 'chr1',
          // g2p is keyed by 0-based genome position, the hover coord is 1-based
          g2p: { 1004: 10 },
        },
        mafRegion: undefined,
        connectedView: { initialized: true, assemblyNames: ['hg38'] },
        seqPosToVisibleCol: mockSeqPosToVisibleCol,
        visibleColToSeqPos: (_name: string, col: number) => col,
      } as any

      const result = genomeToMSA({ model })

      expect(mockSeqPosToVisibleCol).toHaveBeenCalledWith('QUERY', 10)
      expect(result).toBe(10)
    })

    test('returns undefined when the hover is on another refName', () => {
      // session.hovered is global, so a hover on an unrelated chromosome can
      // carry a coordinate that happens to be a g2p key
      mockSession({
        hovered: {
          hoverFeature: {},
          hoverPosition: { coord: 1005, refName: 'chr2' },
        },
      })

      const mockSeqPosToVisibleCol = vi.fn()
      const model = {
        querySeqName: 'QUERY',
        rowSequence: (name: string) =>
          name === 'QUERY' ? 'MKVLTAEEK' : undefined,
        transcriptToMsaMap: {
          refName: 'chr1',
          g2p: { 1004: 10 },
        },
        mafRegion: undefined,
        connectedView: { initialized: true, assemblyNames: ['hg38'] },
        seqPosToVisibleCol: mockSeqPosToVisibleCol,
      } as any

      expect(genomeToMSA({ model })).toBeUndefined()
      expect(mockSeqPosToVisibleCol).not.toHaveBeenCalled()
    })

    // a pasted alignment often carries only the region BLAST aligned, and
    // querySeqOffset says how much of the protein comes before it
    test('shifts a trimmed query row by querySeqOffset', () => {
      mockSession({
        hovered: {
          hoverFeature: {},
          hoverPosition: { coord: 1005, refName: 'chr1' },
        },
      })

      const seqPosToVisibleCol = vi.fn((_name: string, pos: number) => pos)
      const model = {
        querySeqName: 'QUERY',
        querySeqOffset: 4,
        rowSequence: (name: string) =>
          name === 'QUERY' ? 'MKVLTAEEK' : undefined,
        transcriptToMsaMap: { refName: 'chr1', g2p: { 1004: 10 } },
        mafRegion: undefined,
        connectedView: { initialized: true, assemblyNames: ['hg38'] },
        seqPosToVisibleCol,
        visibleColToSeqPos: (_name: string, col: number) => col,
      } as any

      expect(genomeToMSA({ model })).toBe(6)
      expect(seqPosToVisibleCol).toHaveBeenCalledWith('QUERY', 6)
    })

    test('maps nothing for a residue before the trimmed row starts', () => {
      mockSession({
        hovered: {
          hoverFeature: {},
          hoverPosition: { coord: 1005, refName: 'chr1' },
        },
      })

      const seqPosToVisibleCol = vi.fn((_name: string, pos: number) => pos)
      const model = {
        querySeqName: 'QUERY',
        querySeqOffset: 20,
        rowSequence: (name: string) =>
          name === 'QUERY' ? 'MKVLTAEEK' : undefined,
        transcriptToMsaMap: { refName: 'chr1', g2p: { 1004: 10 } },
        mafRegion: undefined,
        connectedView: { initialized: true, assemblyNames: ['hg38'] },
        seqPosToVisibleCol,
        visibleColToSeqPos: (_name: string, col: number) => col,
      } as any

      expect(genomeToMSA({ model })).toBeUndefined()
      expect(seqPosToVisibleCol).not.toHaveBeenCalled()
    })

    // react-msaview answers one column past the end for a residue the row does
    // not have, which would light the last column for everything beyond it
    test('maps nothing for a residue the row stops short of', () => {
      mockSession({
        hovered: {
          hoverFeature: {},
          hoverPosition: { coord: 1005, refName: 'chr1' },
        },
      })

      const model = {
        querySeqName: 'QUERY',
        querySeqOffset: 0,
        rowSequence: (name: string) => (name === 'QUERY' ? 'MKV' : undefined),
        transcriptToMsaMap: { refName: 'chr1', g2p: { 1004: 10 } },
        mafRegion: undefined,
        connectedView: { initialized: true, assemblyNames: ['hg38'] },
        seqPosToVisibleCol: () => 3,
        visibleColToSeqPos: () => undefined,
      } as any

      expect(genomeToMSA({ model })).toBeUndefined()
    })

    test('returns undefined when g2p has no mapping for coord', () => {
      mockSession({
        hovered: {
          hoverFeature: {},
          hoverPosition: { coord: 1005, refName: 'chr1' },
        },
      })

      const model = {
        querySeqName: 'QUERY',
        rowSequence: (name: string) =>
          name === 'QUERY' ? 'MKVLTAEEK' : undefined,
        transcriptToMsaMap: {
          refName: 'chr1',
          g2p: { 1000: 0 }, // No entry for 1004
        },
        mafRegion: undefined,
        connectedView: { initialized: true, assemblyNames: ['hg38'] },
        seqPosToVisibleCol: vi.fn(),
      } as any

      const result = genomeToMSA({ model })
      expect(result).toBeUndefined()
    })
  })

  test('reads a hover in the connected view, and none in another', () => {
    const model = {
      querySeqName: 'QUERY',
      querySeqOffset: 0,
      rowSequence: (name: string) =>
        name === 'QUERY' ? 'MKVLTAEEK' : undefined,
      transcriptToMsaMap: { refName: 'chr1', g2p: { 1004: 7 } },
      mafRegion: undefined,
      connectedView: { id: 'lgv1', initialized: true, assemblyNames: ['hg38'] },
      seqPosToVisibleCol: (_name: string, pos: number) => pos,
      visibleColToSeqPos: (_name: string, col: number) => col,
    } as any
    const hoverPosition = { coord: 1005, refName: 'chr1' }

    mockSession({ hovered: { hoverPosition, viewId: 'lgv1' } })
    expect(genomeToMSA({ model })).toBe(7)
    // chr1 of another assembly, say
    mockSession({ hovered: { hoverPosition, viewId: 'lgv2' } })
    expect(genomeToMSA({ model })).toBeUndefined()
  })

  test('of a connected view showing two genomes, reads a hover on its own', () => {
    const hg38 = { initialized: true, getCanonicalRefName: (r: string) => r }
    const mm39 = { ...hg38 }
    const assemblies: Record<string, unknown> = { hg38, GRCh38: hg38, mm39 }
    const shared = {
      connectedView: { initialized: true, assemblyNames: ['hg38', 'mm39'] },
      querySeqName: 'QUERY',
      querySeqOffset: 0,
      rowSequence: () => 'MKVLTAEEK',
      seqPosToVisibleCol: (_name: string, pos: number) => pos,
      visibleColToSeqPos: (_name: string, col: number) => col,
    }
    const transcript = {
      ...shared,
      transcriptToMsaMap: { refName: 'chr1', g2p: { 1004: 7 } },
    } as any
    const maf = {
      ...shared,
      mafRegion: {
        refName: 'chr1',
        start: 1000,
        end: 1010,
        assemblyName: 'mm39',
      },
    } as any
    const columns = (assemblyName: string) => {
      mockGetSession.mockReturnValue({
        assemblyManager: { get: (name: string) => assemblies[name] },
        hovered: {
          hoverPosition: { coord: 1005, refName: 'chr1', assemblyName },
        },
      } as any)
      return [transcript, maf].map(model => genomeToMSA({ model }))
    }
    expect(columns('hg38')).toEqual([7, undefined])
    expect(columns('GRCh38')).toEqual([7, undefined])
    expect(columns('mm39')).toEqual([undefined, 4])
  })

  test('returns undefined when neither mafRegion nor transcriptToMsaMap is set', () => {
    mockSession({
      hovered: {
        hoverFeature: {},
        hoverPosition: { coord: 1005, refName: 'chr1' },
      },
    })

    const model = {
      querySeqName: 'QUERY',
      rowSequence: (name: string) =>
        name === 'QUERY' ? 'MKVLTAEEK' : undefined,
      transcriptToMsaMap: undefined,
      mafRegion: undefined,
      connectedView: { initialized: true, assemblyNames: ['hg38'] },
      seqPosToVisibleCol: vi.fn(),
    } as any

    const result = genomeToMSA({ model })
    expect(result).toBeUndefined()
  })

  test('returns undefined when querySeqName names no row here', () => {
    mockSession({
      hovered: {
        hoverFeature: {},
        hoverPosition: { coord: 1005, refName: 'chr1' },
      },
    })

    const seqPosToVisibleCol = vi.fn(() => 0)
    const model = {
      querySeqName: 'QUERY',
      rowSequence: (name: string) =>
        name === 'some_other_row' ? 'MKVLTAEEK' : undefined,
      transcriptToMsaMap: { refName: 'chr1', g2p: { 1004: 3 } },
      mafRegion: undefined,
      connectedView: { initialized: true, assemblyNames: ['hg38'] },
      seqPosToVisibleCol,
    } as any

    expect(genomeToMSA({ model })).toBeUndefined()
    expect(seqPosToVisibleCol).not.toHaveBeenCalled()
  })

  test('a query row folded into a collapsed clade still maps', () => {
    mockSession({
      hovered: {
        hoverFeature: {},
        hoverPosition: { coord: 1005, refName: 'chr1' },
      },
    })

    const model = {
      querySeqName: 'QUERY',
      querySeqOffset: 0,
      rows: [['collapsed_clade', 'MKVLTAEEK']],
      rowSequence: (name: string) =>
        name === 'QUERY' ? 'MKVLTAEEK' : undefined,
      transcriptToMsaMap: { refName: 'chr1', g2p: { 1004: 3 } },
      mafRegion: undefined,
      connectedView: { initialized: true, assemblyNames: ['hg38'] },
      seqPosToVisibleCol: (_name: string, pos: number) => pos,
      visibleColToSeqPos: (_name: string, col: number) => col,
    } as any

    expect(genomeToMSA({ model })).toBe(3)
  })

  // A hover names the chromosome the assembly's way and the transcript names it
  // the annotation file's way, so on GENCODE-on-hg38 -- jbrowse.org's own
  // config -- the two are '1' and 'chr1' and pointing at a codon lit nothing.
  describe('a config whose assembly and annotation spell the refName apart', () => {
    beforeEach(() => {
      aliases = { chr1: '1', chr2: '2' }
    })

    test('maps a hover named 1 onto a transcript named chr1', () => {
      mockSession({
        hovered: {
          hoverFeature: {},
          hoverPosition: { coord: 1005, refName: '1' },
        },
      })

      const seqPosToVisibleCol = vi.fn().mockReturnValue(10)
      const model = {
        querySeqName: 'QUERY',
        querySeqOffset: 0,
        rowSequence: (name: string) =>
          name === 'QUERY' ? 'MKVLTAEEK' : undefined,
        transcriptToMsaMap: { refName: 'chr1', g2p: { 1004: 10 } },
        mafRegion: undefined,
        connectedView: { initialized: true, assemblyNames: ['hg38'] },
        seqPosToVisibleCol,
        visibleColToSeqPos: (_name: string, col: number) => col,
      } as any

      expect(genomeToMSA({ model })).toBe(10)
      expect(seqPosToVisibleCol).toHaveBeenCalledWith('QUERY', 10)
    })

    // the gate still has to reject another chromosome, which is the whole
    // reason it is there
    test('still rejects a hover on another chromosome', () => {
      mockSession({
        hovered: {
          hoverFeature: {},
          hoverPosition: { coord: 1005, refName: '2' },
        },
      })

      const seqPosToVisibleCol = vi.fn()
      const model = {
        querySeqName: 'QUERY',
        rowSequence: (name: string) =>
          name === 'QUERY' ? 'MKVLTAEEK' : undefined,
        transcriptToMsaMap: { refName: 'chr1', g2p: { 1004: 10 } },
        mafRegion: undefined,
        connectedView: { initialized: true, assemblyNames: ['hg38'] },
        seqPosToVisibleCol,
      } as any

      expect(genomeToMSA({ model })).toBeUndefined()
      expect(seqPosToVisibleCol).not.toHaveBeenCalled()
    })

    // this runs from a hover autorun, and mafRegion names an assembly off a
    // frozen spec that nothing here waited for -- so the aliases may not be
    // loaded, and asking for them throws
    test('falls back to the raw name while the aliases are still loading', () => {
      assemblyInitialized = false
      mockSession({
        hovered: {
          hoverFeature: {},
          hoverPosition: { coord: 1005, refName: 'chr1' },
        },
      })

      const seqPosToVisibleCol = vi.fn().mockReturnValue(10)
      const model = {
        querySeqName: 'QUERY',
        querySeqOffset: 0,
        rowSequence: (name: string) =>
          name === 'QUERY' ? 'MKVLTAEEK' : undefined,
        transcriptToMsaMap: { refName: 'chr1', g2p: { 1004: 10 } },
        mafRegion: undefined,
        connectedView: { initialized: true, assemblyNames: ['hg38'] },
        seqPosToVisibleCol,
        visibleColToSeqPos: (_name: string, col: number) => col,
      } as any

      expect(() => genomeToMSA({ model })).not.toThrow()
      // both sides spell it 'chr1' here, so the raw comparison still answers
      expect(genomeToMSA({ model })).toBe(10)
    })

    test('maps a hover named 1 into a mafRegion named chr1', () => {
      mockSession({
        hovered: {
          hoverFeature: {},
          hoverPosition: { coord: 1005, refName: '1' },
        },
      })

      const seqPosToVisibleCol = vi.fn().mockReturnValue(5)
      const model = {
        querySeqName: 'hg38.chr1',
        rowSequence: (name: string) =>
          name === 'hg38.chr1' ? 'ACGTACGTAC' : undefined,
        transcriptToMsaMap: undefined,
        mafRegion: {
          refName: 'chr1',
          start: 1000,
          end: 1010,
          assemblyName: 'hg38',
        },
        connectedView: { initialized: true, assemblyNames: ['hg38'] },
        seqPosToVisibleCol,
        visibleColToSeqPos: () => 4,
      } as any

      expect(genomeToMSA({ model })).toBe(5)
      expect(seqPosToVisibleCol).toHaveBeenCalledWith('hg38.chr1', 4)
    })
  })
})
