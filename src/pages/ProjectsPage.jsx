import { Link } from 'react-router-dom'
import styled from 'styled-components'
import * as api from '../api/api'
import useFetch from '../hooks/useFetch'
import { Card, PageTitle, Spinner, ErrorMessage, EmptyState } from '../components/ui'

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

export default function ProjectsPage() {
  const { data, loading, error, refetch } = useFetch(api.getProjects)

  if (loading) return <Spinner />

  const projects = data || []

  return (
    <>
      <PageTitle>Projects</PageTitle>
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
