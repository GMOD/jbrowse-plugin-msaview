import { describe, expect, test } from 'vitest'

import { findQueryRow } from './detectQueryRow'

const protein = 'MKWVTFISLLLLFSSAYSRGVFRRDTHKSEIAHRFKDLGEEHFKGLVLIAFSQYLQQCPFD'

// COBALT renames the query `Query_1`, so only the residues identify it
const clustal = `CLUSTAL W (1.81) multiple sequence alignment

Query_1         MKWVTFISLLLLFSSAYSRGVFRRDTHKSEIAHRFKDLGEEHFKGLVLIAFSQYLQQCPFD
sp|P02769|ALBU  MKWVTFISLLLLFSSAYSRGVFRRDTHKSEIAHRFKDLGEEHFKGLVLIAFSQYLQQCPYD
sp|Q5XLE4|OTHE  MKWVTFISLLLLFSSAYSRGVFRRDTHKSEIAHRFKDLGEEHFKGLVLIAFSQYLWWCPFD
`

const fasta = `>Query_1
MKWVTFISLLLLFSSAYSRGVFRRDTHKSEIAHRFKDLGEEHFKGLVLIAFSQYLQQCPFD
>sp|P02769|ALBU_BOVIN
MKWVTFISLLLLFSSAYSRG--RRDTHKSEIAHRFKDLGEEHFKGLVLIAFSQYLQQCPYD
`

describe('findQueryRow', () => {
  test('finds the query by sequence when the aligner renamed it', () => {
    expect(findQueryRow(clustal, protein).match).toMatchObject({
      name: 'Query_1',
      quality: 'exact',
    })
  })

  test('ignores gaps in the aligned row', () => {
    expect(findQueryRow(fasta, protein).match?.name).toBe('Query_1')
  })

  test('tolerates the trailing stop codon the translation carries', () => {
    expect(findQueryRow(clustal, `${protein}*`).match?.name).toBe('Query_1')
  })

  test('matches a row that is the query trimmed to the aligned region', () => {
    const trimmed = `>hit_one\nWRONGWRONGWRONGWRONG\n>aligned_query\n${protein.slice(5, 40)}\n`
    expect(findQueryRow(trimmed, protein).match).toMatchObject({
      name: 'aligned_query',
      quality: 'partial',
    })
  })

  // the offset is what the view maps genome coordinates through: without it an
  // N-terminally trimmed row puts every click five codons off, silently
  test('says how far into the protein a trimmed row starts', () => {
    const trimmed = `>aligned_query\n${protein.slice(5, 40)}\n>hit_one\nWRONGWRONGWRONGWRONG\n`
    expect(findQueryRow(trimmed, protein).match).toMatchObject({
      name: 'aligned_query',
      quality: 'partial',
      offset: 5,
    })
  })

  test('an exact match starts where the protein does', () => {
    expect(findQueryRow(clustal, protein).match?.offset).toBe(0)
  })

  test('a row running past the protein gets a negative offset', () => {
    const extended = `>longer_row\nMMM${protein}\n`
    expect(findQueryRow(extended, protein).match).toMatchObject({
      name: 'longer_row',
      quality: 'partial',
      offset: -3,
    })
  })

  // a 90%-identical row is not the query, so QueryRowSelector warns rather than
  // claiming a match
  test('a merely similar row that starts where the protein does has no offset', () => {
    const similar = protein.slice(0, 30) + 'W' + protein.slice(31)
    expect(findQueryRow(`>near\n${similar}\n`, protein).match).toMatchObject({
      quality: 'similar',
      offset: 0,
    })
  })

  // such a row neither is in the protein nor lines up with it from residue 1, and
  // a dataset's own name for it used to launch it thirty codons off
  test('a trimmed row with a substitution is placed by the residues it shares', () => {
    const long = `${protein}WQNKRPEYTHLACDMSGVFIWQNKRPEYTHLACDMSGVFI`
    const mutated = `${long.slice(30, 60)}G${long.slice(61)}`
    expect(
      findQueryRow(`>homolog\n${'WC'.repeat(30)}\n>t\n${mutated}\n`, long)
        .match,
    ).toMatchObject({ name: 't', quality: 'similar', offset: 30 })
    // and not lost to a fragment that lines up from residue 1
    const fragment = `${long.slice(0, 9)}G${long.slice(10, 20)}`
    expect(
      findQueryRow(`>fragment\n${fragment}\n>t\n${mutated}\n`, long).match,
    ).toMatchObject({ name: 't', offset: 30 })
  })

  // the failure that matters: silently wiring the view to a homolog would look
  // like it worked, and every navigation afterwards would land in the wrong place
  test('returns nothing when only diverged homologs are present', () => {
    const homologsOnly = `>hit_one
MKWVTFISLLLLFSSAYSRGVFRRDTHKSEIAHRFKDLGEEHFKGLVLIAFSQYLQQCPFD
>hit_two
MKWVTFISLLLLFSSAYSRGVFRRDTHKSEIAHRFKDLGEEHFKGLVLIAFSQYLQQCPFD
`
    expect(
      findQueryRow(homologsOnly, 'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW').match,
    ).toBeUndefined()
  })

  test('returns nothing rather than throwing on a half-pasted alignment', () => {
    expect(findQueryRow('>partial\nMKWV', protein).match).toBeUndefined()
    expect(
      findQueryRow('not an alignment at all', protein).match,
    ).toBeUndefined()
    expect(findQueryRow('', protein).match).toBeUndefined()
    expect(findQueryRow(clustal, '').match).toBeUndefined()
  })
})

describe('findQueryRow row names', () => {
  test('lists the rows for the override dropdown', () => {
    expect(findQueryRow(clustal, protein).names).toEqual([
      'Query_1',
      'sp|P02769|ALBU',
      'sp|Q5XLE4|OTHE',
    ])
  })

  test('is empty rather than throwing while the user is still pasting', () => {
    expect(findQueryRow('CLUSTAL W', protein).names).toEqual([])
    expect(findQueryRow('', protein).names).toEqual([])
  })
})

test("an identical paralog loses the tie to the row the dataset names as the protein's own", () => {
  const msa = '>sp_H4copy\nMSGRGKGG\n>sp_His4r\nMSGRGKGG\n>sp_other\nMSGRGKAA\n'
  expect(findQueryRow(msa, 'MSGRGKGG').match?.name).toBe('sp_H4copy')
  expect(findQueryRow(msa, 'MSGRGKGG', 'sp_His4r').match?.name).toBe('sp_His4r')
})

test('a named row that matches worse than another does not win', () => {
  const msa = '>sp_exact\nMSGRGKGG\n>sp_named\nMSGRGKAA\n'
  expect(findQueryRow(msa, 'MSGRGKGG', 'sp_named').match?.name).toBe('sp_exact')
})

describe('a row that is a small part of the protein, or much more than it', () => {
  const long = `${protein}WQNKRPEYTHLACDMSGVFIWQNKRPEYTHLACDMSGVFI`
  const substituted = (s: string) => `${s.slice(0, 20)}G${s.slice(21)}`

  test('matches from the first residue where no row covers more', () => {
    for (const row of [
      substituted(long.slice(0, 45)),
      substituted(long) + 'CWYH'.repeat(30),
    ]) {
      expect(findQueryRow(`>t\n${row}\n`, long).match).toMatchObject({
        name: 't',
        quality: 'similar',
        offset: 0,
      })
    }
  })

  test('does not match on a few residues, or while it is still being pasted', () => {
    for (const row of [substituted(long.slice(0, 25)), long.slice(0, 40)]) {
      expect(findQueryRow(`>t\n${row}\n`, long).match).toBeUndefined()
    }
  })

  test('wins over a trimmed row that is less like the protein', () => {
    const far = long.slice(30).replaceAll(/(.{14})./g, '$1G')
    const msa = `>chimp\n${far}\n>human\n${substituted(long.slice(0, 45))}\n`
    expect(findQueryRow(`>chimp\n${far}\n`, long).match?.offset).toBe(30)
    expect(findQueryRow(msa, long).match).toMatchObject({
      name: 'human',
      offset: 0,
    })
  })
})

test("a trimmed row the dataset names as the protein's own wins over a nearer ortholog", () => {
  const long = `${protein}WQNKRPEYTHLACDMSGVFIWQNKRPEYTHLACDMSGVFI`
  const at = (s: string, i: number) => `${s.slice(0, i)}G${s.slice(i + 1)}`
  const msa = `>chimp\n${at(long, 50)}\n>human\n${at(at(long.slice(30), 40), 45)}\n`
  expect(findQueryRow(msa, long).match?.name).toBe('chimp')
  expect(findQueryRow(msa, long, 'human').match).toMatchObject({
    name: 'human',
    offset: 30,
  })
})
