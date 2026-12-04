import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import styled from 'styled-components'
import * as api from '../api/api'
import useFetch from '../hooks/useFetch'
import { useAuth } from '../auth/AuthContext'
import { formatDate } from '../utils/format'
import { Badge, Button, Card, Field, PageTitle, Spinner, ErrorMessage, EmptyState } from '../components/ui'

const Section = styled(Card)`
  margin-bottom: 20px;
  h2 { margin: 0 0 12px; font-size: 17px; }
`

const VersionTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
  th, td {
    text-align: left;
    padding: 8px 10px;
    border-bottom: 1px solid ${(p) => p.theme.border};
  }
  th { color: ${(p) => p.theme.textMuted}; font-weight: 600; }
`

const Content = styled.pre`
  margin: 0;
  padding: 12px;
  background: ${(p) => p.theme.bg};
  border-radius: 6px;
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 320px;
  overflow: auto;
  font-size: 13px;
`

const InlineForm = styled.form`
  display: flex;
  align-items: flex-end;
  gap: 12px;
  flex-wrap: wrap;
  > div { margin-bottom: 0; }
`

const Note = styled.p`
  font-size: 14px;
  margin: 8px 0 0;
  color: ${(p) =>
    p.$tone === 'success' ? p.theme.success
    : p.$tone === 'warning' ? p.theme.warning
    : p.theme.textMuted};
`

const ComparisonItem = styled.div`
  padding: 12px 0;
  border-bottom: 1px solid ${(p) => p.theme.border};
  &:first-of-type { padding-top: 0; }
  &:last-of-type { border-bottom: none; padding-bottom: 0; }
`

const ComparisonHead = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 14px;
`

function VersionContent({ projectId, versionNumber }) {
  const fetchVersion = useCallback(
    () => api.getVersion(projectId, versionNumber),
    [projectId, versionNumber],
  )
  const { data, loading, error, refetch } = useFetch(fetchVersion)
  if (loading) return <Note>Loading content…</Note>
  if (error) return <ErrorMessage error={error} onRetry={refetch} />
  return <Content>{data.content}</Content>
}

function VersionsSection({ projectId, versions }) {
  const [openNumber, setOpenNumber] = useState(null)

  return (
    <Section>
      <h2>Version history</h2>
      {versions.length === 0 ? (
        <EmptyState>No versions uploaded yet.</EmptyState>
      ) : (
        <VersionTable>
          <thead>
            <tr>
              <th>Version</th>
              <th>File</th>
              <th>Uploaded by</th>
              <th>Uploaded at</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {versions.map((v) => {
              const open = openNumber === v.version_number
              return [
                <tr key={v.id}>
                  <td>v{v.version_number}</td>
                  <td>{v.file_name}</td>
                  <td>{v.uploaded_by}</td>
                  <td>{formatDate(v.created_at)}</td>
                  <td>
                    <Button
                      $variant="ghost"
                      onClick={() => setOpenNumber(open ? null : v.version_number)}
                    >
                      {open ? 'Hide' : 'View'}
                    </Button>
                  </td>
                </tr>,
                open && (
                  <tr key={`${v.id}-content`}>
                    <td colSpan={5}>
                      <VersionContent projectId={projectId} versionNumber={v.version_number} />
                    </td>
                  </tr>
                ),
              ]
            })}
          </tbody>
        </VersionTable>
      )}
    </Section>
  )
}

function UploadSection({ projectId, onUploaded }) {
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file) return
    const form = e.target
    setBusy(true)
    setError(null)
    setSuccess(null)
    try {
      const version = await api.uploadVersion(projectId, file)
      setSuccess(`Uploaded ${version.file_name} as v${version.version_number}.`)
      setFile(null)
      form.reset()
      onUploaded()
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Section>
      <h2>Upload a new version</h2>
      <InlineForm onSubmit={handleSubmit}>
        <Field>
          <label htmlFor="file">TXT or text-based PDF, up to 1 MB</label>
          <input
            id="file"
            type="file"
            accept=".txt,.pdf"
            onChange={(e) => setFile(e.target.files[0] || null)}
          />
        </Field>
        <Button type="submit" disabled={busy || !file}>
          {busy ? 'Uploading…' : 'Upload'}
        </Button>
      </InlineForm>
      <ErrorMessage error={error} />
      {success && <Note $tone="success">{success}</Note>}
    </Section>
  )
}

function RunComparisonSection({ projectId, versions, onChanged }) {
  const [fromVersion, setFromVersion] = useState('')
  const [toVersion, setToVersion] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const orderInvalid = fromVersion && toVersion && Number(fromVersion) >= Number(toVersion)

  const run = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await api.createComparison(projectId, Number(fromVersion), Number(toVersion))
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
      onChanged()
    }
  }

  return (
    <Section>
      <h2>Run AI comparison</h2>
      {versions.length < 2 ? (
        <EmptyState>Upload at least two versions to run a comparison.</EmptyState>
      ) : (
        <InlineForm onSubmit={run}>
          <Field>
            <label htmlFor="from">From (earlier) version</label>
            <select id="from" value={fromVersion} onChange={(e) => setFromVersion(e.target.value)} required>
              <option value="">Select…</option>
              {versions.map((v) => (
                <option key={v.id} value={v.version_number}>v{v.version_number}</option>
              ))}
            </select>
          </Field>
          <Field>
            <label htmlFor="to">To (later) version</label>
            <select id="to" value={toVersion} onChange={(e) => setToVersion(e.target.value)} required>
              <option value="">Select…</option>
              {versions.map((v) => (
                <option key={v.id} value={v.version_number}>v{v.version_number}</option>
              ))}
            </select>
          </Field>
          <Button type="submit" disabled={busy || !fromVersion || !toVersion || orderInvalid}>
            {busy ? 'Comparing…' : 'Compare'}
          </Button>
        </InlineForm>
      )}
      {orderInvalid && <Note $tone="warning">The "from" version must be earlier than the "to" version.</Note>}
      {busy && <Note>Waiting for the AI. This can take up to 30 seconds.</Note>}
      <ErrorMessage error={error} />
    </Section>
  )
}

const COMPARISON_TONE = { complete: 'success', failed: 'danger', pending: 'warning' }

function ComparisonRow({ comparison, canRetry, onChanged }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const retry = async () => {
    setBusy(true)
    setError(null)
    try {
      await api.retryComparison(comparison.id)
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
      onChanged()
    }
  }

  const changeCount = comparison.changes?.length || 0

  return (
    <ComparisonItem>
      <ComparisonHead>
        <strong>v{comparison.from_version} → v{comparison.to_version}</strong>
        <Badge $tone={COMPARISON_TONE[comparison.status]}>{comparison.status}</Badge>
        <span>by {comparison.created_by} on {formatDate(comparison.created_at)}</span>
      </ComparisonHead>
      {comparison.status === 'complete' && (
        <Note>
          {changeCount} change{changeCount === 1 ? '' : 's'} found.{' '}
          <Link to="/review">Open pending review →</Link>
        </Note>
      )}
      {comparison.discarded_count > 0 && (
        <Note $tone="warning">
          {comparison.discarded_count} unverified change
          {comparison.discarded_count === 1 ? ' was' : 's were'} discarded because the evidence
          quote was not found in the document.
        </Note>
      )}
      {comparison.status === 'failed' && comparison.error_message && (
        <ErrorMessage error={{ message: comparison.error_message }} />
      )}
      {comparison.status === 'failed' && (
        <Note>The uploaded versions are untouched.</Note>
      )}
      <ErrorMessage error={error} />
      {canRetry && comparison.can_retry && (
        <Button onClick={retry} disabled={busy} style={{ marginTop: 8 }}>
          {busy ? 'Retrying… (up to 30 seconds)' : 'Retry comparison'}
        </Button>
      )}
    </ComparisonItem>
  )
}

function ComparisonsSection({ state, canRetry }) {
  const { data, loading, error, refetch } = state
  const comparisons = data || []

  return (
    <Section>
      <h2>Comparisons</h2>
      {loading && !data && <Spinner />}
      <ErrorMessage error={error} onRetry={refetch} />
      {data && comparisons.length === 0 && <EmptyState>No comparisons run yet.</EmptyState>}
      {comparisons.map((c) => (
        <ComparisonRow key={c.id} comparison={c} canRetry={canRetry} onChanged={refetch} />
      ))}
    </Section>
  )
}

export default function ProjectDetailPage() {
  const { id } = useParams()
  const { auth } = useAuth()
  const isDesigner = auth.role === 'designer'
  const canSeeComparisons = isDesigner || auth.role === 'reviewer'

  const fetchProject = useCallback(() => api.getProject(id), [id])
  const fetchVersions = useCallback(() => api.getVersions(id), [id])
  const fetchComparisons = useCallback(
    () => (canSeeComparisons ? api.getComparisons(id) : Promise.resolve(null)),
    [id, canSeeComparisons],
  )

  const project = useFetch(fetchProject)
  const versionsState = useFetch(fetchVersions)
  const comparisonsState = useFetch(fetchComparisons)

  if (project.loading && !project.data) return <Spinner />
  if (project.error) {
    return project.error.status === 404 ? (
      <EmptyState>
        Project not found. <Link to="/projects">Back to projects</Link>
      </EmptyState>
    ) : (
      <ErrorMessage error={project.error} onRetry={project.refetch} />
    )
  }

  const versions = versionsState.data || []

  return (
    <>
      <PageTitle>{project.data.name}</PageTitle>

      {versionsState.loading && !versionsState.data ? (
        <Spinner />
      ) : versionsState.error ? (
        <ErrorMessage error={versionsState.error} onRetry={versionsState.refetch} />
      ) : (
        <VersionsSection projectId={id} versions={versions} />
      )}

      {isDesigner && <UploadSection projectId={id} onUploaded={versionsState.refetch} />}
      {isDesigner && (
        <RunComparisonSection
          projectId={id}
          versions={versions}
          onChanged={comparisonsState.refetch}
        />
      )}
      {canSeeComparisons && <ComparisonsSection state={comparisonsState} canRetry={isDesigner} />}
    </>
  )
}
