import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import '@fontsource-variable/sofia-sans/index.css'
import '@fontsource-variable/sofia-sans-extra-condensed/index.css'
import './tokens.css'
import './styles.css'
import './site.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
