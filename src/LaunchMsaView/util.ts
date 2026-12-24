import { getContainingView, sum } from '@jbrowse/core/util'

import { isCDS, transcriptsUnder } from './codingFeature'

import type { AbstractTrackModel, Feature } from '@jbrowse/core/util'
import type { LinearGenomeViewModel } from '@jbrowse/plugin-linear-genome-view'

export function getLinearGenomeView(model: AbstractTrackModel) {
  return getContainingView(model) as LinearGenomeViewModel
}

function isNonEmptyString(v: unknown): v is string {
  return typeof v === 'string' && v !== ''
}

function uniqueDefined(vals: unknown[]): string[] {
  return [...new Set(vals.filter(isNonEmptyString))]
}

function joinDefined(sep: string, parts: unknown[]): string {
  return parts.filter(isNonEmptyString).join(sep)
}

function findTranscriptFeatures(feature: Feature) {
  const children = (feature.get('subfeatures') ?? [])
    .filter(f => !isCDS(f))
    .flatMap(transcriptsUnder)
  const transcripts = children.length > 0 ? children : transcriptsUnder(feature)
  return transcripts.length > 0 ? transcripts : [feature]
}

const found = new WeakMap<Feature, Feature[]>()

/**
 * The transcripts to choose from, each holding the CDS rows of one protein: the
 * feature's children that code, else one per protein its own CDS rows code for,
 * else the feature itself. The same feature answers with the same objects.
 */
export function getTranscriptFeatures(feature: Feature) {
  const transcripts = found.get(feature) ?? findTranscriptFeatures(feature)
  found.set(feature, transcripts)
  return transcripts
}

export function getTranscriptLength(feature: Feature) {
  const cdsLen = sum(
    feature
      .get('subfeatures')
      ?.filter(isCDS)
      .map(s => s.get('end') - s.get('start')) ?? [],
  )
  return {
    len: Math.floor(cdsLen / 3),
    mod: cdsLen % 3,
  }
}
export function getId(val?: Feature): string {
  return val?.id() ?? ''
}

// a proteome downloaded from NCBI or Ensembl names each protein by the CDS's
// protein_id rather than by its transcript
function getCdsProteinIds(transcript: Feature): unknown[] {
  return (transcript.get('subfeatures') ?? [])
    .filter(isCDS)
    .map(f => f.get('protein_id'))
}

function getMatchableIds(val?: Feature): string[] {
  return val
    ? uniqueDefined([
        val.id(),
        val.get('name'),
        val.get('id'),
        val.get('transcript_id'),
        val.get('gene_name'),
        val.get('locus_tag'),
        ...getCdsProteinIds(val),
      ])
    : []
}

export function featureMatchesId(feature: Feature, id: string): boolean {
  return getMatchableIds(feature).includes(id)
}

const geneIdPrefix = /^gene[-:]/

// A set keyed by gene, such as an OrthoFinder run over one protein per gene,
// names the gene by its GFF3 ID without NCBI's `gene-` or Ensembl's `gene:`
function getGeneMatchableIds(gene: Feature): string[] {
  const id = gene.get('id')
  return uniqueDefined([
    id,
    id?.replace(geneIdPrefix, ''),
    gene.get('gene_id'),
    gene.get('locus_tag'),
  ])
}

// OrthoFinder writes every gene name with each character that Newick or a TSV
// cannot hold replaced by `_` (its utils/gene_ids.py clean_name), so NCBI's
// gene `E(spl)m2-BFM` is `E_spl_m2-BFM` in its results. It also replaces control
// characters, which a GFF3 attribute cannot carry unescaped.
const orthoFinderUnsafe = /[\s:;(),[\]='"]/g

function findIn(candidates: string[], ids: ReadonlySet<string>) {
  return (
    candidates.find(id => ids.has(id)) ??
    candidates
      .map(id => id.replace(orthoFinderUnsafe, '_'))
      .find(id => ids.has(id))
  )
}

/** the dataset entry for this transcript, else for the gene it belongs to */
export function findDatasetId(
  transcript: Feature,
  gene: Feature,
  ids: ReadonlySet<string>,
) {
  return (
    findIn(getMatchableIds(transcript), ids) ??
    findIn(getGeneMatchableIds(gene), ids)
  )
}

export function getTranscriptDisplayName(val?: Feature) {
  return val ? joinDefined(' ', [val.get('name'), val.get('id')]) : ''
}

export function getGeneDisplayName(val?: Feature) {
  return val
    ? joinDefined(' ', [
        val.get('gene_name') ?? val.get('name'),
        val.get('id') ? `(${val.get('id')})` : undefined,
      ])
    : ''
}

export function getViewTitle(feature: Feature, transcript: Feature) {
  return `${getGeneDisplayName(feature)} - ${getTranscriptDisplayName(transcript)}`
}

export function getBlastViewTitle(feature: Feature, transcript: Feature) {
  return `BLAST - ${getViewTitle(feature, transcript)}`
}

export function getSortedTranscriptFeatures(feature: Feature) {
  const transcripts = getTranscriptFeatures(feature)
  return transcripts.toSorted(
    (a, b) => getTranscriptLength(b).len - getTranscriptLength(a).len,
  )
}

/**
 * A translation as a query, still one residue per codon: g2p numbers codons,
 * and the query row is read through it. So the partial first codon (`&`), an
 * internal stop and an unreadable codon become X, and only what trails the
 * last whole codon is dropped.
 */
export function cleanProteinSequence(seq: string) {
  return seq.replace(/[*&]+$/, '').replaceAll(/[*&]/g, 'X')
}

export function getGeneIdentifiers(feature: Feature): string[] {
  return uniqueDefined([
    feature.id(),
    feature.get('id'),
    feature.get('name'),
    feature.get('gene_id'),
    feature.get('gene_name'),
  ])
}
