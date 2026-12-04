import styled from 'styled-components'
import * as api from '../api/api'
import useFetch from '../hooks/useFetch'
import ChangeCard from '../components/ChangeCard'
import { PageTitle, Spinner, ErrorMessage, EmptyState } from '../components/ui'

const CardList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`

export default function FeedPage() {
  const { data, loading, error, refetch } = useFetch(api.getFeed)

  if (loading && !data) return <Spinner />

  const changes = data || []

  return (
    <>
      <PageTitle>Approved changes</PageTitle>
      <ErrorMessage error={error} onRetry={refetch} />
      {!error && changes.length === 0 && <EmptyState>No approved changes yet.</EmptyState>}
      <CardList>
        {changes.map((change) => (
          <ChangeCard key={change.id} change={change} />
        ))}
      </CardList>
    </>
  )
}
