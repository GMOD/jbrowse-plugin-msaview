import { genomeToTranscriptSeqMapping } from 'g2p_mapper'

import { isRecord } from './util'

import type { Feat } from 'g2p_mapper'

export const MAX_CODING_BASES = 1_000_000

export type TranscriptMap = GenomeMapping & {
  codingPositions: number[]
}

interface CdsRow {
  start: number
  end: number
  phase?: unknown
}

function isCoordinate(val: unknown): val is number {
  return Number.isSafeInteger(val)
}

function isCds(val: unknown): val is CdsRow {
  return (
    isRecord(val) &&
    typeof val.type === 'string' &&
    val.type.toLowerCase() === 'cds' &&
    isCoordinate(val.start) &&
    isCoordinate(val.end) &&
    val.start < val.end
  )
}

function phaseOf(val: unknown) {
  const phase = Number(val)
  return phase === 1 || phase === 2 ? phase : 0
}

// The rows core's translateTranscript reads, so the query row and the codons
// count alike: the CDS children, or a standalone CDS (a polyprotein's) as its
// own one segment.
function cdsRows(feature: Record<string, unknown>): CdsRow[] {
  const { subfeatures } = feature
  const children = (Array.isArray(subfeatures) ? subfeatures : []).filter(isCds)
  if (children.length > 0) {
    return children
  }
  return isCds(feature) ? [feature] : []
}

function mappableTranscript(
  feature: unknown,
): { transcript: Feat } | { reason: string } {
  if (!isRecord(feature)) {
    return { reason: 'it is not a feature' }
  }
  const { refName, strand } = feature
  if (typeof refName !== 'string' || !refName) {
    return { reason: 'it has no refName' }
  }
  if (strand !== 1 && strand !== -1) {
    return { reason: `its strand is ${JSON.stringify(strand)}, not 1 or -1` }
  }
  const cds = cdsRows(feature).map(f => ({
    refName,
    type: 'CDS',
    start: f.start,
    end: f.end,
    phase: phaseOf(f.phase),
  }))
  if (cds.length === 0) {
    return { reason: 'it has no CDS with numeric start < end' }
  }
  const coding = cds.reduce((sum, f) => sum + f.end - f.start, 0)
  if (coding > MAX_CODING_BASES) {
    return {
      reason: `its CDS covers ${coding} bases, more than any real transcript`,
    }
  }
  return {
    transcript: {
      refName,
      strand,
      start: Math.min(...cds.map(f => f.start)),
      end: Math.max(...cds.map(f => f.end)),
      subfeatures: cds,
    },
  }
}

/**
 * What one position of the query row is: a residue, read from a codon, or one
 * base of the coding sequence, as in an alignment of CDS nucleotides.
 */
export type RowUnit = 'residue' | 'base'

/**
 * What the query row counts. Its letters alone do not say: a short peptide can
 * spell itself in the nucleotide codes, as MKAS does. A row holding more
 * letters than the transcript has codons cannot be its protein, so a
 * nucleotide row that long is its coding sequence.
 */
export function rowUnitOf(
  feature: unknown,
  row: { nucleotide: boolean; letters: number },
): RowUnit {
  if (!row.nucleotide) {
    return 'residue'
  }
  const checked = mappableTranscript(feature)
  if ('reason' in checked) {
    return 'residue'
  }
  const coding = (checked.transcript.subfeatures ?? []).reduce(
    (sum, f) => sum + f.end - f.start,
    0,
  )
  return row.letters > Math.ceil(coding / 3) ? 'base' : 'residue'
}

/**
 * The genome mapping of the linked transcript, or why there is none. The
 * reason reaches the view's notices: a transcript that does not map leaves
 * every genome link dead with nothing else to say so.
 *
 * `unit` is what the query row counts. With `base` the map's positions are
 * coding bases and `p2gCodon` holds one genome base per position, so every
 * reader of the map lights a base.
 */
export function transcriptMapping(feature: unknown, unit: RowUnit = 'residue') {
  const checked = mappableTranscript(feature)
  if ('reason' in checked) {
    return checked
  }
  const codons = genomeToTranscriptSeqMapping(checked.transcript)
  return {
    map: withCodingPositions(unit === 'base' ? codingBases(codons) : codons),
  }
}

type GenomeMapping = ReturnType<typeof genomeToTranscriptSeqMapping>

/**
 * The same mapping counted in coding bases: position `n` is the `n`th base of
 * the CDS rows joined in transcription order, which is the sequence a CDS
 * FASTA holds. The codons already list their bases in that order, and a base a
 * slipped ribosome reads twice is in two of them, so it is two positions here
 * as it is two letters in the FASTA.
 */
function codingBases({ p2gCodon, refName, strand }: GenomeMapping) {
  const mapping: GenomeMapping = {
    g2p: {},
    p2g: {},
    p2gCodon: {},
    refName,
    strand,
  }
  const codons = Object.keys(p2gCodon)
    .map(Number)
    .sort((a, b) => a - b)
  let pos = 0
  for (const codon of codons) {
    for (const base of p2gCodon[codon]!) {
      mapping.g2p[base] = pos
      mapping.p2g[pos] = base
      mapping.p2gCodon[pos] = [base]
      pos++
    }
  }
  return mapping
}

function withCodingPositions(mapping: GenomeMapping) {
  return {
    ...mapping,
    codingPositions: Object.keys(mapping.g2p)
      .map(Number)
      .sort((a, b) => a - b),
  }
}

function lowerBound(sorted: number[], value: number) {
  let lo = 0
  let hi = sorted.length
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if (sorted[mid]! < value) {
      lo = mid + 1
    } else {
      hi = mid
    }
  }
  return lo
}

/**
 * The transcript residues whose codons have a base in a genome range. A
 * ribosome that slips back reads a base in two codons, and `g2p` keeps the
 * later. A range holding all of one of them names that one alone, since the
 * codon a structure publishes spans the other's base too.
 */
export function proteinPositionsInRange(
  map: Pick<TranscriptMap, 'g2p' | 'p2gCodon' | 'codingPositions'>,
  start: number,
  end: number,
) {
  const positions = new Set<number>()
  const { codingPositions, g2p, p2gCodon } = map
  const isWhole = (pos: number) =>
    p2gCodon[pos]!.every(base => base >= start && base < end)
  for (
    let i = lowerBound(codingPositions, start);
    i < codingPositions.length && codingPositions[i]! < end;
    i++
  ) {
    const base = codingPositions[i]!
    const later = g2p[base]!
    const readBy = p2gCodon[later - 1]?.includes(base)
      ? [later - 1, later]
      : [later]
    const whole = readBy.filter(isWhole)
    for (const pos of whole.length > 0 ? whole : readBy) {
      positions.add(pos)
    }
  }
  return positions
}
