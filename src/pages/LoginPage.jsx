import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styled from 'styled-components'
import { useAuth } from '../auth/AuthContext'
import { Button, Field, ErrorMessage } from '../components/ui'

const NARROW = '860px'

const Page = styled.div`
  min-height: 100vh;
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
  @media (max-width: ${NARROW}) { grid-template-columns: minmax(0, 1fr); }
`

const Story = styled.section`
  background: ${(p) => p.theme.sidebar};
  color: ${(p) => p.theme.sidebarText};
  padding: 56px 48px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  @media (max-width: ${NARROW}) { padding: 32px 24px; }
  h1 {
    font-size: clamp(30px, 4vw, 42px);
    line-height: 1.1;
    margin: 20px 0 12px;
    letter-spacing: -0.02em;
  }
  p { margin: 0; max-width: 34ch; color: ${(p) => p.theme.sidebarMuted}; font-size: 16px; }
`

const Mark = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: ${(p) => p.theme.accent};
  position: relative;
  /* Two stacked sheets: an earlier version and the one that replaces it. */
  &::before, &::after {
    content: '';
    position: absolute;
    width: 19px;
    height: 24px;
    border-radius: 3px;
  }
  &::before { left: 11px; top: 9px; background: rgba(31, 61, 47, 0.4); }
  &::after { left: 18px; top: 14px; background: ${(p) => p.theme.sidebar}; }
`

// A real sequence: this is the order a change moves through the product.
const Steps = styled.ol`
  list-style: none;
  margin: 36px 0 0;
  padding: 0;
  display: grid;
  gap: 14px;
  counter-reset: step;
  @media (max-width: ${NARROW}) { display: none; }
  li {
    counter-increment: step;
    display: flex;
    align-items: baseline;
    gap: 12px;
    font-size: 15px;
  }
  li::before {
    content: counter(step);
    flex: none;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    font-weight: 700;
    color: ${(p) => p.theme.sidebar};
    background: ${(p) => p.theme.accent};
  }
`

const FormSide = styled.section`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
`

const Form = styled.form`
  width: 100%;
  max-width: 360px;
  h2 { font-size: 26px; margin: 0 0 6px; }
  > p { margin: 0 0 24px; color: ${(p) => p.theme.textMuted}; }
  button { width: 100%; padding: 12px 16px; font-size: 15px; margin-top: 6px; }
`

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await login(identifier.trim(), password)
      navigate('/projects')
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Page>
      <Story>
        <Mark aria-hidden="true" />
        <h1>Project Change Desk</h1>
        <p>Every change to a project brief, checked by a reviewer before Marketing and Sales act on it.</p>
        <Steps>
          <li>Design uploads the revised brief.</li>
          <li>AI lists what changed, with evidence from both versions.</li>
          <li>A reviewer approves, and the right teams are alerted.</li>
        </Steps>
      </Story>

      <FormSide>
        <Form onSubmit={handleSubmit}>
          <h2>Log in</h2>
          <p>Use the account for your organisation.</p>
          <Field>
            <label htmlFor="identifier">Username or email</label>
            <input
              id="identifier"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              autoFocus
            />
          </Field>
          <Field>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </Field>
          <ErrorMessage error={error} />
          <Button type="submit" disabled={busy}>
            {busy ? 'Logging in…' : 'Log in'}
          </Button>
        </Form>
      </FormSide>
    </Page>
  )
}
