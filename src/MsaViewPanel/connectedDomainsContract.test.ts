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

const connectedFeature = {
  refName: 'chr1',
  strand: -1,
  start: 100,
  end: 208,
  subfeatures: [
    { refName: 'chr1', type: 'CDS', start: 100, end: 107, phase: 0 },
    { refName: 'chr1', type: 'CDS', start: 200, end: 208, phase: 0 },
  ],
}

function annotation(
  accession: string,
  start: number,
  end: number,
  featureType?: string,
) {
  return {
    id: 'QUERY',
    accession,
    name: `name ${accession}`,
    description: '',
    start,
    end,
    featureType,
  }
}

test('connectedDomains, as protein3d reads it off the view', () => {
  const view = stateModelFactory().create({
    type: 'MsaView',
    id: 'msaview1',
    querySeqName: 'QUERY',
    connectedFeature,
    data: { msa: '>QUERY\nMKVAW\n>B\nMKVAW\n' },
  })
  view.setAnnotations([
    annotation('cd00001', 1, 5, 'Region'),
    annotation('heme', 2, 2, 'Site'),
    annotation('heme', 4, 4, 'Site'),
  ])
  expect(view.connectedDomains).toEqual({
    features: [
      {
        name: 'name cd00001',
        accession: 'cd00001',
        kind: 'domain',
        regions: [
          { refName: 'chr1', start: 100, end: 107 },
          { refName: 'chr1', start: 200, end: 208 },
        ],
      },
      {
        name: 'name heme',
        accession: 'heme',
        kind: 'site',
        regions: [
          { refName: 'chr1', start: 103, end: 106 },
          { refName: 'chr1', start: 202, end: 205 },
        ],
      },
    ],
    colors: {
      accession: {
        field: 'accession',
        scale: {
          type: 'ordinal',
          domain: ['cd00001', 'heme'],
          range: ['#8fb3d9', '#0f6e52'],
          names: ['name cd00001', 'name heme'],
        },
        legend: { title: 'Domains' },
      },
    },
  })
})

test('the fields the marks read, and a color object per field a mark colors by, as protein3d reads them off the view', () => {
  const view = stateModelFactory().create({
    type: 'MsaView',
    id: 'msaview2',
    querySeqName: 'QUERY',
    connectedFeature,
    data: { msa: '>QUERY\nMKVAW\n>B\nMKVAW\n' },
  })
  view.setAnnotations([
    annotation('cd00001', 1, 5, 'Region'),
    annotation('heme', 2, 2, 'Site'),
    annotation('heme', 4, 4, 'Site'),
  ])
  view.setMarks([
    {
      mark: 'features',
      encoding: {
        color: {
          field: 'featureType',
          scale: { domain: ['Region', 'Site'], range: ['#aaaaaa', '#d62728'] },
          legend: { title: 'Feature type' },
        },
      },
    },
    {
      mark: 'features',
      filter: [{ field: 'featureType', equal: 'Site' }],
      encoding: { color: { value: '#000000' } },
    },
  ])
  expect(view.connectedDomains).toEqual({
    features: [
      {
        name: 'name cd00001',
        accession: 'cd00001',
        kind: 'domain',
        fields: { featureType: 'Region' },
        regions: [
          { refName: 'chr1', start: 100, end: 107 },
          { refName: 'chr1', start: 200, end: 208 },
        ],
      },
      {
        name: 'name heme',
        accession: 'heme',
        kind: 'site',
        fields: { featureType: 'Site' },
        regions: [
          { refName: 'chr1', start: 103, end: 106 },
          { refName: 'chr1', start: 202, end: 205 },
        ],
      },
    ],
    colors: {
      featureType: {
        field: 'featureType',
        scale: {
          type: 'ordinal',
          domain: ['Region', 'Site'],
          range: ['#aaaaaa', '#d62728'],
          names: ['Region', 'Site'],
        },
        legend: { title: 'Feature type' },
      },
      accession: {
        field: 'accession',
        scale: {
          type: 'ordinal',
          domain: ['cd00001', 'heme'],
          range: ['#aaaaaa', '#d62728'],
          names: ['name cd00001', 'name heme'],
        },
        legend: { title: 'Domains' },
      },
    },
  })
})

test("a feature's fields sit in their own member, so a GFF kind or name keeps its value beside the contract's", () => {
  const view = stateModelFactory().create({
    type: 'MsaView',
    id: 'msaview4',
    querySeqName: 'QUERY',
    connectedFeature,
    data: { msa: '>QUERY\nMKVAW\n>B\nMKVAW\n' },
  })
  view.setAnnotations([
    {
      ...annotation('cd00001', 1, 5, 'Region'),
      attributes: { kind: 'catalytic' },
    },
  ])
  view.setMarks([
    {
      mark: 'features',
      filter: [{ field: 'kind', equal: 'catalytic' }],
      encoding: {
        color: {
          field: 'name',
          scale: { domain: ['name cd00001'], range: ['#d62728'] },
        },
      },
    },
  ])
  expect(view.connectedDomains.features).toEqual([
    {
      name: 'name cd00001',
      accession: 'cd00001',
      kind: 'domain',
      fields: { kind: 'catalytic', name: 'name cd00001' },
      regions: [
        { refName: 'chr1', start: 100, end: 107 },
        { refName: 'chr1', start: 200, end: 208 },
      ],
    },
  ])
})

test('a mark that reads kind finds site or domain in fields where the feature gives none', () => {
  const view = stateModelFactory().create({
    type: 'MsaView',
    id: 'msaview5',
    querySeqName: 'QUERY',
    connectedFeature,
    data: { msa: '>QUERY\nMKVAW\n>B\nMKVAW\n' },
  })
  view.setAnnotations([annotation('cd00001', 1, 5, 'Region')])
  view.setMarks([
    {
      mark: 'features',
      filter: [{ field: 'kind', oneOf: ['site', 'domain'] }],
    },
  ])
  expect(view.connectedDomains.features.map(f => f.fields)).toEqual([
    { kind: 'domain' },
  ])
})

test('with marks unset the accession palette is the one color object', () => {
  const view = stateModelFactory().create({
    type: 'MsaView',
    id: 'msaview3',
    querySeqName: 'QUERY',
    connectedFeature,
    data: { msa: '>QUERY\nMKVAW\n>B\nMKVAW\n' },
  })
  view.setAnnotations([
    annotation('cd00001', 1, 5, 'Region'),
    annotation('heme', 2, 2, 'Site'),
  ])
  expect(view.connectedDomains.colors).toEqual({
    accession: {
      field: 'accession',
      scale: {
        type: 'ordinal',
        domain: ['cd00001', 'heme'],
        range: ['#8fb3d9', '#0f6e52'],
        names: ['name cd00001', 'name heme'],
      },
      legend: { title: 'Domains' },
    },
  })
})
