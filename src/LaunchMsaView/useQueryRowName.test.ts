// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { resolveQueryRowName, useQueryRowName } from './useQueryRowName'

const protein = 'MKWVTFISLLLLFSSAYSRGVFRRDTHKSEIAHRFKDLGEEHFKGLVLIAFSQYLQQCPFD'
const trimmed = `>aligned_query\n${protein.slice(5, 45)}\n>other\nWRONGWRONGWRONGWRONGWRONGWRONGWRONGWRONG\n`

describe('useQueryRowName', () => {
  test('carries the detected row and where it starts', () => {
    const { result } = renderHook(() => useQueryRowName(trimmed, protein))
    expect(result.current.querySeqName).toBe('aligned_query')
    expect(result.current.querySeqOffset).toBe(5)
  })

  test('a row the user picks instead is placed by its own residues', () => {
    const msa = `${trimmed}>copy\n${protein}\n>shorter\n${protein.slice(8, 45)}\n`
    const { result } = renderHook(() => useQueryRowName(msa, protein))
    expect(result.current.querySeqName).toBe('copy')
    act(() => {
      result.current.setQuerySeqName('shorter')
    })
    expect(result.current.querySeqOffset).toBe(8)
    expect(result.current.rowMatch?.name).toBe('shorter')
  })

  test('a row the user picks that does not match is taken at face value', () => {
    const { result } = renderHook(() => useQueryRowName(trimmed, protein))
    act(() => {
      result.current.setQuerySeqName('other')
    })
    expect(result.current.querySeqName).toBe('other')
    expect(result.current.querySeqOffset).toBe(0)
    expect(result.current.rowMatch).toBeUndefined()
  })

  // the pick outlived the alignment it was made in, and the launch then named
  // a row the new one does not have
  test('a picked row is dropped once the alignment no longer has it', () => {
    const { result, rerender } = renderHook(
      ({ msa }) => useQueryRowName(msa, protein),
      { initialProps: { msa: trimmed } },
    )
    act(() => {
      result.current.setQuerySeqName('other')
    })
    rerender({ msa: trimmed.replace('>other', '>renamed') })
    expect(result.current.querySeqName).toBe('aligned_query')
    expect(result.current.isAutoDetected).toBe(true)
  })

  test('picking the detected row again hands the choice back to detection', () => {
    const { result, rerender } = renderHook(
      ({ msa }) => useQueryRowName(msa, protein),
      { initialProps: { msa: trimmed } },
    )
    act(() => {
      result.current.setQuerySeqName('other')
    })
    act(() => {
      result.current.setQuerySeqName('aligned_query')
    })
    expect(result.current.isAutoDetected).toBe(true)

    const swapped = trimmed
      .replace('>aligned_query', '>tmp')
      .replace('>other', '>aligned_query')
      .replace('>tmp', '>other')
    rerender({ msa: swapped })
    expect(result.current.querySeqName).toBe('other')
  })

  test('a picked row is dropped once the query is another isoform', () => {
    const isoform = protein.slice(0, 50)
    const { result, rerender } = renderHook(
      ({ query }) => useQueryRowName(trimmed, query),
      { initialProps: { query: protein } },
    )
    act(() => {
      result.current.setQuerySeqName('other')
    })
    rerender({ query: isoform })
    expect(result.current.querySeqName).toBe('aligned_query')
    expect(result.current.isAutoDetected).toBe(true)
  })
})

// a pre-loaded dataset names its rows by a convention of its own, and the
// residues can be too diverged for detection to find the row that is right
// there
describe('resolveQueryRowName', () => {
  const names = ['ENST1_hg38', 'mm39', 'rn7']

  test('prefers the detected or picked row over any fallback', () => {
    expect(
      resolveQueryRowName({ querySeqName: 'mm39', names }, 'ENST1_hg38'),
    ).toBe('mm39')
  })

  test('falls back to a name the alignment actually carries', () => {
    expect(resolveQueryRowName({ querySeqName: '', names }, 'ENST1_hg38')).toBe(
      'ENST1_hg38',
    )
  })

  // the whole bug: the old panel launched with this name whether or not the
  // file had the row, and a name no row carries navigates nowhere
  test('answers nothing for a fallback the alignment does not carry', () => {
    expect(resolveQueryRowName({ querySeqName: '', names }, 'ENST9_hg38')).toBe(
      '',
    )
  })
})
