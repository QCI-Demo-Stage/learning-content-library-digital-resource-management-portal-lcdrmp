import { useId, useState } from 'react';
import './SettingsPage.css';

export interface SettingsFormState {
  displayName: string;
  email: string;
  organization: string;
  locale: string;
  emailAlerts: boolean;
  maintenanceAlerts: boolean;
  otaAlerts: boolean;
  highContrast: boolean;
  reduceMotion: boolean;
}

const DEFAULT_SETTINGS: SettingsFormState = {
  displayName: 'Clinical Admin',
  email: 'admin@hedcsp.example',
  organization: 'Regional Medical Center',
  locale: 'en-US',
  emailAlerts: true,
  maintenanceAlerts: true,
  otaAlerts: true,
  highContrast: false,
  reduceMotion: false,
};

export function SettingsPage(): React.JSX.Element {
  const formId = useId();
  const [settings, setSettings] = useState<SettingsFormState>(DEFAULT_SETTINGS);
  const [statusMessage, setStatusMessage] = useState('');

  const updateField = <K extends keyof SettingsFormState>(
    key: K,
    value: SettingsFormState[K],
  ): void => {
    setSettings((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setStatusMessage('Settings saved. Preferences will apply on next refresh.');
  };

  const handleReset = (): void => {
    setSettings(DEFAULT_SETTINGS);
    setStatusMessage('Settings restored to defaults.');
  };

  return (
    <div className="container settings-page">
      <header className="settings-page__header">
        <h1 id="settings-heading" className="settings-page__title">
          Settings
        </h1>
        <p className="settings-page__lead">
          Manage account preferences, notification channels, and accessibility
          options for the HEDCSP portal.
        </p>
      </header>

      <div
        className="settings-page__status"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {statusMessage}
      </div>

      <form
        className="settings-page__form"
        aria-labelledby="settings-heading"
        onSubmit={handleSubmit}
        noValidate
      >
        <fieldset className="settings-page__fieldset">
          <legend className="settings-page__legend">Profile</legend>

          <div className="settings-page__field">
            <label htmlFor={`${formId}-display-name`}>Display name</label>
            <input
              id={`${formId}-display-name`}
              name="displayName"
              type="text"
              autoComplete="name"
              required
              value={settings.displayName}
              onChange={(event) =>
                updateField('displayName', event.target.value)
              }
              aria-describedby={`${formId}-display-name-hint`}
            />
            <p
              id={`${formId}-display-name-hint`}
              className="settings-page__hint"
            >
              Shown in the portal header and activity logs.
            </p>
          </div>

          <div className="settings-page__field">
            <label htmlFor={`${formId}-email`}>Work email</label>
            <input
              id={`${formId}-email`}
              name="email"
              type="email"
              autoComplete="email"
              required
              value={settings.email}
              onChange={(event) => updateField('email', event.target.value)}
            />
          </div>

          <div className="settings-page__field">
            <label htmlFor={`${formId}-organization`}>Organization</label>
            <input
              id={`${formId}-organization`}
              name="organization"
              type="text"
              autoComplete="organization"
              value={settings.organization}
              onChange={(event) =>
                updateField('organization', event.target.value)
              }
            />
          </div>

          <div className="settings-page__field">
            <label htmlFor={`${formId}-locale`}>Language &amp; locale</label>
            <select
              id={`${formId}-locale`}
              name="locale"
              value={settings.locale}
              onChange={(event) => updateField('locale', event.target.value)}
            >
              <option value="en-US">English (United States)</option>
              <option value="en-GB">English (United Kingdom)</option>
              <option value="es-ES">Spanish (Spain)</option>
              <option value="fr-FR">French (France)</option>
            </select>
          </div>
        </fieldset>

        <fieldset className="settings-page__fieldset">
          <legend className="settings-page__legend">Notifications</legend>
          <p
            className="settings-page__fieldset-intro"
            id={`${formId}-notify-desc`}
          >
            Choose which operational alerts you receive by email.
          </p>

          <div
            className="settings-page__checks"
            role="group"
            aria-describedby={`${formId}-notify-desc`}
          >
            <label className="settings-page__check">
              <input
                type="checkbox"
                name="emailAlerts"
                checked={settings.emailAlerts}
                onChange={(event) =>
                  updateField('emailAlerts', event.target.checked)
                }
              />
              <span>General email alerts</span>
            </label>
            <label className="settings-page__check">
              <input
                type="checkbox"
                name="maintenanceAlerts"
                checked={settings.maintenanceAlerts}
                onChange={(event) =>
                  updateField('maintenanceAlerts', event.target.checked)
                }
              />
              <span>Device maintenance windows</span>
            </label>
            <label className="settings-page__check">
              <input
                type="checkbox"
                name="otaAlerts"
                checked={settings.otaAlerts}
                onChange={(event) =>
                  updateField('otaAlerts', event.target.checked)
                }
              />
              <span>Firmware OTA update readiness</span>
            </label>
          </div>
        </fieldset>

        <fieldset className="settings-page__fieldset">
          <legend className="settings-page__legend">Accessibility</legend>
          <p
            className="settings-page__fieldset-intro"
            id={`${formId}-a11y-desc`}
          >
            These preferences improve readability and motion comfort.
          </p>

          <div
            className="settings-page__checks"
            role="group"
            aria-describedby={`${formId}-a11y-desc`}
          >
            <label className="settings-page__check">
              <input
                type="checkbox"
                name="highContrast"
                checked={settings.highContrast}
                onChange={(event) =>
                  updateField('highContrast', event.target.checked)
                }
              />
              <span>Prefer higher contrast accents</span>
            </label>
            <label className="settings-page__check">
              <input
                type="checkbox"
                name="reduceMotion"
                checked={settings.reduceMotion}
                onChange={(event) =>
                  updateField('reduceMotion', event.target.checked)
                }
              />
              <span>Reduce non-essential motion</span>
            </label>
          </div>
        </fieldset>

        <div className="settings-page__actions cluster">
          <button
            type="submit"
            className="settings-page__button settings-page__button--primary"
          >
            Save settings
          </button>
          <button
            type="button"
            className="settings-page__button"
            onClick={handleReset}
          >
            Restore defaults
          </button>
        </div>
      </form>
    </div>
  );
}
