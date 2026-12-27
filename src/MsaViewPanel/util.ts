/**
 * Whether `querySeqName` names a row this alignment actually has. The name
 * defaults to `QUERY`, which an uploaded alignment has no reason to carry, so
 * the genome and structure hovers ask this before mapping anything.
 *
 * `rowSequence`, not `rows`: `rows` is what is on screen, and a query row folded
 * into a collapsed clade is still in the alignment, still has its columns, and
 * still maps. It also finds `hs:TP53` by `hs_TP53`, as a tree writes it, and so
 * does each column lookup.
 */
export function hasQueryRow(model: {
  rowSequence: (rowName: string) => string | undefined
  querySeqName: string
}) {
  return model.rowSequence(model.querySeqName) !== undefined
}

/**
 * The transcript a launch was started from, as it is stored: plain JSON.
 *
 * blastParams and orthologParams are frozen snapshot properties, so a Feature
 * instance put in one lives only as long as the tab. A reloaded session hands
 * back the JSON the instance serialized to, and `.get()` on that threw --
 * minutes after the EBI job the reload resubmitted had finally come back.
 */
export type TranscriptRef = Record<string, unknown> | LiveFeature

interface LiveFeature {
  toJSON: () => Record<string, unknown>
}

/**
 * Read the transcript's fields whichever shape it arrived in: a caller inside
 * the session may still hand over a live Feature.
 */
export function transcriptFields(transcript?: TranscriptRef) {
  return transcript
    ? isLiveFeature(transcript)
      ? transcript.toJSON()
      : transcript
    : {}
}

function isLiveFeature(transcript: TranscriptRef): transcript is LiveFeature {
  return typeof transcript.toJSON === 'function'
}

export function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null
}

/** an error's message, for a notice or a report; anything else as a string */
export function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : String(e)
}

export function str(val: unknown) {
  return typeof val === 'string' ? val : undefined
}

/** what a transcript is called, preferring its name over its id */
export function transcriptName(transcript?: TranscriptRef) {
  const fields = transcriptFields(transcript)
  return str(fields.name) ?? str(fields.id)
}

interface QueryRowColumns {
  querySeqName: string
  seqPosToVisibleCol: (rowName: string, seqPos: number) => number | undefined
  visibleColToSeqPos: (
    rowName: string,
    visibleCol: number,
  ) => number | undefined
}

export interface QueryRowModel extends QueryRowColumns {
  querySeqOffset: number
}

/**
 * The visible column showing residue `seqPos` (0-based) of the query row, or
 * undefined when the row does not carry that residue or react-msaview is
 * hiding its column.
 *
 * react-msaview answers one column past the end for a position the row does not
 * have, which would light the last column for every residue beyond the row, so
 * the round trip back through visibleColToSeqPos is what rejects those.
 */
export function querySeqPosToVisibleCol(
  model: QueryRowColumns,
  seqPos: number,
) {
  const { querySeqName } = model
  if (seqPos < 0) {
    return undefined
  }
  const col = model.seqPosToVisibleCol(querySeqName, seqPos)
  return col !== undefined &&
    model.visibleColToSeqPos(querySeqName, col) === seqPos
    ? col
    : undefined
}

/**
 * The visible column showing residue `proteinPos` (0-based) of the transcript.
 * `querySeqOffset` is what separates the two: a pasted BLAST alignment carries
 * the aligned region, not the whole protein.
 */
export function transcriptPosToVisibleCol(
  model: QueryRowModel,
  proteinPos: number,
) {
  return querySeqPosToVisibleCol(model, proteinPos - model.querySeqOffset)
}

/**
 * Whether `hovered`, the session's one hover, is a position in the genome view
 * `viewId`. Another view's chr1 may be another assembly's. A hover that names
 * no view counts as this one.
 */
export function isHoverInView(
  hovered: unknown,
  viewId: string,
): hovered is {
  hoverPosition: { coord: number; refName: string; assemblyName?: string }
} {
  return (
    isRecord(hovered) &&
    !!hovered.hoverPosition &&
    (hovered.viewId === undefined || hovered.viewId === viewId)
  )
}

/**
 * Extracts UniProt ID from an AlphaFold URL
 * Examples:
 * - https://alphafold.ebi.ac.uk/files/AF-P12345-F1-model_v6.cif -> P12345
 * - https://alphafold.ebi.ac.uk/files/msa/AF-P12345-F1-msa_v6.a3m -> P12345
 * - https://alphafold.ebi.ac.uk/files/msa/AF-P12345-4-F1-msa_v6.a3m, isoform
 *   4 -> P12345-4
 */
export function getUniprotIdFromAlphaFoldUrl(url: string) {
  const match = /AF-([A-Z0-9]+(?:-\d+)?)-F\d+/.exec(url)
  return match?.[1]
}
