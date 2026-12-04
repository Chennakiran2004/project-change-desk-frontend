import { useState } from 'react'
import styled from 'styled-components'
import * as api from '../api/api'
import { useAlerts } from '../alerts/AlertsContext'
import { formatDate } from '../utils/format'
import { Badge, Button, Card, PageTitle, Spinner, ErrorMessage, EmptyState } from '../components/ui'

const AlertCard = styled(Card)`
  margin-bottom: 12px;
  opacity: ${(p) => (p.$read ? 0.65 : 1)};
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  p { margin: 0 0 4px; font-size: 14px; }
`

const Title = styled.p`
  font-weight: 600;
  font-size: 15px !important;
`

const Meta = styled.div`
  font-size: 13px;
  color: ${(p) => p.theme.textMuted};
  text-align: right;
  white-space: nowrap;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
`

export default function AlertsPage() {
  const { alerts, data, loading, error, refetch } = useAlerts()
  const [busyId, setBusyId] = useState(null)
  const [actionError, setActionError] = useState(null)

  if (loading && !data) return <Spinner />

  const markRead = async (id) => {
    setBusyId(id)
    setActionError(null)
    try {
      await api.markAlertRead(id)
    } catch (err) {
      setActionError(err)
    } finally {
      setBusyId(null)
      refetch()
    }
  }

  return (
    <>
      <PageTitle>Alerts</PageTitle>
      <ErrorMessage error={error} onRetry={refetch} />
      <ErrorMessage error={actionError} />
      {!error && alerts.length === 0 && <EmptyState>No alerts for your department.</EmptyState>}
      {alerts.map((alert) => {
        const change = alert.change || {}
        return (
          <AlertCard key={alert.id} $read={alert.is_read}>
            <div>
              <Title>
                {change.project?.name ? `${change.project.name}: ` : ''}
                {change.field} changed{' '}
                {!alert.is_read && <Badge $tone="warning">new</Badge>}
              </Title>
              <p>{change.old_value} → {change.new_value}</p>
              {change.suggested_action && <p>Suggested action: {change.suggested_action}</p>}
              {change.is_inferred && (
                <p><Badge $tone="warning">inferred</Badge> Department impact is the AI's inference.</p>
              )}
            </div>
            <Meta>
              <span>{formatDate(alert.created_at)}</span>
              {!alert.is_read && (
                <Button
                  $variant="ghost"
                  onClick={() => markRead(alert.id)}
                  disabled={busyId === alert.id}
                >
                  {busyId === alert.id ? 'Saving…' : 'Mark as read'}
                </Button>
              )}
            </Meta>
          </AlertCard>
        )
      })}
    </>
  )
}
