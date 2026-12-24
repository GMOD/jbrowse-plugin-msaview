/**
 * The query row's domains on the genome, as data plus color objects. A
 * cross-plugin contract: jbrowse-plugin-protein3d reads it off the view.
 *
 * In grammar-of-graphics terms, `features` is the data: each feature's
 * accession, name, `kind` and regions, and in `fields` the value of every
 * field an alignment mark reads. `colors` holds one color object per field:
 * `accession`'s always, and each field an alignment mark colors by, each an
 * ordinal scale pinned to the values, fills and names the alignment dealt on
 * the query row. The genome track's display and the structure read them.
 */
import { featureField, isSiteType } from 'react-msaview'

import { seqPosToGenomeRegions } from './msaCoordToGenomeCoord'

import type { GenomeRegion, SeqPosModel } from './msaCoordToGenomeCoord'
import type {
  AlignmentMark,
  Annotation,
  ColorChannel,
  FeatureEncodingSpec,
  SharedScale,
} from 'react-msaview'

export type DomainKind = 'domain' | 'site'

/** One accession the alignment draws on the query row. */
export interface ConnectedDomain {
  /** the label the alignment's legend shows for the accession */
  name: string
  accession: string
  /**
   * `site` for a set of functional residues (a CDD Site, a GFF `*_site`),
   * `domain` for anything else
   */
  kind: DomainKind
  /**
   * 0-based half-open, ascending, contiguous bases merged: one region per exon
   * piece of a domain, or per run of a site's scattered residues, in the
   * transcript's refName spelling
   */
  regions: GenomeRegion[]
  /**
   * the value its first feature gives each field an alignment mark reads,
   * such as `type`; absent where it gives none
   */
  fields?: Record<string, string>
}

/**
 * A field's colors as the alignment dealt them on the query row, spelt as a
 * JBrowse display's `encoding.color`: each value in `scale.domain`, its fill
 * in `scale.range` and its legend name in `scale.names`
 */
export interface ConnectedColor {
  field: string
  scale: {
    type: 'ordinal'
    domain: string[]
    range: string[]
    names: string[]
  }
  legend: { title: string }
}

export interface ConnectedDomains {
  /** largest first by residues covered */
  features: ConnectedDomain[]
  /** `accession`'s color object, and one per field an alignment mark colors by */
  colors: { accession: ConnectedColor; [field: string]: ConnectedColor }
}

export function annotationKind(featureType: string | undefined): DomainKind {
  return isSiteType(featureType) ? 'site' : 'domain'
}

export interface DomainSource extends SeqPosModel {
  showDomains: boolean
  querySeqName: string
  annotationsByRow: Record<string, Annotation[]>
  annotationTypes: Map<string, Annotation>
  /** the features each alignment mark draws, whatever columns are shown */
  markFeatures: readonly (readonly Annotation[])[]
  /** each mark's fill per feature, in `markFeatures`' order */
  markStyles: readonly { colors: ReadonlyMap<Annotation, { fill: string }> }[]
  /** the alignment's marks, in drawing order */
  alignmentMarks: readonly Pick<AlignmentMark, 'filter' | 'encoding'>[]
  /** the color a mark naming none paints through */
  encoding?: FeatureEncodingSpec
  /** the scale a mark's field color resolves to, shared with its legend */
  scaleOf: (channel: ColorChannel, table: 'features') => SharedScale
}

/**
 * The query row's features. react-msaview keys them by the name the row has on
 * screen, where a tree writes a colon as an underscore, and `querySeqName` may
 * have either.
 */
function queryAnnotations({ annotationsByRow, querySeqName }: DomainSource) {
  const underscored = (name: string) => name.replaceAll(':', '_')
  const row =
    querySeqName in annotationsByRow
      ? querySeqName
      : Object.keys(annotationsByRow).find(
          name => underscored(name) === underscored(querySeqName),
        )
  return row === undefined ? [] : (annotationsByRow[row] ?? [])
}

function fieldColorOf(
  model: DomainSource,
  mark: DomainSource['alignmentMarks'][number],
) {
  const color = mark.encoding?.color ?? model.encoding?.color
  return color && 'field' in color ? color : undefined
}

/** each value of `field` the alignment draws on the query row, its fill and its legend name, first fill first */
function pinnedColor(
  model: DomainSource,
  channel: ColorChannel,
  marks: readonly number[],
): ConnectedColor {
  const scale = model.scaleOf(channel, 'features')
  const names = new Map(
    scale.items.flatMap(({ value, label }): [string, string][] =>
      value === undefined ? [] : [[value, label]],
    ),
  )
  const fills = new Map<string, string>()
  const annotations = queryAnnotations(model)
  for (const i of marks) {
    const drawn = new Set(model.markFeatures[i])
    const colors = model.markStyles[i]?.colors
    for (const annotation of annotations) {
      const value = featureField(annotation, channel.field)
      const fill = colors?.get(annotation)?.fill
      if (drawn.has(annotation) && value !== undefined && fill) {
        fills.set(value, fills.get(value) ?? fill)
      }
    }
  }
  return {
    field: channel.field,
    scale: {
      type: 'ordinal',
      domain: [...fills.keys()],
      range: [...fills.values()],
      names: [...fills.keys()].map(value => names.get(value) ?? value),
    },
    legend: { title: scale.title },
  }
}

/** a color object per field the alignment's marks color by, pinned to what they draw */
function fieldColors(model: DomainSource) {
  const byField = new Map<string, { channel: ColorChannel; marks: number[] }>()
  if (model.showDomains) {
    model.alignmentMarks.forEach((mark, i) => {
      const channel = fieldColorOf(model, mark)
      if (channel) {
        const entry = byField.get(channel.field)
        byField.set(channel.field, {
          channel: entry?.channel ?? channel,
          marks: [...(entry?.marks ?? []), i],
        })
      }
    })
  }
  return Object.fromEntries(
    [...byField].map(([field, { channel, marks }]) => [
      field,
      pinnedColor(model, channel, marks),
    ]),
  )
}

/** every field a mark's filter tests or its color reads */
function markFields(model: DomainSource) {
  return [
    ...new Set(
      model.alignmentMarks.flatMap(mark => {
        const color = fieldColorOf(model, mark)
        return [
          ...(mark.filter ?? []).map(p => p.field),
          ...(color ? [color.field] : []),
        ]
      }),
    ),
  ]
}

function fieldValues(annotation: Annotation, fields: readonly string[]) {
  return Object.fromEntries(
    fields.flatMap(field => {
      const value = featureField(annotation, field)
      return value === undefined ? [] : [[field, value]]
    }),
  )
}

function mergeAdjacent(regions: GenomeRegion[]) {
  const merged: GenomeRegion[] = []
  for (const region of regions.toSorted((a, b) => a.start - b.start)) {
    const last = merged.at(-1)
    if (last?.refName === region.refName && region.start <= last.end) {
      last.end = Math.max(last.end, region.end)
    } else {
      merged.push({ ...region })
    }
  }
  return merged
}

/**
 * The genome regions under the query row's residues `positions`, 0-based
 * ungapped.
 */
export function residuesToGenomeRegions(
  model: SeqPosModel,
  positions: Iterable<number>,
) {
  const pieces: GenomeRegion[] = []
  for (const pos of positions) {
    pieces.push(...seqPosToGenomeRegions(model, pos))
  }
  return mergeAdjacent(pieces)
}

/**
 * Each feature of the query row some alignment mark draws, in file order, with
 * the fill of the first mark drawing it. While `marks` is unset one mark draws
 * every feature in the overlay's colors. Hidden columns do not narrow it, so
 * a domain keeps all its residues on the genome and the structure.
 */
function drawnFills(model: DomainSource) {
  const marks = model.showDomains
    ? model.markFeatures.map((features, i) => ({
        drawn: new Set(features),
        colors: model.markStyles[i]?.colors,
      }))
    : []
  const fills = new Map<Annotation, string>()
  for (const annotation of queryAnnotations(model)) {
    const fill = marks
      .find(m => m.drawn.has(annotation))
      ?.colors?.get(annotation)?.fill
    if (fill) {
      fills.set(annotation, fill)
    }
  }
  return fills
}

/**
 * The query row's domains as the alignment draws them, one per accession, so
 * a CDD site's scattered residues are one feature, in the fill of the first
 * one drawn. Empty while the domain overlay is off.
 */
export function connectedDomains(model: DomainSource): ConnectedDomains {
  const fills = drawnFills(model)
  const fields = markFields(model)
  const byAccession = new Map<string, Annotation[]>()
  for (const annotation of fills.keys()) {
    const list = byAccession.get(annotation.accession)
    if (list) {
      list.push(annotation)
    } else {
      byAccession.set(annotation.accession, [annotation])
    }
  }
  const placed = [...byAccession]
    .flatMap(([accession, annotations]) => {
      // annotations count residues 1-based inclusive
      const positions = new Set<number>()
      for (const { start, end } of annotations) {
        for (let pos = start - 1; pos < end; pos++) {
          positions.add(pos)
        }
      }
      const first = annotations[0]!
      const fill = fills.get(first)
      const regions = residuesToGenomeRegions(model, positions)
      const values = fieldValues(first, fields)
      return fill && regions.length > 0
        ? [
            {
              feature: {
                name: model.annotationTypes.get(accession)?.name ?? first.name,
                accession,
                kind: annotationKind(first.featureType),
                regions,
                ...(Object.keys(values).length > 0 ? { fields: values } : {}),
              },
              fill,
              residues: positions.size,
            },
          ]
        : []
    })
    .toSorted((a, b) => b.residues - a.residues)
  return {
    features: placed.map(p => p.feature),
    colors: {
      ...fieldColors(model),
      accession: {
        field: 'accession',
        scale: {
          type: 'ordinal',
          domain: placed.map(p => p.feature.accession),
          range: placed.map(p => p.fill),
          names: placed.map(p => p.feature.name),
        },
        legend: { title: 'Domains' },
      },
    },
  }
}
