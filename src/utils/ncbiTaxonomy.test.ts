import { afterEach, describe, expect, test, vi } from 'vitest'

import { resolveAssemblySpecies, resolveTaxId } from './ncbiTaxonomy'

const stubFetch = (handler: (url: string) => unknown) => {
  const seen: string[] = []
  vi.stubGlobal('fetch', (url: string) => {
    seen.push(url)
    return Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve(handler(url)),
    })
  })
  return seen
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('resolveTaxId', () => {
  test('takes a bare number as the id and spends no request on it', async () => {
    const seen = stubFetch(() => ({}))
    expect(await resolveTaxId(' 9606 ')).toBe(9606)
    expect(seen).toEqual([])
  })

  test('searches db=taxonomy for anything else', async () => {
    const seen = stubFetch(() => ({ esearchresult: { idlist: ['7955'] } }))
    expect(await resolveTaxId('zebrafish')).toBe(7955)
    expect(seen[0]).toContain('db=taxonomy')
  })

  test('an unmatched name resolves to nothing', async () => {
    stubFetch(() => ({ esearchresult: { idlist: [] } }))
    expect(await resolveTaxId('not an organism')).toBeUndefined()
  })
})

// The dialog opened on `human` whoever was browsing, which on a mouse assembly
// resolves the gene symbol to the HUMAN gene and excludes the wrong taxon, so
// mouse lands twice. db=assembly is where the assembly names JBrowse configs
// carry are indexed.
describe('resolveAssemblySpecies', () => {
  const mouse = {
    taxid: '10090',
    speciestaxid: '10090',
    speciesname: 'Mus musculus',
    organism: 'Mus musculus (house mouse)',
    assemblyname: 'GRCm39',
    ucscname: 'mm39',
    assemblyaccession: 'GCF_000001635.27',
    synonym: { genbank: 'GCA_000001635.9', refseq: 'GCF_000001635.27' },
  }
  const chicken = {
    taxid: '9031',
    speciestaxid: '9031',
    speciesname: 'Gallus gallus',
    organism: 'Gallus gallus (chicken)',
    assemblyname: 'bGalGal1.mat.broiler.GRCg7b',
    assemblyaccession: 'GCF_016699485.2',
  }
  const salmonella = {
    taxid: '28901',
    speciestaxid: '28901',
    speciesname: 'Salmonella enterica',
    organism: 'Salmonella enterica (enterobacteria)',
    assemblyname: 'PDT000123456.1',
    ucscname: '',
    assemblyaccession: 'GCA_000000001.1',
  }
  const dog = {
    taxid: '9615',
    speciestaxid: '9612',
    speciesname: 'Canis lupus',
    organism: 'Canis lupus familiaris (dog)',
    assemblyname: 'canfam4',
    ucscname: '',
    assemblyaccession: 'GCA_000002285.3',
  }
  const castaneus = {
    taxid: '10091',
    speciestaxid: '10090',
    speciesname: 'Mus musculus',
    organism: 'Mus musculus castaneus (southeastern Asian house mouse)',
    assemblyname: 'CAST_EiJ_v3',
  }

  /** NCBI answering `records`, in that order, and `genes` for a gene count */
  const stubNcbi = (records: object[], genes = 0) => {
    const uids = records.map((_, i) => `${i + 1}`)
    return stubFetch(url =>
      url.includes('esummary')
        ? {
            result: Object.fromEntries(records.map((r, i) => [uids[i]!, r])),
          }
        : url.includes('db=gene')
          ? { esearchresult: { count: `${genes}`, idlist: [] } }
          : { esearchresult: { idlist: uids } },
    )
  }

  test('resolves an assembly name to the species it is an assembly of', async () => {
    const seen = stubNcbi([mouse])
    expect(await resolveAssemblySpecies('mm39')).toEqual({
      taxId: 10090,
      speciesName: 'Mus musculus',
    })
    expect(seen[0]).toContain('db=assembly')
    expect(seen[1]).toContain('esummary')
    // a genome filed under its species needs no gene count
    expect(seen).toHaveLength(2)
  })

  test('takes the assembly of that name, not an isolate the text search ranks first', async () => {
    const seen = stubNcbi([salmonella, mouse])
    expect((await resolveAssemblySpecies('mm39'))?.taxId).toBe(10090)
    // both hits have to be asked for and summarized to be compared
    expect(seen[0]).toContain('retmax=50')
    expect(new URL(seen[1]!).searchParams.get('id')).toBe('1,2')
  })

  test('takes the assembly whose longer name ends in the one asked for', async () => {
    stubNcbi([salmonella, chicken])
    expect((await resolveAssemblySpecies('GRCg7b'))?.taxId).toBe(9031)
  })

  test('prefers the whole name to the end of a longer one', async () => {
    stubNcbi([{ ...chicken, assemblyname: 'x.GRCm39' }, mouse])
    expect((await resolveAssemblySpecies('GRCm39'))?.taxId).toBe(10090)
  })

  test("resolves to nothing when the name is two species' at once", async () => {
    stubNcbi([
      { ...mouse, assemblyname: 'a.hap1' },
      { ...chicken, assemblyname: 'b.hap1' },
    ])
    expect(await resolveAssemblySpecies('hap1')).toBeUndefined()
    stubNcbi([
      { ...mouse, assemblyname: 'SK1' },
      { ...chicken, assemblyname: 'SK1' },
    ])
    expect(await resolveAssemblySpecies('SK1')).toBeUndefined()
  })

  test('resolves to nothing when no record found carries the name', async () => {
    stubNcbi([salmonella])
    expect(await resolveAssemblySpecies('hs1')).toBeUndefined()
  })

  test.each(['GRCM39', 'GCF_000001635.27', 'GCF_000001635', 'GCA_000001635.9'])(
    'finds an assembly by its other names: %s',
    async name => {
      stubNcbi([salmonella, mouse])
      expect((await resolveAssemblySpecies(name))?.taxId).toBe(10090)
    },
  )

  test("takes the assembly's own taxon where its genes are filed there", async () => {
    const seen = stubNcbi([dog], 1000)
    expect(await resolveAssemblySpecies('canFam4')).toEqual({
      taxId: 9615,
      speciesName: 'Canis lupus familiaris',
    })
    expect(new URL(seen[2]!).searchParams.get('term')).toBe('9615[taxid]')
  })

  test('takes the species of a subspecies holding only a few genes', async () => {
    stubNcbi([castaneus], 999)
    expect(await resolveAssemblySpecies('CAST_EiJ_v3')).toEqual({
      taxId: 10090,
      speciesName: 'Mus musculus',
    })
  })

  test('an assembly NCBI does not index resolves to nothing, without a summary call', async () => {
    const seen = stubNcbi([])
    expect(await resolveAssemblySpecies('my_custom_asm')).toBeUndefined()
    expect(seen).toHaveLength(1)
  })

  test('a summary carrying no species resolves to nothing rather than taxon NaN', async () => {
    stubNcbi([{ ucscname: 'hg38' }])
    expect(await resolveAssemblySpecies('hg38')).toBeUndefined()
  })

  test('an empty name asks nothing', async () => {
    const seen = stubFetch(() => ({}))
    expect(await resolveAssemblySpecies('  ')).toBeUndefined()
    expect(seen).toEqual([])
  })
})
