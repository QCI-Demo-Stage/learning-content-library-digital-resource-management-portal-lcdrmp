import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import { Layout } from './components/layout';
import { HomePage, PlaceholderPage } from './pages';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route
            path="equipment"
            element={
              <PlaceholderPage
                title="Equipment"
                description="Browse and configure healthcare equipment profiles. This section will be expanded in upcoming stories."
              />
            }
          />
          <Route
            path="ota"
            element={
              <PlaceholderPage
                title="OTA Updates"
                description="Manage firmware over-the-air updates for connected devices. Integration points will be added in later epics."
              />
            }
          />
          <Route
            path="docs"
            element={
              <PlaceholderPage
                title="Documentation"
                description="Access the product help system and technical documentation library."
              />
            }
          />
          <Route
            path="support"
            element={
              <PlaceholderPage
                title="Support"
                description="Open a service request or review contact options for clinical and technical support."
              />
            }
          />
          <Route
            path="privacy"
            element={
              <PlaceholderPage
                title="Privacy Policy"
                description="Placeholder for the HEDCSP privacy policy content."
              />
            }
          />
          <Route
            path="terms"
            element={
              <PlaceholderPage
                title="Terms of Use"
                description="Placeholder for the HEDCSP terms of use content."
              />
            }
          />
          <Route
            path="accessibility"
            element={
              <PlaceholderPage
                title="Accessibility Statement"
                description="HEDCSP aims to meet WCAG 2.2 Level AA. Automated axe checks and keyboard testing are part of the CI and development workflow."
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
