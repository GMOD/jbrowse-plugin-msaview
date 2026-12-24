// @vitest-environment jsdom
import React from 'react'

import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { observer } from 'mobx-react'
import { afterEach, expect, test } from 'vitest'

import { useQueryRowName } from '../useQueryRowName'
import QueryRowSelector from './QueryRowSelector'

import type { SequenceStatus } from './SequenceStatus'

afterEach(() => {
  cleanup()
})

function renderUnmatched(sequenceStatus: SequenceStatus) {
  render(
    <QueryRowSelector
      names={['seq1', 'seq2']}
      querySeqName=""
      setQuerySeqName={() => {}}
      sequenceStatus={sequenceStatus}
    />,
  )
}

test('no row is blamed while the protein is still translating', () => {
  renderUnmatched('loading')
  expect(screen.queryByRole('alert')).toBeNull()
})

test('a protein that arrived and matched nothing asks for a hand pick', () => {
  renderUnmatched('ready')
  expect(screen.getByRole('alert').textContent).toMatch(
    /No row matched your protein sequence/,
  )
})

test('a protein that never arrived is not reported as a failed match', () => {
  renderUnmatched('error')
  expect(screen.getByRole('alert').textContent).toMatch(
    /no protein sequence to match/,
  )
})

test('a row taken by its name alone is said not to match the protein', () => {
  render(
    <QueryRowSelector
      names={['seq1', 'seq2']}
      querySeqName="seq1"
      setQuerySeqName={() => {}}
      sequenceStatus="ready"
    />,
  )
  expect(screen.getByRole('alert').textContent).toMatch(
    /The residues of seq1 do not match your protein/,
  )
})

const similar = { name: 'seq1', quality: 'similar', identity: 0.9975 } as const

test.each([
  [0, 'residue n of the row is read as residue n of your protein'],
  [40, 'residue n of the row is read as residue n + 40 of your protein'],
  [-30, 'residue n of the row is read as residue n − 30 of your protein'],
])('a similar row shifted by %i says how it is read', (offset, said) => {
  render(
    <QueryRowSelector
      names={['seq1', 'seq2']}
      rowMatch={{ ...similar, offset }}
      querySeqName="seq1"
      setQuerySeqName={() => {}}
      sequenceStatus="ready"
    />,
  )
  const text = screen.getByRole('alert').textContent
  expect(text).toContain(said)
  expect(text).toContain('99% identical')
})

const Picker = observer(function Picker({
  msa,
  protein,
}: {
  msa: string
  protein: string
}) {
  return (
    <QueryRowSelector
      {...useQueryRowName(msa, protein)}
      sequenceStatus="ready"
    />
  )
})

test('a row picked by hand is described by its own residues', () => {
  const protein = 'MKWVTFISLLLLFSSAYSRGVFRRDTHKSEIAHRFKDLGEE'
  const msa = `>human\n${protein}\n>chimp\n${protein}\n>fly\n${'WC'.repeat(20)}\n`
  render(<Picker msa={msa} protein={protein} />)
  const said = () => screen.getByRole('alert').textContent
  const pick = (name: string) => {
    fireEvent.mouseDown(screen.getByRole('combobox'))
    fireEvent.click(screen.getByRole('option', { name: new RegExp(name) }))
  }
  expect(said()).toMatch(/^Matched human to your protein/)
  pick('chimp')
  expect(said()).toMatch(/^Matched chimp to your protein/)
  pick('fly')
  expect(said()).toMatch(/^The residues of fly do not match/)
})
