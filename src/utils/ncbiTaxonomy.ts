import { eutilsJson, eutilsUrl } from './eutils'

/**
 * Free text -> NCBI taxon id. A bare number is taken as the id itself; anything
 * else is searched against db=taxonomy, which resolves a scientific name
 * (`Danio rerio`), a common name (`zebrafish`) and a genus alike.
 *
 * This replaces a fixed list of species the dialog used to offer. The query
 * taxon has to match the assembly the user is browsing -- `resolveGeneId`
 * searches `SYMBOL[Gene Name] AND <taxid>[taxid]` -- so a list that stops at 23
 * species silently resolves the wrong organism's gene for anyone outside it.
 */
export async function resolveTaxId(query: string, signal?: AbortSignal) {
  const term = query.trim()
  if (!term) {
    return undefined
  }
  if (/^\d+$/.test(term)) {
    return Number(term)
  }
  const json = await eutilsJson<{ esearchresult?: { idlist?: string[] } }>(
    eutilsUrl('esearch', {
      db: 'taxonomy',
      term,
      retmax: '1',
      retmode: 'json',
    }),
    { signal },
  )
  const id = json.esearchresult?.idlist?.[0]
  return id ? Number(id) : undefined
}

interface AssemblyRecord {
  taxid?: string
  speciestaxid?: string
  speciesname?: string
  /** the scientific name, then the common one in parentheses */
  organism?: string
  assemblyname?: string
  ucscname?: string
  assemblyaccession?: string
  synonym?: { genbank?: string; refseq?: string }
}

interface AssemblySummary {
  result?: Record<string, AssemblyRecord>
}

const lower = (names: (string | undefined)[]) =>
  names.flatMap(n => (n ? [n.toLowerCase()] : []))

/** Whether `record` is the assembly `name` names, by name or by accession. */
function isNamed(record: AssemblyRecord, name: string) {
  const accessions = lower([
    record.assemblyaccession,
    record.synonym?.genbank,
    record.synonym?.refseq,
  ])
  return [
    ...lower([record.ucscname, record.assemblyname]),
    ...accessions,
    ...accessions.map(a => a.replace(/\.\d+$/, '')),
  ].includes(name)
}

/** Whether `name` ends `record`'s, as GRCg7b does bGalGal1.mat.broiler.GRCg7b. */
function endsWithName(record: AssemblyRecord, name: string) {
  return ['.', '-', ' '].some(separator =>
    record.assemblyname?.toLowerCase().endsWith(`${separator}${name}`),
  )
}

/**
 * The record `name` names, if every record it names is of one species: assembly
 * names are not unique, and `hap1` ends those of many genomes.
 */
function pickAssembly(records: AssemblyRecord[], name: string) {
  const wanted = name.toLowerCase()
  const exact = records.filter(r => isNamed(r, wanted))
  const named =
    exact.length > 0 ? exact : records.filter(r => endsWithName(r, wanted))
  return new Set(named.map(r => r.speciestaxid)).size === 1
    ? named[0]
    : undefined
}

// NCBI Gene holds thousands of genes under the taxon an annotated genome is
// filed by, and at most a few hundred, often only the mitochondrion's, under a
// species or subspecies that is not one.
const annotatedGeneCount = 1000

async function hasAnnotatedGenes(taxId: number, signal?: AbortSignal) {
  const json = await eutilsJson<{ esearchresult?: { count?: string } }>(
    eutilsUrl('esearch', {
      db: 'gene',
      term: `${taxId}[taxid]`,
      retmax: '0',
      retmode: 'json',
    }),
    { signal },
  )
  return Number(json.esearchresult?.count) >= annotatedGeneCount
}

/**
 * A JBrowse assembly name -> the taxon NCBI files its genes under.
 *
 * The dialog's query species used to open on `human` whoever was browsing, and
 * that is the same silent wrong answer the 23-species list gave: `resolveGeneId`
 * searches `SYMBOL[Gene Name] AND <taxid>[taxid]`, so a user right-clicking a
 * mouse gene got the HUMAN gene of that symbol, its orthologs, and mouse twice
 * — once as the query row and once as an ortholog, because the excluded taxon
 * was the wrong one. A symbol with no human counterpart failed outright.
 *
 * db=assembly is a text search over isolate names too, newest first: `mm39`
 * answers a Salmonella ahead of the mouse, and `dm6` a Klebsiella ahead of the
 * fly. So only a record that carries the name asked for counts, and an assembly
 * NCBI has none for resolves to nothing, where the caller keeps its own default.
 *
 * The taxon is the assembly's own where genes are filed under it, as dog's are
 * under Canis lupus familiaris and yeast's under S288C, and otherwise the
 * species', as for a Mus musculus castaneus assembly.
 */
export async function resolveAssemblySpecies(
  assemblyName: string,
  signal?: AbortSignal,
) {
  const term = assemblyName.trim()
  if (!term) {
    return undefined
  }
  const search = await eutilsJson<{ esearchresult?: { idlist?: string[] } }>(
    eutilsUrl('esearch', {
      db: 'assembly',
      term,
      retmax: '50',
      retmode: 'json',
    }),
    { signal },
  )
  const uids = search.esearchresult?.idlist ?? []
  if (uids.length === 0) {
    return undefined
  }
  const summary = await eutilsJson<AssemblySummary>(
    eutilsUrl('esummary', {
      db: 'assembly',
      id: uids.join(','),
      retmode: 'json',
    }),
    { signal },
  )
  const record = pickAssembly(
    uids.flatMap(uid => summary.result?.[uid] ?? []),
    term,
  )
  const own = Number(record?.taxid)
  const species = Number(record?.speciestaxid)
  if (!record?.speciesname || !species) {
    return undefined
  }
  return own && own !== species && (await hasAnnotatedGenes(own, signal))
    ? {
        taxId: own,
        speciesName:
          record.organism?.replace(/ \([^()]*\)$/, '') ?? record.speciesname,
      }
    : { taxId: species, speciesName: record.speciesname }
}
