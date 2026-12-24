import { expect, test, vi } from 'vitest'

import { fetchProteinDomains } from '../utils/ncbiDomains'
import { loadProteinDomains } from './loadProteinDomains'

vi.mock('../utils/ncbiDomains', () => ({ fetchProteinDomains: vi.fn() }))

const MATCH = {
  signature: {
    entry: { accession: 'cd00093', name: 'HTH_XRE', description: 'a domain' },
  },
  locations: [{ start: 5, end: 40 }],
  featureType: 'Region' as const,
}

function model(
  treeMetadata: Record<string, Record<string, string>>,
  row = 'M'.repeat(100),
) {
  return {
    rowData: treeMetadata,
    rowSequence: () => row,
    setAnnotations: vi.fn(),
  }
}

test('an accession row becomes one annotation per location, keyed by row name', async () => {
  vi.mocked(fetchProteinDomains).mockResolvedValue({
    byAccession: new Map([
      ['NP_1', { matches: [MATCH], sequence: 'M'.repeat(100) }],
    ]),
    failure: undefined,
  })
  const self = model({
    QUERY: { Accession: 'NP_1' },
    other: { 'Scientific name': 'Mus musculus' },
  })

  expect(await loadProteinDomains(self)).toBeUndefined()

  expect(self.setAnnotations).toHaveBeenCalledWith([
    {
      id: 'QUERY',
      accession: 'cd00093',
      name: 'HTH_XRE',
      description: 'a domain',
      featureType: 'Region',
      start: 5,
      end: 40,
    },
  ])
})

test('proteins with no CDD annotation leave the overlay alone', async () => {
  vi.mocked(fetchProteinDomains).mockResolvedValue({
    byAccession: new Map([['NP_1', { matches: [] }]]),
    failure: undefined,
  })
  const self = model({ QUERY: { Accession: 'NP_1' } })

  expect(await loadProteinDomains(self)).toBeUndefined()
  expect(self.setAnnotations).not.toHaveBeenCalled()
})

test('a fetch that failed outright throws its failure', async () => {
  const failure = new Error('HTTP 429 fetching efetch')
  vi.mocked(fetchProteinDomains).mockResolvedValue({
    byAccession: new Map(),
    failure,
  })
  const self = model({ QUERY: { Accession: 'NP_1' } })

  await expect(loadProteinDomains(self)).rejects.toMatchObject({
    message: 'HTTP 429 fetching efetch',
    cause: failure,
  })
  expect(self.setAnnotations).not.toHaveBeenCalled()
})

test('a fetch that half failed draws what loaded and names what did not', async () => {
  vi.mocked(fetchProteinDomains).mockResolvedValue({
    byAccession: new Map([
      ['NP_1', { matches: [MATCH], sequence: 'M'.repeat(100) }],
    ]),
    failure: new Error('HTTP 429 fetching efetch'),
  })
  const self = model({
    QUERY: { Accession: 'NP_1' },
    mouse: { Accession: 'NP_2' },
  })

  expect(await loadProteinDomains(self)).toBe(
    'Protein domains loaded for 1 of 2 proteins; NCBI failed on the rest: HTTP 429 fetching efetch',
  )
  expect(self.setAnnotations).toHaveBeenCalledTimes(1)
})

// a search hit's row is the matched region, and NCBI numbers the whole protein
test("a row holding part of its protein draws the domain on the row's own residues, cut to them", async () => {
  vi.mocked(fetchProteinDomains).mockResolvedValue({
    byAccession: new Map([
      [
        'P1',
        {
          matches: [
            {
              ...MATCH,
              locations: [
                { start: 5, end: 40 },
                { start: 111, end: 130 },
                { start: 190, end: 260 },
                { start: 300, end: 310 },
              ],
            },
          ],
          sequence: 'M'.repeat(500),
        },
      ],
    ]),
    failure: undefined,
  })
  // residues 21-200 of the protein, with a gap
  const self = model(
    { hit: { Accession: 'P1', Region: '21-200' } },
    `${'M'.repeat(90)}--${'M'.repeat(90)}`,
  )
  expect(await loadProteinDomains(self)).toBeUndefined()
  expect(
    self.setAnnotations.mock.calls[0]![0].map(
      (a: { start: number; end: number }) => [a.start, a.end],
    ),
  ).toEqual([
    [1, 20],
    [91, 110],
    [170, 180],
  ])
})

const PROTEIN = Array.from(
  { length: 100 },
  (_, i) => 'ACDEFGHIKLMNPQRSTVWY'[((i * i + 3 * i) % 97) % 20],
).join('')

function rowsOf(
  row: string,
  extra: Record<string, Record<string, string>> = {},
) {
  vi.mocked(fetchProteinDomains).mockResolvedValue({
    byAccession: new Map([
      ['P1', { matches: [MATCH], sequence: PROTEIN }],
      ['P2', { matches: [MATCH], sequence: PROTEIN }],
    ]),
    failure: undefined,
  })
  return {
    ...model({ hit: { Accession: 'P1' }, ...extra }),
    rowSequence: (name: string) => (name === 'hit' ? row : undefined),
  }
}

// a search saved before its row data said which part each row holds
test.each([
  ['the start of its protein', PROTEIN.slice(0, 95), [5, 40]],
  ['the middle of it', PROTEIN.slice(10, 60), [1, 30]],
  ['all of it and a stop', `${PROTEIN}*`, [5, 40]],
  [
    'all of it, in lower case and with gaps',
    `--${PROTEIN.toLowerCase()}-`,
    [5, 40],
  ],
  ['all of it with a substitution', `W${PROTEIN.slice(1)}`, [5, 40]],
])(
  'a row holding %s is placed by its residues',
  async (_, row, [start, end]) => {
    const self = rowsOf(row)
    expect(await loadProteinDomains(self)).toBeUndefined()
    expect(self.setAnnotations.mock.calls[0]![0]).toMatchObject([
      { start, end },
    ])
  },
)

// polyubiquitin's repeats are one sequence, and so carry one domain
test('a row its protein repeats is placed at the first', async () => {
  vi.mocked(fetchProteinDomains).mockResolvedValue({
    byAccession: new Map([
      ['P1', { matches: [MATCH], sequence: PROTEIN.repeat(3) }],
    ]),
    failure: undefined,
  })
  const self = model({ hit: { Accession: 'P1' } }, PROTEIN)
  expect(await loadProteinDomains(self)).toBeUndefined()
  expect(self.setAnnotations.mock.calls[0]![0]).toMatchObject([
    { start: 5, end: 40 },
  ])
})

test('a row that is no stretch of its protein draws no domain, and is counted', async () => {
  const self = rowsOf(`${PROTEIN.slice(0, 20)}${PROTEIN.slice(40)}`)
  expect(await loadProteinDomains(self)).toBe(
    'Protein domains are left off 1 row(s) whose residues are not one stretch of the protein their Accession names',
  )
  expect(self.setAnnotations).not.toHaveBeenCalled()
})

test('row data for a row the alignment does not have is not counted', async () => {
  const self = rowsOf(PROTEIN, { absent: { Accession: 'P2' } })
  expect(await loadProteinDomains(self)).toBeUndefined()
  expect(self.setAnnotations.mock.calls[0]![0]).toHaveLength(1)
})
