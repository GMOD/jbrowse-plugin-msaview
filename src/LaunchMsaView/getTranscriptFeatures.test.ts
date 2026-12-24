import { SimpleFeature } from '@jbrowse/core/util'
import { describe, expect, it } from 'vitest'

import {
  featureMatchesId,
  getTranscriptFeatures,
  getTranscriptLength,
} from './util'

import type { SimpleFeatureSerialized } from '@jbrowse/core/util'

function feature(
  type: string,
  subfeatures: SimpleFeature[] = [],
  extra: Partial<SimpleFeatureSerialized> = {},
) {
  return new SimpleFeature({
    uniqueId: `${type}-${Math.random()}`,
    refName: 'chr1',
    start: 0,
    end: 90,
    type,
    subfeatures: subfeatures.map(s => s.toJSON()),
    ...extra,
  })
}

describe('getTranscriptFeatures', () => {
  it.each(['V_gene_segment', 'C_gene_segment', 'primary_transcript', 'MRNA'])(
    'offers a %s child that has a CDS',
    type => {
      const gene = feature('gene', [
        feature(type, [feature('exon'), feature('CDS')]),
        feature('lnc_RNA', [feature('exon')]),
      ])
      expect(getTranscriptFeatures(gene).map(t => t.get('type'))).toEqual([
        type,
      ])
    },
  )

  it('matches a lowercase cds child', () => {
    const gene = feature('gene', [feature('mRNA', [feature('cds')])])
    expect(getTranscriptFeatures(gene).map(t => t.get('type'))).toEqual([
      'mRNA',
    ])
  })

  it('falls back to the feature itself when it holds the CDS', () => {
    const mrna = feature('mRNA', [feature('exon'), feature('CDS')])
    expect(getTranscriptFeatures(mrna)).toEqual([mrna])
  })

  // NCBI's SARS-CoV-2 ORF1ab: pp1ab in two rows around the ribosomal slip, and
  // pp1a in one, all directly under the gene
  it('offers one transcript per protein where a gene holds the CDS rows of several', () => {
    const cds = (id: string, protein: string, start: number, end: number) =>
      feature('CDS', [], {
        uniqueId: `${id}-${start}`,
        id,
        name: protein,
        protein_id: protein,
        start,
        end,
        phase: 0,
      })
    const gene = feature(
      'gene',
      [
        cds('cds-1', 'YP_009724389.1', 265, 13468),
        cds('cds-1', 'YP_009724389.1', 13467, 21555),
        cds('cds-2', 'YP_009725295.1', 265, 13483),
      ],
      { start: 265, end: 21555 },
    )
    const transcripts = getTranscriptFeatures(gene)
    expect(
      transcripts.map(t => [t.get('name'), getTranscriptLength(t).len]),
    ).toEqual([
      ['YP_009724389.1', 7097],
      ['YP_009725295.1', 4406],
    ])
    expect(new Set(transcripts.map(t => t.id())).size).toBe(2)
    expect(featureMatchesId(transcripts[1]!, 'YP_009725295.1')).toBe(true)
    // the same objects each time, since the picker keys its choice by them
    expect(getTranscriptFeatures(gene)).toBe(transcripts)
  })

  it("keeps a gene's exons together where each CDS row has an ID of its own", () => {
    const row = (id: string, start: number, end: number) =>
      feature('CDS', [], { id, start, end, phase: 0 })
    const gene = feature('gene', [row('a', 0, 30), row('b', 60, 90)])
    expect(getTranscriptFeatures(gene)).toEqual([gene])
    // a ribosomal slip, and a row listed twice
    for (const rows of [
      [row('a', 0, 31), row('b', 30, 90)],
      [row('a', 0, 30), row('b', 0, 30), row('c', 60, 90)],
    ]) {
      const mrna = feature('mRNA', rows)
      expect(getTranscriptFeatures(mrna)).toEqual([mrna])
    }
  })

  // the GFF3 specification's own example, EDEN.3
  it('offers both proteins of an mRNA translated from two starts', () => {
    const row = (id: string, start: number, end: number) =>
      feature('CDS', [], { id, start, end, phase: 0 })
    const mrna = feature('mRNA', [
      row('cds00003', 3300, 3902),
      row('cds00003', 4999, 5500),
      row('cds00004', 3390, 3902),
      row('cds00004', 4999, 5500),
    ])
    expect(
      getTranscriptFeatures(mrna).map(t => getTranscriptLength(t).len),
    ).toEqual([367, 337])
  })

  // an ID with several rows is a protein's, so an exon two share is not one row
  // listed twice, nor a shared base a slip
  it('keeps isoforms apart that share whole exons, or a base', () => {
    const row = (id: string, start: number, end: number) =>
      feature('CDS', [], { id, start, end, phase: 0 })
    const lengths = (rows: SimpleFeature[]) =>
      getTranscriptFeatures(feature('gene', rows)).map(
        t => getTranscriptLength(t).len,
      )
    expect(
      lengths([
        row('a', 0, 90),
        row('a', 200, 290),
        row('a', 400, 490),
        row('b', 0, 90),
        row('b', 400, 490),
      ]),
    ).toEqual([90, 60])
    expect(
      lengths([row('a', 0, 30), row('a', 60, 91), row('b', 90, 180)]),
    ).toEqual([20, 30])
  })

  it('reads a protein_id of two values as one', () => {
    const row = (start: number, end: number) =>
      feature('CDS', [], { start, end, phase: 0, protein_id: ['a', 'b'] })
    const mrna = feature('mRNA', [row(0, 30), row(60, 90)])
    expect(getTranscriptFeatures(mrna)).toEqual([mrna])
  })
})

describe('getTranscriptLength', () => {
  it('counts a lowercase cds', () => {
    expect(getTranscriptLength(feature('mRNA', [feature('cds')]))).toEqual({
      len: 30,
      mod: 0,
    })
  })
})

describe('featureMatchesId', () => {
  it('matches the protein_id of a lowercase cds', () => {
    const mrna = feature('mRNA', [
      feature('cds', [], { protein_id: 'NP_000537.3' }),
    ])
    expect(featureMatchesId(mrna, 'NP_000537.3')).toBe(true)
  })
})
