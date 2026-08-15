import { useId, useState, type FormEvent } from 'react';
import { useTheme } from '@/theme';
import './SettingsPage.css';

interface SettingsFormState {
  displayName: string;
  email: string;
  facility: string;
  notifyOta: boolean;
  notifyOffline: boolean;
  density: 'comfortable' | 'compact';
  language: 'en' | 'es' | 'fr';
}

const INITIAL_STATE: SettingsFormState = {
  displayName: 'Clinical Engineering Admin',
  email: 'biomed.admin@example.hospital',
  facility: 'North Campus',
  notifyOta: true,
  notifyOffline: true,
  density: 'comfortable',
  language: 'en',
};

export function SettingsPage() {
  const { mode, setMode } = useTheme();
  const formId = useId();
  const [form, setForm] = useState<SettingsFormState>(INITIAL_STATE);
  const [statusMessage, setStatusMessage] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatusMessage('Settings saved. Preferences apply on the next page load.');
  };

  return (
    <div className="container stack settings-page">
      <section className="page-intro" aria-labelledby="settings-heading">
        <h1 id="settings-heading">Portal settings</h1>
        <p>
          Manage account preferences, accessibility-friendly display options, and notification
          defaults. All controls are labeled and fully keyboard navigable.
        </p>
      </section>

      <form
        className="settings-form"
        onSubmit={handleSubmit}
        noValidate
        aria-describedby={`${formId}-status`}
      >
        <fieldset className="settings-fieldset">
          <legend>Profile</legend>

          <div className="form-field">
            <label htmlFor={`${formId}-name`}>Display name</label>
            <input
              id={`${formId}-name`}
              name="displayName"
              type="text"
              autoComplete="name"
              required
              value={form.displayName}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, displayName: event.target.value }))
              }
              aria-required="true"
            />
          </div>

          <div className="form-field">
            <label htmlFor={`${formId}-email`}>Work email</label>
            <input
              id={`${formId}-email`}
              name="email"
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
              aria-describedby={`${formId}-email-hint`}
              aria-required="true"
            />
            <p id={`${formId}-email-hint`} className="field-hint">
              Used for OTA approval notices and offline device alerts.
            </p>
          </div>

          <div className="form-field">
            <label htmlFor={`${formId}-facility`}>Primary facility</label>
            <select
              id={`${formId}-facility`}
              name="facility"
              value={form.facility}
              onChange={(event) => setForm((prev) => ({ ...prev, facility: event.target.value }))}
            >
              <option>North Campus</option>
              <option>South Campus</option>
              <option>Ambulatory Center</option>
            </select>
          </div>
        </fieldset>

        <fieldset className="settings-fieldset">
          <legend>Appearance &amp; accessibility</legend>

          <div className="form-field">
            <span className="field-label" id={`${formId}-theme-label`}>
              Color theme
            </span>
            <div
              className="segmented-control"
              role="group"
              aria-labelledby={`${formId}-theme-label`}
            >
              <button
                type="button"
                className="segmented-control__option"
                aria-pressed={mode === 'light'}
                onClick={() => setMode('light')}
              >
                Light
              </button>
              <button
                type="button"
                className="segmented-control__option"
                aria-pressed={mode === 'dark'}
                onClick={() => setMode('dark')}
              >
                Dark
              </button>
            </div>
            <p className="field-hint" id={`${formId}-theme-hint`}>
              Themes maintain WCAG 2.1 AA contrast for text and interactive controls.
            </p>
          </div>

          <div className="form-field">
            <label htmlFor={`${formId}-density`}>Interface density</label>
            <select
              id={`${formId}-density`}
              name="density"
              value={form.density}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  density: event.target.value as SettingsFormState['density'],
                }))
              }
              aria-describedby={`${formId}-density-hint`}
            >
              <option value="comfortable">Comfortable</option>
              <option value="compact">Compact</option>
            </select>
            <p id={`${formId}-density-hint`} className="field-hint">
              Comfortable keeps larger tap targets; compact reduces vertical spacing on dense lists.
            </p>
          </div>

          <div className="form-field">
            <label htmlFor={`${formId}-language`}>Language</label>
            <select
              id={`${formId}-language`}
              name="language"
              value={form.language}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  language: event.target.value as SettingsFormState['language'],
                }))
              }
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
            </select>
          </div>
        </fieldset>

        <fieldset className="settings-fieldset">
          <legend>Notifications</legend>

          <div className="checkbox-field">
            <input
              id={`${formId}-notify-ota`}
              name="notifyOta"
              type="checkbox"
              checked={form.notifyOta}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, notifyOta: event.target.checked }))
              }
            />
            <label htmlFor={`${formId}-notify-ota`}>Email me when firmware updates are ready</label>
          </div>

          <div className="checkbox-field">
            <input
              id={`${formId}-notify-offline`}
              name="notifyOffline"
              type="checkbox"
              checked={form.notifyOffline}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, notifyOffline: event.target.checked }))
              }
            />
            <label htmlFor={`${formId}-notify-offline`}>
              Email me when assigned devices go offline
            </label>
          </div>
        </fieldset>

        <div className="settings-actions">
          <button type="submit" className="button button--primary">
            Save settings
          </button>
          <button
            type="button"
            className="button button--secondary"
            onClick={() => {
              setForm(INITIAL_STATE);
              setMode('light');
              setStatusMessage('Settings reset to defaults.');
            }}
          >
            Reset defaults
          </button>
        </div>

        <p id={`${formId}-status`} className="settings-status" role="status" aria-live="polite">
          {statusMessage}
        </p>
      </form>
    </div>
  );
}
