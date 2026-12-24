import { useMemo, useState } from 'react'

import { findQueryRow } from './detectQueryRow'

/**
 * The MSA row name to launch with, found by sequence rather than typed.
 *
 * Only the user's override is state. The detected name is derived from the
 * pasted text during render, so pasting a new alignment re-detects without an
 * effect writing back into state, and an override survives later edits to the
 * alignment because it is the one thing actually stored.
 */
/**
 * The row to launch with. Detection by residues is the answer wherever it has
 * one -- aligners rename the query on the way through, so a name proves
 * nothing -- but a caller with a naming convention of its own can offer it as a
 * fallback, and it is taken only when the alignment really carries that row.
 * An empty result means there is no query row, which a launch has to refuse:
 * the view opens, renders, and then never navigates.
 */
export function resolveQueryRowName(
  queryRow: { querySeqName: string; names: string[] },
  fallback: string,
) {
  return (
    queryRow.querySeqName || (queryRow.names.includes(fallback) ? fallback : '')
  )
}

export function useQueryRowName(
  msaText: string,
  proteinSequence: string,
  preferredName?: string,
) {
  const [override, setOverride] = useState<{
    name: string
    proteinSequence: string
  }>()

  // parsing runs on every keystroke in the paste box otherwise, and an
  // alignment of a few hundred rows is not free
  const { names, match, matchOf } = useMemo(
    () => findQueryRow(msaText, proteinSequence, preferredName),
    [msaText, proteinSequence, preferredName],
  )

  // a row picked from one alignment says nothing about the next one pasted
  const picked =
    override?.proteinSequence === proteinSequence &&
    (names.length === 0 || names.includes(override.name))
      ? override.name
      : undefined
  const querySeqName = picked ?? match?.name ?? ''
  const rowMatch = useMemo(
    () => (picked === undefined ? match : matchOf(picked)),
    [picked, match, matchOf],
  )
  return {
    detected: match,
    /** how the row in use matches the protein, undefined when it does not */
    rowMatch,
    names,
    querySeqName,
    // a row that does not match is taken at face value, residue 1 to residue 1
    querySeqOffset: rowMatch?.offset ?? 0,
    setQuerySeqName: (name: string) => {
      setOverride(name === match?.name ? undefined : { name, proteinSequence })
    },
    isAutoDetected: picked === undefined && !!match,
  }
}
