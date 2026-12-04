/* eslint-disable react-refresh/only-export-components -- styled-component exports are components */
import styled, { keyframes } from 'styled-components'

export const Card = styled.div`
  background: ${(p) => p.theme.surface};
  border: 1px solid ${(p) => p.theme.border};
  border-radius: ${(p) => p.theme.radius};
  box-shadow: ${(p) => p.theme.shadow};
  padding: 22px;
`

// Variants: default (brand), "ghost" (quiet outline) and "danger" (soft red).
export const Button = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 14px;
  line-height: 1.2;
  border-radius: ${(p) => p.theme.radiusSmall};
  padding: 9px 16px;
  transition: background-color 0.15s, border-color 0.15s, color 0.15s;

  background: ${(p) =>
    p.$variant === 'danger' ? p.theme.dangerSoft
    : p.$variant === 'ghost' ? p.theme.surface
    : p.theme.brand};
  color: ${(p) =>
    p.$variant === 'danger' ? p.theme.danger
    : p.$variant === 'ghost' ? p.theme.brand
    : '#ffffff'};
  border: 1px solid ${(p) =>
    p.$variant === 'danger' ? p.theme.danger
    : p.$variant === 'ghost' ? p.theme.brandLine
    : p.theme.brand};

  &:hover:not(:disabled) {
    background: ${(p) =>
      p.$variant === 'danger' ? p.theme.danger
      : p.$variant === 'ghost' ? p.theme.brandSoft
      : p.theme.brandDark};
    color: ${(p) => (p.$variant === 'ghost' ? p.theme.brandDark : '#ffffff')};
    border-color: ${(p) =>
      p.$variant === 'danger' ? p.theme.danger
      : p.$variant === 'ghost' ? p.theme.brand
      : p.theme.brandDark};
  }
`

// Tinted background with dark text, so a badge informs without shouting.
export const Badge = styled.span`
  display: inline-block;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.5;
  padding: 2px 10px;
  border-radius: 999px;
  white-space: nowrap;
  color: ${(p) =>
    p.$tone === 'success' ? p.theme.success
    : p.$tone === 'danger' ? p.theme.danger
    : p.$tone === 'warning' ? p.theme.warning
    : p.theme.text};
  background: ${(p) =>
    p.$tone === 'success' ? p.theme.successSoft
    : p.$tone === 'danger' ? p.theme.dangerSoft
    : p.$tone === 'warning' ? p.theme.warningSoft
    : p.theme.neutralSoft};
`

export const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 14px;
  label { font-size: 14px; font-weight: 600; }
  input, select, textarea {
    border: 1px solid ${(p) => p.theme.border};
    border-radius: ${(p) => p.theme.radiusSmall};
    padding: 9px 12px;
    background: ${(p) => p.theme.surface};
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  input:hover, select:hover, textarea:hover { border-color: ${(p) => p.theme.brandLine}; }
  input:focus, select:focus, textarea:focus {
    outline: none;
    border-color: ${(p) => p.theme.brand};
    box-shadow: 0 0 0 3px ${(p) => p.theme.brandSoft};
  }
  input[type='file'] { padding: 6px; background: ${(p) => p.theme.surfaceAlt}; }
  input[type='file']::file-selector-button {
    font: inherit;
    font-weight: 600;
    font-size: 13px;
    margin-right: 12px;
    padding: 6px 12px;
    border-radius: 8px;
    border: 1px solid ${(p) => p.theme.brandLine};
    background: ${(p) => p.theme.surface};
    color: ${(p) => p.theme.brand};
    cursor: pointer;
  }
`

export const PageTitle = styled.h1`
  font-size: 28px;
  font-weight: 700;
  margin: 0 0 20px;
`

const spin = keyframes`to { transform: rotate(360deg); }`

const SpinnerRing = styled.div`
  width: 28px;
  height: 28px;
  margin: 40px auto;
  border: 3px solid ${(p) => p.theme.border};
  border-top-color: ${(p) => p.theme.brand};
  border-radius: 50%;
  animation: ${spin} 0.8s linear infinite;
  @media (prefers-reduced-motion: reduce) { animation-duration: 2.4s; }
`

export function Spinner() {
  return <SpinnerRing role="status" aria-label="Loading" />
}

const ErrorBox = styled.div`
  background: ${(p) => p.theme.dangerSoft};
  border: 1px solid ${(p) => p.theme.danger};
  color: ${(p) => p.theme.danger};
  border-radius: ${(p) => p.theme.radiusSmall};
  padding: 12px 16px;
  margin: 12px 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  font-size: 14px;
`

export function ErrorMessage({ error, onRetry }) {
  if (!error) return null
  return (
    <ErrorBox role="alert">
      <span>{error.message || String(error)}</span>
      {onRetry && (
        <Button $variant="ghost" onClick={onRetry}>Retry</Button>
      )}
    </ErrorBox>
  )
}

const EmptyBox = styled.div`
  text-align: center;
  color: ${(p) => p.theme.textMuted};
  border: 1px dashed ${(p) => p.theme.border};
  border-radius: ${(p) => p.theme.radius};
  padding: 36px 16px;
`

export function EmptyState({ children }) {
  return <EmptyBox>{children}</EmptyBox>
}
