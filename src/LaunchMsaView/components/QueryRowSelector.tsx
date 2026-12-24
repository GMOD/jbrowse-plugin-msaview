import React from 'react'

import { Alert, MenuItem } from '@mui/material'
import { observer } from 'mobx-react'
import { makeStyles } from 'tss-react/mui'

import TextField2 from '../../components/TextField2'

import type { QueryRowMatch } from '../detectQueryRow'
import type { SequenceStatus } from './SequenceStatus'

const useStyles = makeStyles()({
  field: {
    marginTop: 20,
  },
  alert: {
    marginTop: 10,
  },
})

/** Rounded down, since 100% is a row that is the protein */
function percent(fraction: number) {
  return `${Math.floor(fraction * 100)}%`
}

/**
 * Where a trimmed row sits in the protein. The offset is what the view maps
 * through, so the alert says it rather than leaving the user to wonder why the
 * row is shorter than their transcript.
 */
function partialCoverage({
  identity,
  offset,
}: {
  identity: number
  offset: number
}) {
  const covering = `, covering ${percent(identity)} of it`
  return offset > 0
    ? `${covering} from residue ${offset + 1}`
    : offset < 0
      ? `${covering} and running ${-offset} residues past its start`
      : covering
}

function shifted(offset: number) {
  return offset === 0
    ? 'n'
    : offset > 0
      ? `n + ${offset}`
      : `n \u2212 ${-offset}`
}

/**
 * Which MSA row corresponds to the selected transcript. Clicking and hovering in
 * the alignment reach the genome only through this name, and a wrong one fails
 * silently -- the view opens, renders, and never navigates -- so the field fills
 * itself in from the pasted alignment and offers that alignment's own row names
 * rather than a free text box the user can typo.
 */
const QueryRowSelector = observer(function QueryRowSelector({
  names,
  detected,
  rowMatch,
  querySeqName,
  setQuerySeqName,
  sequenceStatus,
}: {
  names: string[]
  detected?: QueryRowMatch
  /** how the row in use matches the protein, undefined when it does not */
  rowMatch?: QueryRowMatch
  querySeqName: string
  setQuerySeqName: (arg: string) => void
  sequenceStatus: SequenceStatus
}) {
  const { classes } = useStyles()

  return (
    <>
      {names.length > 0 ? (
        <TextField2
          variant="outlined"
          label="MSA row matching the selected transcript"
          select
          fullWidth
          className={classes.field}
          value={names.includes(querySeqName) ? querySeqName : ''}
          onChange={event => {
            setQuerySeqName(event.target.value)
          }}
        >
          {names.map(name => (
            <MenuItem value={name} key={name}>
              {name}
              {detected?.name === name ? ' — matches your protein' : ''}
            </MenuItem>
          ))}
        </TextField2>
      ) : (
        <TextField2
          variant="outlined"
          label="MSA row matching the selected transcript"
          fullWidth
          className={classes.field}
          helperText="Paste an alignment above and this fills in on its own"
          value={querySeqName}
          onChange={event => {
            setQuerySeqName(event.target.value)
          }}
        />
      )}

      {rowMatch ? (
        rowMatch.quality === 'similar' ? (
          <Alert severity="warning" className={classes.alert}>
            <strong>{rowMatch.name}</strong> is {percent(rowMatch.identity)}{' '}
            identical to your protein where the two overlap, but is not the same
            sequence. Clicking the alignment navigates the genome view,
            approximately: residue n of the row is read as residue{' '}
            {shifted(rowMatch.offset)} of your protein, so where one of them has
            an insertion or a deletion, the residues to one side of it land on
            the wrong codon.
          </Alert>
        ) : (
          <Alert severity="success" className={classes.alert}>
            Matched <strong>{rowMatch.name}</strong> to your protein sequence
            {rowMatch.quality === 'exact' ? '' : partialCoverage(rowMatch)}.
            Clicking the alignment will navigate the genome view.
          </Alert>
        )
      ) : names.includes(querySeqName) && sequenceStatus === 'ready' ? (
        <Alert severity="warning" className={classes.alert}>
          The residues of <strong>{querySeqName}</strong> do not match your
          protein. Clicking the alignment takes its first residue as your
          protein&apos;s first, so if the row is trimmed or is another isoform
          the genome view lands on the wrong codon.
        </Alert>
      ) : names.length > 0 && !querySeqName && sequenceStatus !== 'loading' ? (
        <Alert severity="warning" className={classes.alert}>
          {sequenceStatus === 'ready'
            ? 'No row matched your protein sequence'
            : 'There is no protein sequence to match a row against'}{' '}
          — pick the one for your gene above. Without it the alignment still
          renders, but clicking it will not navigate the genome view.
        </Alert>
      ) : null}
    </>
  )
})

export default QueryRowSelector
