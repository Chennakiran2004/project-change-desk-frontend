import styled from 'styled-components'
import { Badge, Card } from './ui'
import { formatDate } from '../utils/format'

const FieldName = styled.h3`
  margin: 0;
  font-size: 17px;
`

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 4px;
`

const Source = styled.p`
  margin: 0 0 10px;
  font-size: 13px;
  color: ${(p) => p.theme.textMuted};
`

const Values = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 24px minmax(0, 1fr);
  align-items: stretch;
  gap: 8px;
  margin-bottom: 12px;
  @media (max-width: 600px) { grid-template-columns: minmax(0, 1fr); }
`

const Arrow = styled.span`
  align-self: center;
  text-align: center;
  font-size: 18px;
  color: ${(p) => p.theme.textMuted};
  @media (max-width: 600px) { display: none; }
`

const ValueBox = styled.div`
  background: ${(p) => (p.$new ? p.theme.newTint : p.theme.oldTint)};
  border-radius: ${(p) => p.theme.radiusSmall};
  padding: 10px 12px;
  font-size: 14px;
  strong { display: block; font-size: 12px; color: ${(p) => p.theme.textMuted}; }
`

const Evidence = styled.blockquote`
  margin: 4px 0 0;
  font-size: 13px;
  color: ${(p) => p.theme.textMuted};
  border-left: 3px solid ${(p) => p.theme.border};
  padding-left: 8px;
  font-style: italic;
`

const Line = styled.p`
  margin: 0 0 4px;
  font-size: 14px;
`

const STATUS_TONE = { approved: 'success', rejected: 'danger', pending: 'warning' }
const DEPARTMENT_LABEL = { marketing: 'Marketing', sales: 'Sales', both: 'Marketing + Sales' }

export default function ChangeCard({ change, showStatus = true, children }) {
  const { decision } = change
  return (
    <Card>
      <Row>
        <FieldName>{change.field}</FieldName>
        {change.department && (
          <Badge>{DEPARTMENT_LABEL[change.department] || change.department}</Badge>
        )}
        {change.is_inferred && (
          <Badge $tone="warning" title="Department impact is the AI's inference, not stated in the brief">
            inferred
          </Badge>
        )}
        {showStatus && change.status && (
          <Badge $tone={STATUS_TONE[change.status]}>{change.status}</Badge>
        )}
      </Row>
      <Source>
        {change.project?.name}
        {change.from_version != null && ` · v${change.from_version} → v${change.to_version}`}
      </Source>
      <Values>
        <ValueBox>
          <strong>Old value</strong>
          {change.old_value}
          {change.evidence_old && <Evidence>“{change.evidence_old}”</Evidence>}
        </ValueBox>
        <Arrow aria-hidden="true">→</Arrow>
        <ValueBox $new>
          <strong>New value</strong>
          {change.new_value}
          {change.evidence_new && <Evidence>“{change.evidence_new}”</Evidence>}
        </ValueBox>
      </Values>
      {change.suggested_action && <Line>Suggested action: {change.suggested_action}</Line>}
      {decision && (
        <Line>
          {decision.decision === 'approved' ? 'Approved' : 'Rejected'} by {decision.reviewer} on{' '}
          {formatDate(decision.created_at)}
          {decision.comment && <> — “{decision.comment}”</>}
        </Line>
      )}
      {children}
    </Card>
  )
}
