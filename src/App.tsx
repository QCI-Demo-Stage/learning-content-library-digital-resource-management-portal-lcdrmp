import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout'
import { HomePage } from './pages/HomePage'
import { PlaceholderPage } from './pages/PlaceholderPage'
import './styles/layout.css'

function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/equipment"
            element={
              <PlaceholderPage
                title="Equipment"
                description="Browse and manage healthcare device configurations. Feature modules will plug into this layout."
              />
            }
          />
          <Route
            path="/ota"
            element={
              <PlaceholderPage
                title="OTA Updates"
                description="Firmware over-the-air update workflows will be integrated here."
              />
            }
          />
          <Route
            path="/docs"
            element={
              <PlaceholderPage
                title="Documentation"
                description="In-portal help and equipment documentation will be available from this section."
              />
            }
          />
          <Route
            path="/support"
            element={
              <PlaceholderPage
                title="Support"
                description="Contact clinical support and open service requests from this area."
              />
            }
          />
          <Route
            path="/privacy"
            element={
              <PlaceholderPage
                title="Privacy Policy"
                description="Privacy policy content will be published here."
              />
            }
          />
          <Route
            path="/terms"
            element={
              <PlaceholderPage
                title="Terms of Use"
                description="Terms of use content will be published here."
              />
            }
          />
          <Route
            path="/accessibility"
            element={
              <PlaceholderPage
                title="Accessibility Statement"
                description="HEDCSP aims to meet WCAG 2.2 Level AA. See docs/ACCESSIBILITY.md for audit procedures and results."
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  )
}

export default App
