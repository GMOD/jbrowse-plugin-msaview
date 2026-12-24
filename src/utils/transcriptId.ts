// the accessions whose trailing number is a version of one sequence. Elsewhere
// it may be an isoform (`AT1G01010.2`, `Smp_131110.2`) or part of another gene's
// name (`Y74C9A.3`)
const ACCESSIONS = [
  // Ensembl, and its mouse strains
  String.raw`ENS[A-Z]*\d{11}(?:_PAR_Y)?`,
  String.raw`MGP_[A-Za-z0-9]+_[A-Z]\d{7}`,
  // RefSeq
  String.raw`[A-Z]{2}_\d{6,}`,
  // INSDC nucleotide, protein and whole-genome records
  String.raw`[A-Z]\d{5}|[A-Z]{2}(?:\d{6}|\d{8})|[A-Z]{3}(?:\d{5}|\d{7})`,
  String.raw`[A-Z]{4}\d{8,}|[A-Z]{6}\d{9,}`,
  // UCSC and CCDS
  String.raw`uc\d{3}[a-z]{3}`,
  String.raw`CCDS\d+`,
  // UniProt
  String.raw`[OPQ]\d[A-Z0-9]{3}\d|[A-NR-Z]\d(?:[A-Z][A-Z0-9]{2}\d){1,2}`,
]

/** an accession, under the `rna-` or `transcript:` a GFF3 ID may put before it */
const VERSIONED = new RegExp(`^(?:[A-Za-z]+[-:])?(?:${ACCESSIONS.join('|')})$`)

function splitVersion(id: string) {
  const [, base = id, version] = /^(.*)\.(\d+)$/.exec(id) ?? []
  return { base, version }
}

/**
 * Whether two ids name one transcript: the same id, or the same but for a
 * version, which one side may lack or, on an accession, may differ.
 */
function sameTranscript(a: string, b: string) {
  const left = splitVersion(a)
  const right = splitVersion(b)
  return (
    a === b ||
    (left.base === right.base &&
      (left.version === undefined ||
        right.version === undefined ||
        VERSIONED.test(left.base)))
  )
}

/** whether one of a transcript's ids names `id`, a version on either side optional */
export function transcriptIdMatches(candidates: unknown[], id: string) {
  return candidates.some(c => typeof c === 'string' && sameTranscript(c, id))
}

/** The item one of whose ids is `id`, version and all. */
export function findExactId<T>(
  items: readonly T[],
  idsOf: (item: T) => unknown[],
  id: string,
) {
  return items.find(item => idsOf(item).includes(id))
}

/** The item one of whose ids is `id`, else one that is another version of it. */
export function findByTranscriptId<T>(
  items: readonly T[],
  idsOf: (item: T) => unknown[],
  id: string,
) {
  return (
    findExactId(items, idsOf, id) ??
    items.find(item => transcriptIdMatches(idsOf(item), id))
  )
}
