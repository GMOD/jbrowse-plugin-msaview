import { describe, expect, test } from 'vitest'

import {
  MAX_CODING_BASES,
  proteinPositionsInRange,
  rowUnitOf,
  transcriptMapping,
} from './transcriptMap'

import type { TranscriptMap } from './transcriptMap'

function cds(start: number, end: number, extra: Record<string, unknown> = {}) {
  return { type: 'CDS', start, end, ...extra }
}

function mapped(feature: unknown): TranscriptMap {
  const mapping = transcriptMapping(feature)
  if ('reason' in mapping) {
    throw new Error(`expected the transcript to map: ${mapping.reason}`)
  }
  return mapping.map
}

function unmappedReason(feature: unknown) {
  const mapping = transcriptMapping(feature)
  return 'reason' in mapping ? mapping.reason : undefined
}

function transcript(extra: Record<string, unknown> = {}) {
  return {
    refName: 'chr1',
    strand: 1,
    start: 100,
    end: 200,
    subfeatures: [cds(100, 106), { type: 'exon', start: 90, end: 106 }],
    ...extra,
  }
}

describe('transcriptMapping on a malformed transcript', () => {
  test.each([
    ['nothing', null, /not a feature/],
    ['no refName', transcript({ refName: undefined }), /no refName/],
    ['no strand', transcript({ strand: undefined }), /strand is undefined/],
    ['a GFF strand string', transcript({ strand: '+' }), /strand is "\+"/],
    ['no subfeatures', transcript({ subfeatures: undefined }), /no CDS/],
    [
      'only exons',
      transcript({ subfeatures: [{ type: 'exon', start: 1, end: 9 }] }),
      /no CDS/,
    ],
    ['a zero-length CDS', transcript({ subfeatures: [cds(5, 5)] }), /no CDS/],
    [
      'string coordinates',
      transcript({ subfeatures: [{ type: 'CDS', start: '1', end: '9' }] }),
      /no CDS/,
    ],
    [
      'a CDS spanning a chromosome',
      transcript({ subfeatures: [cds(0, MAX_CODING_BASES + 1)] }),
      /more than any real transcript/,
    ],
  ])('%s maps to nothing and says why', (_, feature, reason) => {
    expect(unmappedReason(feature)).toMatch(reason)
  })

  test('a CDS that is not a multiple of 3 still maps its whole codons', () => {
    const map = mapped(transcript({ subfeatures: [cds(100, 107)] }))
    expect(map.g2p[100]).toBe(0)
    expect(map.g2p[105]).toBe(1)
    expect(map.g2p[106]).toBe(2)
  })

  test.each([
    ['1', 1],
    [2, 2],
    ['.', 0],
    [7, 0],
    [null, 0],
  ])('a phase of %j reads as %i', (phase, expected) => {
    const map = mapped(transcript({ subfeatures: [cds(100, 109, { phase })] }))
    expect(map.g2p[100 + expected]).toBe(expected ? 1 : 0)
  })

  test('the malformed CDS rows are dropped and the well-formed ones kept', () => {
    const map = mapped(
      transcript({
        subfeatures: [cds(100, 103), { type: 'CDS', start: 'x', end: 5 }],
      }),
    )
    expect(map.codingPositions).toEqual([100, 101, 102])
  })
})

describe('transcriptMap reads the CDS rows translation reads', () => {
  test('a lowercase cds row', () => {
    const map = mapped(
      transcript({ subfeatures: [{ ...cds(100, 103), type: 'cds' }] }),
    )
    expect(map.codingPositions).toEqual([100, 101, 102])
  })

  test('a standalone CDS, as its own one segment', () => {
    const polyprotein = transcript({
      type: 'CDS',
      start: 100,
      end: 106,
      subfeatures: [
        { type: 'mature_protein_region_of_CDS', start: 100, end: 103 },
      ],
    })
    expect(mapped(polyprotein).codingPositions).toEqual([
      100, 101, 102, 103, 104, 105,
    ])
  })
})

describe('proteinPositionsInRange', () => {
  const map = mapped(
    transcript({
      subfeatures: [cds(0, 3), cds(10_000, 10_003), cds(20_000, 20_003)],
    }),
  )

  test('a range across the introns yields each codon once', () => {
    expect([...proteinPositionsInRange(map, 0, 20_003)]).toEqual([0, 1, 2])
  })

  test('a range inside an intron yields nothing', () => {
    expect(proteinPositionsInRange(map, 5, 9_999).size).toBe(0)
  })

  test('the range is half-open', () => {
    expect([...proteinPositionsInRange(map, 10_002, 20_000)]).toEqual([1])
  })

  test('on the reverse strand the positions still come from g2p', () => {
    const reverse = mapped(
      transcript({ strand: -1, subfeatures: [cds(0, 3), cds(10_000, 10_003)] }),
    )
    expect([...proteinPositionsInRange(reverse, 0, 3)]).toEqual([1])
    expect([...proteinPositionsInRange(reverse, 10_000, 10_003)]).toEqual([0])
  })

  // SARS-CoV-2's ORF1ab, join(266..13468,13468..21555) of NC_045512.2: base
  // 13468 ends N4401 and starts R4402. A structure publishes a hovered residue
  // as its codon
  describe('a codon beside a ribosomal slip', () => {
    const orf1ab = mapped(
      transcript({ subfeatures: [cds(265, 13_468), cds(13_467, 21_555)] }),
    )

    test('names its own residue alone', () => {
      for (const pos of [4399, 4400, 4401, 4402]) {
        const codon = orf1ab.p2gCodon[pos]!
        expect([
          ...proteinPositionsInRange(orf1ab, codon[0]!, codon[2]! + 1),
        ]).toEqual([pos])
      }
    })

    test('the base both read names both', () => {
      expect([...proteinPositionsInRange(orf1ab, 13_467, 13_468)]).toEqual([
        4400, 4401,
      ])
    })
  })
})

// An alignment of CDS nucleotides: the query row is the coding sequence, so a
// position is a base. F12 across mammals is the case, where four cetaceans
// share a one-base deletion that no protein alignment shows
describe('a query row counted in coding bases', () => {
  function bases(feature: unknown): TranscriptMap {
    const mapping = transcriptMapping(feature, 'base')
    if ('reason' in mapping) {
      throw new Error(`expected the transcript to map: ${mapping.reason}`)
    }
    return mapping.map
  }

  test('each base is its own position, across an intron', () => {
    const map = bases(
      transcript({ subfeatures: [cds(100, 104), cds(200, 202)] }),
    )
    expect(map.p2gCodon).toEqual({
      0: [100],
      1: [101],
      2: [102],
      3: [103],
      4: [200],
      5: [201],
    })
    expect(map.g2p[103]).toBe(3)
    expect(map.g2p[200]).toBe(4)
    expect(map.codingPositions).toEqual([100, 101, 102, 103, 200, 201])
  })

  test('on the reverse strand the first base is the highest coordinate', () => {
    const map = bases(
      transcript({ strand: -1, subfeatures: [cds(0, 3), cds(10_000, 10_003)] }),
    )
    expect(map.p2gCodon[0]).toEqual([10_002])
    expect(map.p2gCodon[3]).toEqual([2])
    expect(map.g2p[0]).toBe(5)
  })

  test('a first CDS that opens mid-codon still counts from its first base', () => {
    const map = bases(
      transcript({ subfeatures: [cds(100, 108, { phase: 2 })] }),
    )
    expect(map.g2p[100]).toBe(0)
    expect(map.g2p[107]).toBe(7)
  })

  test('a codon a structure publishes names its three bases', () => {
    // exon 1 holds four bases, so the second codon is 103, 200 and 201
    const map = bases(
      transcript({ subfeatures: [cds(100, 104), cds(200, 205)] }),
    )
    expect([
      ...proteinPositionsInRange(map, 103, 104),
      ...proteinPositionsInRange(map, 200, 202),
    ]).toEqual([3, 4, 5])
  })

  test('the base a slipped ribosome reads twice is two positions', () => {
    const orf1ab = bases(
      transcript({ subfeatures: [cds(265, 13_468), cds(13_467, 21_555)] }),
    )
    expect(orf1ab.p2gCodon[13_202]).toEqual([13_467])
    expect(orf1ab.p2gCodon[13_203]).toEqual([13_467])
    expect([...proteinPositionsInRange(orf1ab, 13_467, 13_468)]).toEqual([
      13_202, 13_203,
    ])
  })
})

describe('what the query row counts', () => {
  // six coding bases, so two codons
  const feature = transcript()

  test('a protein row counts residues whatever its length', () => {
    expect(rowUnitOf(feature, { nucleotide: false, letters: 6 })).toBe(
      'residue',
    )
  })

  test('a nucleotide row longer than the protein is the coding sequence', () => {
    expect(rowUnitOf(feature, { nucleotide: true, letters: 6 })).toBe('base')
  })

  // MK is two residues, and M and K are also nucleotide ambiguity codes
  test('a peptide spelt in nucleotide codes still counts residues', () => {
    expect(rowUnitOf(feature, { nucleotide: true, letters: 2 })).toBe('residue')
  })

  test('a transcript that does not map counts residues', () => {
    expect(rowUnitOf(null, { nucleotide: true, letters: 6 })).toBe('residue')
  })
})
