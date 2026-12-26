import '@fontsource/ubuntu/300.css'
import '@fontsource/ubuntu/400.css'
import '@fontsource/ubuntu/500.css'
import '@fontsource/ubuntu/700.css'
import 'tailwindcss/tailwind.css'
import 'highlight.js/styles/github-dark.css'
import '../styles/index.css'
import ErrorBoundary from '../components/ErrorBoundary'
import { initAnalytics } from '../lib/analytics'

// Once per page load, whichever page is visited first
initAnalytics()

function MyApp({ Component, pageProps }) {
  return (
    <ErrorBoundary fallbackMessage="The application encountered an error. Please refresh the page.">
      <Component {...pageProps} />
    </ErrorBoundary>
  )
}

export default MyApp
