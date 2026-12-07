import { useState } from 'react'
import { Link } from 'react-router-dom'
import styled from 'styled-components'
import * as api from '../api/api'
import { useAuth } from '../auth/AuthContext'
import useFetch from '../hooks/useFetch'
import { Button, Card, Field, PageTitle, Spinner, ErrorMessage, EmptyState } from '../components/ui'

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
`

const ProjectLink = styled(Link)`
  text-decoration: none;
  color: inherit;
  display: block;
  border-radius: ${(p) => p.theme.radius};
  > div { height: 100%; transition: border-color 0.15s, background-color 0.15s; }
  &:hover > div { border-color: ${(p) => p.theme.brand}; background: ${(p) => p.theme.brandSoft}; }
  h2 { margin: 0; font-size: 18px; }
  p { margin: 6px 0 0; font-size: 14px; color: ${(p) => p.theme.textMuted}; }
`

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
`

const Tile = styled.span`
  flex: none;
  width: 46px;
  height: 46px;
  border-radius: 12px;
  background: ${(p) => p.theme.brandSoft};
  color: ${(p) => p.theme.brand};
  display: inline-flex;
  align-items: center;
  justify-content: center;
`

function BuildingIcon() {
  return (
    <svg
      width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
    >
      <path d="M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16M14 9h5a1 1 0 0 1 1 1v11M3 21h18M8 8h2M8 12h2M8 16h2" />
    </svg>
  )
}

const AddCard = styled(Card)`
  margin-bottom: 20px;
  h2 { margin: 0 0 12px; font-size: 16px; }
`

const AddRow = styled.div`
  display: flex;
  gap: 12px;
  align-items: flex-end;
  flex-wrap: wrap;
  > div { flex: 1; min-width: 220px; margin-bottom: 0; }
`

// Shown to Designers only. The server checks the role again and decides the
// organisation itself, so this form cannot create a project anywhere else.
function AddProjectForm({ onCreated }) {
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await api.createProject(name.trim())
      setName('')
      onCreated()
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AddCard>
      <h2>Add a project</h2>
      <form onSubmit={handleSubmit}>
        <AddRow>
          <Field>
            <label htmlFor="project-name">Project name</label>
            <input
              id="project-name"
              type="text"
              maxLength={200}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
          <Button type="submit" disabled={busy || !name.trim()}>
            {busy ? 'Adding…' : 'Add project'}
          </Button>
        </AddRow>
        <ErrorMessage error={error} />
      </form>
    </AddCard>
  )
}

export default function ProjectsPage() {
  const { auth } = useAuth()
  const { data, loading, error, refetch } = useFetch(api.getProjects)

  if (loading) return <Spinner />

  const projects = data || []

  return (
    <>
      <PageTitle>Projects</PageTitle>
      {auth.role === 'designer' && <AddProjectForm onCreated={refetch} />}
      <ErrorMessage error={error} onRetry={refetch} />
      {!error && projects.length === 0 && <EmptyState>No projects in your organisation yet.</EmptyState>}
      <Grid>
        {projects.map((p) => (
          <ProjectLink key={p.id} to={`/projects/${p.id}`}>
            <Card>
              <Row>
                <Tile><BuildingIcon /></Tile>
                <div>
                  <h2>{p.name}</h2>
                  <p>
                    {p.latest_version == null
                      ? 'No versions yet'
                      : `${p.version_count} version${p.version_count === 1 ? '' : 's'}, latest v${p.latest_version}`}
                  </p>
                </div>
              </Row>
            </Card>
          </ProjectLink>
        ))}
      </Grid>
    </>
  )
}
