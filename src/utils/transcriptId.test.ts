import { expect, test } from 'vitest'

import { findByTranscriptId, transcriptIdMatches } from './transcriptId'

test('a version may be missing from either side, and differ on an accession', () => {
  for (const [a, b] of [
    ['ENST00000269305', 'ENST00000269305.9'],
    ['ENST00000269305.4', 'ENST00000269305.9'],
    ['ENSMUST00000171247.8', 'ENSMUST00000171247.9'],
    ['NM_000546.5', 'NM_000546.6'],
    ['uc060aur.1', 'uc060aur.2'],
    ['CCDS11118.1', 'CCDS11118.2'],
    ['AT1G01010', 'AT1G01010.1'],
    ['rna-NM_000546.5', 'rna-NM_000546.6'],
    ['transcript:ENST00000269305.4', 'transcript:ENST00000269305.9'],
    ['MGP_C57BL6NJ_T0012345.1', 'MGP_C57BL6NJ_T0012345.2'],
    ['QHD43415.1', 'QHD43415.2'],
    ['OTTHUMT00000123456.1', 'OTTHUMT00000123456.2'],
    ['Q9H2X6.2', 'Q9H2X6.3'],
  ] as const) {
    expect(transcriptIdMatches([a], b)).toBe(true)
    expect(transcriptIdMatches([b], a)).toBe(true)
  }
})

test('the number after an isoform or a sequence name is part of the name', () => {
  for (const [a, b] of [
    ['AT1G01010.1', 'AT1G01010.2'],
    ['Y74C9A.2', 'Y74C9A.3'],
    ['LOC_Os01g01010.1', 'LOC_Os01g01010.2'],
    ['Smp_131110.1', 'Smp_131110.2'],
    ['PBANKA_0100100.1', 'PBANKA_0100100.2'],
    ['transcript:AT1G01010.1', 'transcript:AT1G01010.2'],
  ] as const) {
    expect(transcriptIdMatches([a], b)).toBe(false)
  }
})

test('the id asked for wins over another version listed before it', () => {
  const items = ['NM_1234567.1', 'NM_1234567.2', 'AT1G01010.1', 'AT1G01010.2']
  const find = (id: string) => findByTranscriptId(items, item => [item], id)
  expect(find('NM_1234567.2')).toBe('NM_1234567.2')
  expect(find('NM_1234567.3')).toBe('NM_1234567.1')
  expect(
    findByTranscriptId(
      ['NM_1234567.1', 'NM_1234567'],
      item => [item],
      'NM_1234567.3',
    ),
  ).toBe('NM_1234567')
  expect(find('AT1G01010.2')).toBe('AT1G01010.2')
  expect(find('AT1G01010.3')).toBeUndefined()
})
