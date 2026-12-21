#!/usr/bin/env node
/* global process, console, fetch, AbortSignal */
// Every value the search panel offers is validated by EBI, not by us: a
// database or tool name outside their list comes back as a 400 from `/run` at
// submit time, after the user has picked a transcript and pressed go. Nothing
// else in CI can see it -- the strings are well-typed, the bundle builds, the
// host-compat probe never submits a job -- so 3.0.0 shipped
// `uniprotkb_reference_proteomes`, a menu entry that had never worked and that
// EBI has no database for.
//
// This reads the same constants the plugin ships and asks EBI what it accepts.
// It runs daily, not on push. Run it by hand after changing either list.
//
// Only an answer from EBI can fail it. A timeout, a dropped connection, a 429 or
// a 5xx says nothing about our values, so it prints a warning and exits 0.
import {
  blastDatabaseOptions,
  ebiMsaAlgorithms,
  phmmerDatabaseOptions,
} from '../src/LaunchMsaView/components/BlastQuery/consts.ts'

const EBI_BASE = 'https://www.ebi.ac.uk/Tools/services/rest'

// Each search program has its own catalogue and its own names for the same
// data: `uniprotkb_swissprot` at ncbiblast is `swissprot` at phmmer, so neither
// list can stand in for the other.
const SEARCH_TOOLS = [
  { tool: 'ncbiblast', databases: blastDatabaseOptions },
  { tool: 'hmmer3_phmmer', databases: phmmerDatabaseOptions },
]

// Tools the plugin submits to that take no database: an aligner per EBI msa
// algorithm. The in-browser aligner is no service, and trees are built in the
// browser too.
const PLAIN_TOOLS = [...ebiMsaAlgorithms]

const problems = []
const unanswered = []

class EbiUnavailable extends Error {}

async function fetchJson(url, attempts = 3) {
  let reason
  for (let i = 0; i < attempts; i++) {
    if (i > 0) {
      await new Promise(resolve => setTimeout(resolve, 2000 * i))
    }
    let status
    try {
      const response = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(30_000),
      })
      status = response.status
      if (response.ok) {
        // awaited here so a timeout partway through the body is retried too
        return await response.json()
      }
      reason = `HTTP ${status}`
    } catch (e) {
      reason = e.message
    }
    if (status >= 400 && status < 500 && status !== 429) {
      throw new Error(`${url}: ${reason}`)
    }
  }
  throw new EbiUnavailable(`${url}: ${reason}`)
}

// Runs one check, setting aside a question EBI did not answer so that it cannot
// hide a value EBI did reject
async function ask(check) {
  try {
    await check()
  } catch (e) {
    if (e instanceof EbiUnavailable) {
      unanswered.push(e.message)
    } else {
      problems.push(e.message)
    }
  }
}

async function fetchAcceptedValues(tool, parameter) {
  const { values } = await fetchJson(
    `${EBI_BASE}/${tool}/parameterdetails/${parameter}`,
  )
  return new Set(values.values.map(v => v.value))
}

// Levenshtein would be overkill for a wrong guess like
// `uniprotkb_reference_proteomes`, whose closest real neighbours share whole
// underscore-separated words rather than a handful of characters. Rarer words
// carry the signal: two thirds of the catalogue starts `uniprotkb`, so matching
// it means nothing, while sharing `proteomes` narrows the field to a handful --
// which is what floats `pan_proteomes` to the top for the value that prompted
// this script.
function suggest(missing, accepted) {
  const frequency = new Map()
  for (const value of accepted) {
    for (const word of new Set(value.split('_'))) {
      frequency.set(word, (frequency.get(word) ?? 0) + 1)
    }
  }
  const words = new Set(missing.split('_'))
  return [...accepted]
    .map(value => ({
      value,
      score: [...new Set(value.split('_'))]
        .filter(w => words.has(w))
        .reduce((sum, w) => sum + 1 / frequency.get(w), 0),
    }))
    .filter(c => c.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(c => c.value)
}

await Promise.all([
  ...SEARCH_TOOLS.map(({ tool, databases }) =>
    ask(async () => {
      const accepted = await fetchAcceptedValues(tool, 'database')
      for (const database of databases) {
        if (!accepted.has(database)) {
          const nearest = suggest(database, accepted)
          problems.push(
            `${tool} rejects database "${database}"` +
              (nearest.length > 0
                ? `; closest EBI offers: ${nearest.join(', ')}`
                : ''),
          )
        }
      }
    }),
  ),
  // These are submitted to by name, so a name that is not a service is a 4xx
  // from a different endpoint than the database one.
  ...PLAIN_TOOLS.map(tool =>
    ask(() => fetchJson(`${EBI_BASE}/${tool}/parameters`)),
  ),
])

if (problems.length > 0) {
  console.error('Values the plugin offers that EBI will not accept:\n')
  for (const problem of problems) {
    console.error(`  ${problem}`)
  }
  console.error(
    `\nEBI's own lists are at ${EBI_BASE}/<tool>/parameterdetails/<parameter>.`,
  )
  process.exitCode = 1
}

for (const question of unanswered) {
  // `::warning::` is what GitHub Actions shows on the run's summary page
  console.log(
    `::warning::EBI did not answer, so this was not checked: ${question}`,
  )
}

if (problems.length === 0 && unanswered.length === 0) {
  const databaseCount = SEARCH_TOOLS.flatMap(t => t.databases).length
  console.log(
    `EBI accepts all ${databaseCount} databases and ${PLAIN_TOOLS.length} alignment tools the plugin offers.`,
  )
}
