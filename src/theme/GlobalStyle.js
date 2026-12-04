import { createGlobalStyle } from 'styled-components'

const GlobalStyle = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: 'Figtree', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
    font-size: 15px;
    background: ${(p) => p.theme.bg};
    color: ${(p) => p.theme.text};
    line-height: 1.55;
    accent-color: ${(p) => p.theme.brand};
    -webkit-font-smoothing: antialiased;
  }
  h1, h2, h3 { line-height: 1.25; letter-spacing: -0.01em; }
  a { color: ${(p) => p.theme.brand}; text-underline-offset: 3px; }
  a:hover { color: ${(p) => p.theme.brandDark}; }
  button { font: inherit; cursor: pointer; }
  button:disabled { cursor: not-allowed; opacity: 0.5; }
  input, select, textarea { font: inherit; color: inherit; }
  ::selection { background: ${(p) => p.theme.brandLine}; }
  :focus-visible {
    outline: 2px solid ${(p) => p.theme.brand};
    outline-offset: 2px;
  }
`

export default GlobalStyle
