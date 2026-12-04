import { useCallback, useState } from 'react'
import styled from 'styled-components'
import * as api from '../api/api'
import useFetch from '../hooks/useFetch'
import { useAuth } from '../auth/AuthContext'
import { formatDate } from '../utils/format'
import ChangeCard from '../components/ChangeCard'
import { Button, Field, PageTitle, Spinner, ErrorMessage, EmptyState, Badge } from '../components/ui'

const CardList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`

const DecisionBox = styled.div`
  border-top: 1px solid ${(p) => p.theme.border};
  margin-top: 12px;
  padding-top: 12px;
  textarea { width: 100%; min-height: 60px; resize: vertical; }
`

const ButtonRow = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
`

const Hint = styled.span`
  font-size: 13px;
  color: ${(p) => p.theme.textMuted};
`

const HistoryList = styled.ul`
  list-style: none;
  margin: 8px 0 0;
  padding: 0;
  font-size: 14px;
  li {
    padding: 6px 0;
    border-bottom: 1px solid ${(p) => p.theme.border};
  }
  li:last-child { border-bottom: none; }
`

function History({ changeId }) {
  const fetchHistory = useCallback(() => api.getChangeHistory(changeId), [changeId])
  const { data, loading, error, refetch } = useFetch(fetchHistory)
  if (loading) return <div><Hint>Loading history…</Hint></div>
  if (error) return <ErrorMessage error={error} onRetry={refetch} />
  const entries = data?.history || []
  if (entries.length === 0) return <div><Hint>No decisions yet.</Hint></div>
  return (
    <HistoryList>
      {entries.map((d) => (
        <li key={d.id}>
          <Badge $tone={d.decision === 'approved' ? 'success' : 'danger'}>{d.decision}</Badge>{' '}
          by {d.reviewer} on {formatDate(d.created_at)}
          {d.comment && <> — “{d.comment}”</>}
        </li>
      ))}
    </HistoryList>
  )
}

function DecisionControls({ change, requireRejectComment, onDecided, onConflict }) {
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const decide = async (decision) => {
    setBusy(true)
    setError(null)
    try {
      await api.postDecision(change.id, decision, comment.trim())
      onDecided(change, decision)
    } catch (err) {
      if (err.status === 409) {
        onConflict(err)
        return
      }
      setError(err)
      setBusy(false)
    }
  }

  const rejectBlocked = requireRejectComment && !comment.trim()

  return (
    <DecisionBox>
      <Field>
        <label htmlFor={`comment-${change.id}`}>
          Comment{requireRejectComment ? ' (required to reject)' : ' (optional)'}
        </label>
        <textarea
          id={`comment-${change.id}`}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Reviewer comment"
        />
      </Field>
      <ErrorMessage error={error} />
      <ButtonRow>
        <Button onClick={() => decide('approved')} disabled={busy}>
          {busy ? 'Saving…' : 'Approve'}
        </Button>
        <Button
          $variant="danger"
          onClick={() => decide('rejected')}
          disabled={busy || rejectBlocked}
        >
          Reject
        </Button>
        {rejectBlocked && <Hint>Your organisation requires a comment to reject.</Hint>}
      </ButtonRow>
    </DecisionBox>
  )
}

export default function PendingReviewPage() {
  const { auth } = useAuth()
  const { data, loading, error, refetch } = useFetch(api.getPendingChanges)
  const [notice, setNotice] = useState(null)
  const [conflict, setConflict] = useState(null)
  const [openHistoryId, setOpenHistoryId] = useState(null)

  if (loading && !data) return <Spinner />

  const changes = data || []
  const isReviewer = auth.role === 'reviewer'

  const handleDecided = (change, decision) => {
    setConflict(null)
    setNotice(`"${change.field}" was ${decision}.`)
    refetch()
  }

  const handleConflict = (err) => {
    setNotice(null)
    setConflict(err)
    refetch()
  }

  return (
    <>
      <PageTitle>Pending review</PageTitle>
      <ErrorMessage error={error} onRetry={refetch} />
      <ErrorMessage error={conflict} />
      {notice && <p><Hint>{notice}</Hint></p>}
      {!error && changes.length === 0 && (
        <EmptyState>No pending changes.</EmptyState>
      )}
      <CardList>
        {changes.map((change) => (
          <ChangeCard key={change.id} change={change} showStatus={false}>
            <div style={{ marginTop: 8 }}>
              <Button
                $variant="ghost"
                onClick={() => setOpenHistoryId(openHistoryId === change.id ? null : change.id)}
              >
                {openHistoryId === change.id ? 'Hide history' : 'Decision history'}
              </Button>
              {openHistoryId === change.id && <History changeId={change.id} />}
            </div>
            {isReviewer && (
              <DecisionControls
                change={change}
                requireRejectComment={auth.org.requireRejectComment}
                onDecided={handleDecided}
                onConflict={handleConflict}
              />
            )}
          </ChangeCard>
        ))}
      </CardList>
    </>
  )
}
