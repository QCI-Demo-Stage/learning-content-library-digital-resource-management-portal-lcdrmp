import { useId, useState, type FormEvent } from 'react';
import type { UserSettings } from '@/types/settings';

export interface SettingsFormProps {
  initialValues: UserSettings;
  onSave?: (values: UserSettings) => void;
}

export function SettingsForm({ initialValues, onSave }: SettingsFormProps) {
  const formId = useId();
  const [values, setValues] = useState<UserSettings>(initialValues);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof UserSettings, string>>>({});

  const updateField = <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof UserSettings, string>> = {};

    if (!values.displayName.trim()) {
      nextErrors.displayName = 'Display name is required.';
    }
    if (!values.email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!values.organization.trim()) {
      nextErrors.organization = 'Organization is required.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) {
      setStatusMessage('Please correct the highlighted fields.');
      return;
    }

    onSave?.(values);
    setStatusMessage('Settings saved successfully.');
  };

  const handleReset = () => {
    setValues(initialValues);
    setErrors({});
    setStatusMessage('Settings restored to the last saved values.');
  };

  return (
    <form
      className="settings-form stack"
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby={`${formId}-heading`}
    >
      <div className="page-intro">
        <h1 id={`${formId}-heading`}>Settings</h1>
        <p>Manage profile preferences, notifications, and accessibility options for your portal.</p>
      </div>

      <div className="sr-live" aria-live="polite" aria-atomic="true">
        {statusMessage}
      </div>

      <fieldset className="panel stack">
        <legend>Profile</legend>

        <div className="form-field">
          <label htmlFor={`${formId}-displayName`}>Display name</label>
          <input
            id={`${formId}-displayName`}
            name="displayName"
            type="text"
            autoComplete="name"
            value={values.displayName}
            onChange={(event) => updateField('displayName', event.target.value)}
            aria-invalid={Boolean(errors.displayName)}
            aria-describedby={errors.displayName ? `${formId}-displayName-error` : undefined}
            required
          />
          {errors.displayName ? (
            <p id={`${formId}-displayName-error`} className="field-error" role="alert">
              {errors.displayName}
            </p>
          ) : null}
        </div>

        <div className="form-field">
          <label htmlFor={`${formId}-email`}>Email</label>
          <input
            id={`${formId}-email`}
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(event) => updateField('email', event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${formId}-email-error` : undefined}
            required
          />
          {errors.email ? (
            <p id={`${formId}-email-error`} className="field-error" role="alert">
              {errors.email}
            </p>
          ) : null}
        </div>

        <div className="form-field">
          <label htmlFor={`${formId}-organization`}>Organization</label>
          <input
            id={`${formId}-organization`}
            name="organization"
            type="text"
            autoComplete="organization"
            value={values.organization}
            onChange={(event) => updateField('organization', event.target.value)}
            aria-invalid={Boolean(errors.organization)}
            aria-describedby={errors.organization ? `${formId}-organization-error` : undefined}
            required
          />
          {errors.organization ? (
            <p id={`${formId}-organization-error`} className="field-error" role="alert">
              {errors.organization}
            </p>
          ) : null}
        </div>

        <div className="form-grid">
          <div className="form-field">
            <label htmlFor={`${formId}-timezone`}>Timezone</label>
            <select
              id={`${formId}-timezone`}
              name="timezone"
              value={values.timezone}
              onChange={(event) => updateField('timezone', event.target.value)}
            >
              <option value="America/New_York">Eastern Time (US)</option>
              <option value="America/Chicago">Central Time (US)</option>
              <option value="America/Denver">Mountain Time (US)</option>
              <option value="America/Los_Angeles">Pacific Time (US)</option>
              <option value="UTC">UTC</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor={`${formId}-language`}>Language</label>
            <select
              id={`${formId}-language`}
              name="language"
              value={values.language}
              onChange={(event) => updateField('language', event.target.value)}
            >
              <option value="en-US">English (US)</option>
              <option value="en-GB">English (UK)</option>
              <option value="es-ES">Spanish</option>
              <option value="fr-FR">French</option>
            </select>
          </div>
        </div>
      </fieldset>

      <fieldset className="panel stack">
        <legend>Notifications</legend>

        <div className="form-field form-field--checkbox">
          <input
            id={`${formId}-notificationsEnabled`}
            name="notificationsEnabled"
            type="checkbox"
            checked={values.notificationsEnabled}
            onChange={(event) => updateField('notificationsEnabled', event.target.checked)}
          />
          <label htmlFor={`${formId}-notificationsEnabled`}>Enable notifications</label>
        </div>

        <fieldset className="nested-fieldset" disabled={!values.notificationsEnabled}>
          <legend>Notification channel</legend>
          <div className="radio-group">
            {(
              [
                ['email', 'Email only'],
                ['in-app', 'In-app'],
                ['both', 'Email and in-app'],
              ] as const
            ).map(([value, label]) => (
              <div className="form-field form-field--radio" key={value}>
                <input
                  id={`${formId}-channel-${value}`}
                  type="radio"
                  name="notificationChannel"
                  value={value}
                  checked={values.notificationChannel === value}
                  onChange={() => updateField('notificationChannel', value)}
                />
                <label htmlFor={`${formId}-channel-${value}`}>{label}</label>
              </div>
            ))}
          </div>
        </fieldset>
      </fieldset>

      <fieldset className="panel stack">
        <legend>Accessibility &amp; display</legend>

        <div className="form-field form-field--checkbox">
          <input
            id={`${formId}-highContrast`}
            name="highContrast"
            type="checkbox"
            checked={values.highContrast}
            onChange={(event) => updateField('highContrast', event.target.checked)}
          />
          <label htmlFor={`${formId}-highContrast`}>Prefer high-contrast UI</label>
        </div>

        <div className="form-field form-field--checkbox">
          <input
            id={`${formId}-reduceMotion`}
            name="reduceMotion"
            type="checkbox"
            checked={values.reduceMotion}
            onChange={(event) => updateField('reduceMotion', event.target.checked)}
          />
          <label htmlFor={`${formId}-reduceMotion`}>Reduce motion</label>
        </div>

        <div className="form-field">
          <label htmlFor={`${formId}-density`}>Content density</label>
          <select
            id={`${formId}-density`}
            name="density"
            value={values.density}
            onChange={(event) =>
              updateField('density', event.target.value as UserSettings['density'])
            }
          >
            <option value="comfortable">Comfortable</option>
            <option value="compact">Compact</option>
          </select>
        </div>
      </fieldset>

      <div className="cluster settings-form__actions">
        <button type="submit" className="button button--primary">
          Save settings
        </button>
        <button type="button" className="button button--secondary" onClick={handleReset}>
          Reset
        </button>
      </div>
    </form>
  );
}
