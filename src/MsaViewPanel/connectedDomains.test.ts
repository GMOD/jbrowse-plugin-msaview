import { genomeToTranscriptSeqMapping } from 'g2p_mapper'
import { MSAModelF } from 'react-msaview'
import { describe, expect, test } from 'vitest'

import { annotationKind, connectedDomains } from './connectedDomains'

import type { DomainSource } from './connectedDomains'
import type { Annotation } from 'react-msaview'

// five codons read from 207 down: 207-205, 204-202, 201-200 then 106 across
// the intron, 105-103, 102-100
const reverseTranscript = genomeToTranscriptSeqMapping({
  refName: 'chr1',
  strand: -1,
  start: 100,
  end: 208,
  subfeatures: [
    { refName: 'chr1', type: 'CDS', start: 100, end: 107, phase: 0 },
    { refName: 'chr1', type: 'CDS', start: 200, end: 208, phase: 0 },
  ],
})

function annotation(
  accession: string,
  start: number,
  end: number,
  id = 'QUERY',
): Annotation {
  return {
    id,
    accession,
    name: `name ${accession}`,
    description: '',
    start,
    end,
  }
}

function byRow(annotations: Annotation[]) {
  const rows: Record<string, Annotation[]> = {}
  for (const a of annotations) {
    rows[a.id] = [...(rows[a.id] ?? []), a]
  }
  return rows
}

function drawnMark(
  annotations: Annotation[],
  fill = (a: Annotation) => `fill-${a.accession}`,
) {
  return {
    features: annotations,
    colors: new Map(annotations.map(a => [a, { fill: fill(a) }])),
  }
}

function marksOf(marks: ReturnType<typeof drawnMark>[]) {
  return {
    markFeatures: marks.map(m => m.features),
    markStyles: marks.map(m => ({ colors: m.colors })),
  }
}

function source(
  annotations: Annotation[],
  overrides: Partial<DomainSource> = {},
): DomainSource {
  return {
    showDomains: true,
    querySeqName: 'QUERY',
    transcriptToMsaMap: reverseTranscript,
    alignmentMarks: [{}],
    scaleOf: channel => ({
      key: channel.field,
      title: channel.field,
      kind: 'ordinal',
      colorOf: () => undefined,
      items: [],
    }),
    annotationsByRow: byRow(annotations),
    ...marksOf([drawnMark(annotations)]),
    annotationTypes: new Map(
      annotations.map(a => [
        a.accession,
        { ...a, name: `legend ${a.accession}` },
      ]),
    ),
    ...overrides,
  }
}

describe('connectedDomains on a reverse-strand transcript', () => {
  test('a domain crossing the exon boundary is one region per exon piece', () => {
    expect(connectedDomains(source([annotation('site', 2, 4)]))).toEqual({
      features: [
        {
          name: 'legend site',
          accession: 'site',
          kind: 'domain',
          regions: [
            { refName: 'chr1', start: 103, end: 107 },
            { refName: 'chr1', start: 200, end: 205 },
          ],
        },
      ],
      colors: {
        accession: {
          field: 'accession',
          scale: {
            type: 'ordinal',
            domain: ['site'],
            range: ['fill-site'],
            names: ['legend site'],
          },
          legend: { title: 'Domains' },
        },
      },
    })
  })

  test('the longest comes first, in the features and the color domain alike', () => {
    const {
      features,
      colors: { accession: color },
    } = connectedDomains(
      source([annotation('site', 2, 4), annotation('domain', 1, 5)]),
    )
    expect(features.map(d => d.accession)).toEqual(['domain', 'site'])
    expect(color.scale.domain).toEqual(['domain', 'site'])
    expect(color.scale.range).toEqual(['fill-domain', 'fill-site'])
    expect(features[0]!.regions).toEqual([
      { refName: 'chr1', start: 100, end: 107 },
      { refName: 'chr1', start: 200, end: 208 },
    ])
  })

  test('a scattered site is one entry, its residues merged where they touch', () => {
    const { features } = connectedDomains(
      source([
        annotation('small', 4, 5),
        annotation('heme', 1, 1),
        annotation('heme', 3, 3),
        annotation('heme', 4, 4),
      ]),
    )
    expect(features.map(d => d.accession)).toEqual(['heme', 'small'])
    expect(features[0]).toEqual({
      name: 'legend heme',
      accession: 'heme',
      kind: 'domain',
      regions: [
        { refName: 'chr1', start: 103, end: 107 },
        { refName: 'chr1', start: 200, end: 202 },
        { refName: 'chr1', start: 205, end: 208 },
      ],
    })
  })

  test('a trimmed query row shifts by querySeqOffset', () => {
    const [domain] = connectedDomains(
      source([annotation('site', 1, 2)], { querySeqOffset: 1 }),
    ).features
    expect(domain!.regions).toEqual([
      { refName: 'chr1', start: 106, end: 107 },
      { refName: 'chr1', start: 200, end: 205 },
    ])
  })

  test('residues past the transcript drop out, and a domain with none left', () => {
    expect(
      connectedDomains(
        source([annotation('tail', 5, 9), annotation('off', 7, 9)]),
      ).features,
    ).toEqual([
      expect.objectContaining({
        accession: 'tail',
        regions: [{ refName: 'chr1', start: 100, end: 103 }],
      }),
    ])
  })

  test('only the query row, and nothing while the overlay is off', () => {
    const annotations = [annotation('other', 1, 5, 'Mouse')]
    expect(connectedDomains(source(annotations)).features).toEqual([])
    expect(
      connectedDomains(
        source([annotation('domain', 1, 5)], { showDomains: false }),
      ),
    ).toEqual({
      features: [],
      colors: {
        accession: {
          field: 'accession',
          scale: { type: 'ordinal', domain: [], range: [], names: [] },
          legend: { title: 'Domains' },
        },
      },
    })
  })
})

test('a MAF row maps one base per residue', () => {
  const [domain] = connectedDomains(
    source([annotation('d', 3, 6)], {
      transcriptToMsaMap: undefined,
      mafRegion: { refName: 'chr2', start: 50, end: 100, assemblyName: 'hg38' },
    }),
  ).features
  expect(domain!.regions).toEqual([{ refName: 'chr2', start: 52, end: 56 }])
})

test('an entry is a site when its featureType names one', () => {
  const { features } = connectedDomains(
    source([
      { ...annotation('heme', 2, 2), featureType: 'Site' },
      { ...annotation('globin', 1, 5), featureType: 'Region' },
      annotation('gff', 1, 4),
    ]),
  )
  expect(features.map(d => [d.accession, d.kind])).toEqual([
    ['globin', 'domain'],
    ['gff', 'domain'],
    ['heme', 'site'],
  ])
})

test.each([
  ['Site', 'site'],
  ['binding_site', 'site'],
  ['Active_site', 'site'],
  ['Conserved_site', 'site'],
  ['Binding site', 'site'],
  ['Region', 'domain'],
  ['protein_match', 'domain'],
  ['Domain', 'domain'],
  ['siteless', 'domain'],
  [undefined, 'domain'],
])('annotationKind(%s) is %s', (featureType, kind) => {
  expect(annotationKind(featureType)).toBe(kind)
})

test("only the features a mark draws are sent, each accession in the first drawing mark's fill", () => {
  const kinase = annotation('kinase', 1, 3)
  const sh2 = annotation('sh2', 4, 5)
  const {
    features,
    colors: { accession: color },
  } = connectedDomains(
    source([kinase, sh2], {
      ...marksOf([
        drawnMark([kinase], () => '#123456'),
        drawnMark([kinase, sh2]),
      ]),
    }),
  )
  expect(features.map(f => f.accession).toSorted()).toEqual(['kinase', 'sh2'])
  expect(
    Object.fromEntries(
      color.scale.domain.map((a, i) => [a, color.scale.range[i]]),
    ),
  ).toEqual({ kinase: '#123456', sh2: 'fill-sh2' })
  expect(
    connectedDomains(
      source([kinase, sh2], marksOf([drawnMark([kinase])])),
    ).features.map(f => f.accession),
  ).toEqual(['kinase'])
  expect(connectedDomains(source([kinase, sh2], marksOf([]))).features).toEqual(
    [],
  )
})

test('a domain in columns the view hides still reaches the genome and the structure', () => {
  const p2gCodon: Record<number, number[]> = {}
  for (let i = 0; i < 10; i++) {
    p2gCodon[i] = [i * 3, i * 3 + 1, i * 3 + 2]
  }
  const model = MSAModelF().create({
    type: 'MsaView',
    data: { msa: '>QUERY\nMKVAW\n>B\nM--AW\n>C\nM--AW\n' },
  })
  model.setAnnotations([annotation('ins', 2, 3), annotation('dom', 1, 5)])
  const read = () =>
    connectedDomains({
      showDomains: model.showDomains,
      querySeqName: 'QUERY',
      annotationsByRow: model.annotationsByRow,
      annotationTypes: model.annotationTypes,
      markFeatures: model.markFeatures,
      markStyles: model.markStyles,
      alignmentMarks: model.alignmentMarks,
      scaleOf: (channel, table) => model.scaleOf(channel, table),
      transcriptToMsaMap: { refName: 'chr1', p2gCodon },
    }).features.map(f => f.accession)
  expect(read()).toEqual(['dom', 'ins'])
  model.setAllowedGappyness(50)
  expect(model.blanks).toEqual([1, 2])
  expect(read()).toEqual(['dom', 'ins'])
})

// react-msaview keys a row's features by the name on screen, and a tree writes
// `hs:TP53` as `hs_TP53`
test('the query row is found under the name the tree gives it', () => {
  const a = { ...annotation('pf1', 1, 1), id: 'hs_TP53' }
  for (const querySeqName of ['hs:TP53', 'hs_TP53']) {
    expect(
      connectedDomains(source([a], { querySeqName })).features,
    ).toHaveLength(1)
  }
})
