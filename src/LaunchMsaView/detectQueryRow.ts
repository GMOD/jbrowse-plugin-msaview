import { getUngappedSequence, parseMSA } from 'msa-parsers'

import { cleanProteinSequence } from './util'

/**
 * Which row of a pasted alignment is the gene the user launched from.
 *
 * The MsaView needs that row name to tie alignment columns back to genome
 * coordinates, and until now the user typed it. Nothing validates a typo: the
 * view opens, renders, and simply never navigates or highlights, which reads as
 * a broken feature rather than a wrong field. Meanwhile the plugin already
 * knows the protein sequence it sent to BLAST, so it can find the row by
 * sequence instead of asking.
 *
 * NCBI and EBI both rename the query on the way through -- COBALT emits
 * `Query_1`, EBI's aligners carry the accession -- so the name is no help. The
 * residues are, and they survive every rename.
 */

type MatchQuality = 'exact' | 'partial' | 'similar'

export interface QueryRowMatch {
  name: string
  quality: MatchQuality
  /** identity over the compared region, 0-1 */
  identity: number
  /**
   * Transcript residues before the row's first residue, so transcript position
   * = row position + offset. BLAST reports the aligned region, so a row is
   * often the query with its termini trimmed, and mapping its first residue to
   * the transcript's first residue would put every navigation off by the
   * trimmed amount. Negative when the row is the longer of the two.
   *
   * For a `similar` match, the shift that lines the most of the two up, which
   * is right up to the first insertion or deletion between them.
   */
  offset: number
}

/**
 * The translation as a search launch would have sent it, so a row that launch
 * built matches exactly; case means nothing on either side.
 */
function normalize(seq: string) {
  return cleanProteinSequence(seq).toUpperCase()
}

/** how a row laid `offset` residues into the query agrees with it */
function overlapAt(row: string, query: string, offset: number) {
  const from = Math.max(0, -offset)
  const to = Math.min(row.length, query.length - offset)
  let same = 0
  for (let i = from; i < to; i++) {
    if (row[i] === query[i + offset]) {
      same++
    }
  }
  const length = Math.max(to - from, 0)
  return { length, identity: length > 0 ? same / length : 0 }
}

const SEED = 6

/** the shift most of the row's six-residue words agree on */
function bestShift(row: string, query: string) {
  const at = new Map<string, number[]>()
  for (let i = 0; i + SEED <= query.length; i++) {
    const word = query.slice(i, i + SEED)
    at.set(word, [...(at.get(word) ?? []), i])
  }
  const votes = new Map<number, number>()
  for (let i = 0; i + SEED <= row.length; i++) {
    for (const j of at.get(row.slice(i, i + SEED)) ?? []) {
      votes.set(j - i, (votes.get(j - i) ?? 0) + 1)
    }
  }
  return [...votes].reduce(
    (best, vote) => (vote[1] > best[1] ? vote : best),
    [0, 0],
  )[0]
}

/**
 * Below this, a "best" row is not a match at all -- an alignment of homologs is
 * full of rows in the 40-70% range, and picking the top one would silently wire
 * the view to a paralog from another species.
 */
const SIMILARITY_FLOOR = 0.9

/**
 * How much of the query a contained or similar row has to cover. A short fragment is a
 * substring of almost any protein, so without a floor the first few residues of
 * a half-pasted alignment match the query and the field fills in with a row the
 * user is still typing.
 */
const PARTIAL_COVERAGE_FLOOR = 0.5

/** Residues a row covering less than that has to share with the query from the
 * first residue of both, where no row covers more. */
const SHARED_START = 30

interface MsaQueryRow {
  /** every row name, in file order, for the picker to offer */
  names: string[]
  /** the row whose residues are the query's, if one of them is */
  match?: QueryRowMatch
  /** how one row, picked by name, matches the query, if it does */
  matchOf: (name: string) => QueryRowMatch | undefined
}

const NO_ROWS: MsaQueryRow = { names: [], matchOf: () => undefined }

/**
 * The picker's whole answer for a pasted alignment: its row names, and which of
 * them is the query.
 *
 * One function rather than two because there is one parse. Both answers were
 * wanted on every keystroke in the paste box, and asking separately parsed a
 * few-hundred-row alignment twice per character.
 */
export function findQueryRow(
  msaText: string,
  proteinSequence: string,
  preferredName?: string,
): MsaQueryRow {
  if (!msaText.trim()) {
    return NO_ROWS
  }

  let parsed: ReturnType<typeof parseMSA>
  try {
    parsed = parseMSA(msaText)
  } catch {
    // a half-pasted alignment throws here on every keystroke; the caller shows
    // the field rather than an error
    return NO_ROWS
  }

  const names = parsed.getNames()
  const query = normalize(proteinSequence)
  return {
    names,
    match: query ? bestMatch(parsed, names, query, preferredName) : undefined,
    matchOf: name =>
      query && names.includes(name) ? matchRow(parsed, name, query) : undefined,
  }
}

/** a match where the row, `offset` residues in, is nearly the query over
 * enough of it */
function similarAt(
  name: string,
  row: string,
  query: string,
  offset: number,
  atLeast = PARTIAL_COVERAGE_FLOOR * Math.max(row.length, query.length),
): QueryRowMatch | undefined {
  const { length, identity } = overlapAt(row, query, offset)
  return identity >= SIMILARITY_FLOOR && length >= atLeast
    ? { name, quality: 'similar', identity, offset }
    : undefined
}

function scoreRow(
  parsed: { getRow: (name: string) => string },
  name: string,
  query: string,
): QueryRowMatch | undefined {
  const row = normalize(getUngappedSequence(parsed.getRow(name)))
  if (!row) {
    return undefined
  } else if (row === query) {
    return { name, quality: 'exact', identity: 1, offset: 0 }
  } else {
    // BLAST reports the aligned region, so the row is often the query trimmed
    // at one or both ends rather than the whole protein
    const contained = query.indexOf(row)
    const containing = row.indexOf(query)
    if (contained !== -1 || containing !== -1) {
      const coverage =
        Math.min(row.length, query.length) / Math.max(row.length, query.length)
      return coverage >= PARTIAL_COVERAGE_FLOOR
        ? {
            name,
            quality: 'partial',
            identity: coverage,
            offset: contained === -1 ? -containing : contained,
          }
        : undefined
    } else {
      return similarAt(name, row, query, 0)
    }
  }
}

/**
 * A trimmed row with a substitution, which neither contains the query nor lines
 * up with it from the first residue.
 */
function scoreShifted(
  parsed: { getRow: (name: string) => string },
  name: string,
  query: string,
): QueryRowMatch | undefined {
  const row = normalize(getUngappedSequence(parsed.getRow(name)))
  return similarAt(name, row, query, bestShift(row, query))
}

/** A row that starts where the protein does and is under half of it, or over
 * twice as long */
function scoreStart(
  parsed: { getRow: (name: string) => string },
  name: string,
  query: string,
): QueryRowMatch | undefined {
  const row = normalize(getUngappedSequence(parsed.getRow(name)))
  return similarAt(name, row, query, 0, SHARED_START)
}

/** surest first: a later one is asked only where no row passes those before */
const scorers = [scoreRow, scoreShifted, scoreStart]

function matchRow(
  parsed: { getRow: (name: string) => string },
  name: string,
  query: string,
) {
  for (const score of scorers) {
    const match = score(parsed, name, query)
    if (match) {
      return match
    }
  }
  return undefined
}

const qualityOrder: MatchQuality[] = ['exact', 'partial', 'similar']

/**
 * The row matching the protein best. A paralog with an identical protein
 * matches exactly as well as the query does, so a row the dataset itself names
 * as the protein's own wins any tie, and wins over a merely similar row where it
 * matches at all: an ortholog can be nearer the protein than a trimmed row of
 * the protein itself.
 */
function bestMatch(
  parsed: { getRow: (name: string) => string },
  names: string[],
  query: string,
  preferredName?: string,
) {
  const best = (score: typeof scoreRow) =>
    names
      .map(name => score(parsed, name, query))
      .filter(match => match !== undefined)
      .sort(
        (a, b) =>
          qualityOrder.indexOf(a.quality) - qualityOrder.indexOf(b.quality) ||
          b.identity - a.identity ||
          Number(b.name === preferredName) - Number(a.name === preferredName),
      )[0]
  const found = best(scoreRow) ?? best(scoreShifted) ?? best(scoreStart)
  const own =
    found?.quality === 'similar' &&
    preferredName !== undefined &&
    names.includes(preferredName)
      ? matchRow(parsed, preferredName, query)
      : undefined
  return own ?? found
}
