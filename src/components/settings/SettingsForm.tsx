import type { FormEvent, ReactNode } from 'react';
import { useId, useState } from 'react';

export interface SettingsValues {
  displayName: string;
  email: string;
  organization: string;
  notificationEmail: boolean;
  notificationInApp: boolean;
  highContrast: boolean;
  reduceMotion: boolean;
  defaultLanding: 'dashboard' | 'devices' | 'settings';
}

const defaultValues: SettingsValues = {
  displayName: 'Clinical Engineer',
  email: 'engineer@hospital.example',
  organization: 'Regional Medical Center',
  notificationEmail: true,
  notificationInApp: true,
  highContrast: false,
  reduceMotion: false,
  defaultLanding: 'dashboard',
};

interface SettingsFormProps {
  initialValues?: SettingsValues;
  onSave?: (values: SettingsValues) => void;
}

export function SettingsForm({ initialValues = defaultValues, onSave }: SettingsFormProps) {
  const formId = useId();
  const [values, setValues] = useState<SettingsValues>(initialValues);
  const [statusMessage, setStatusMessage] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof SettingsValues, string>>>({});

  const nameId = `${formId}-name`;
  const emailId = `${formId}-email`;
  const orgId = `${formId}-org`;
  const landingId = `${formId}-landing`;
  const statusId = `${formId}-status`;

  const validate = (next: SettingsValues) => {
    const nextErrors: Partial<Record<keyof SettingsValues, string>> = {};
    if (!next.displayName.trim()) {
      nextErrors.displayName = 'Display name is required.';
    }
    if (!next.email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!next.organization.trim()) {
      nextErrors.organization = 'Organization is required.';
    }
    return nextErrors;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatusMessage('Unable to save settings. Review the highlighted fields.');
      return;
    }
    onSave?.(values);
    setStatusMessage('Settings saved successfully.');
  };

  return (
    <form
      className="settings-form stack"
      onSubmit={handleSubmit}
      noValidate
      aria-describedby={statusId}
    >
      <div className="settings-section" role="group" aria-labelledby={`${formId}-profile-heading`}>
        <h2 id={`${formId}-profile-heading`}>Profile</h2>
        <p className="settings-section__help">
          Update how your account appears across the HEDCSP portal.
        </p>

        <Field id={nameId} label="Display name" error={errors.displayName} required>
          <input
            id={nameId}
            name="displayName"
            type="text"
            autoComplete="name"
            value={values.displayName}
            aria-invalid={Boolean(errors.displayName)}
            aria-describedby={errors.displayName ? `${nameId}-error` : undefined}
            onChange={(event) =>
              setValues((current) => ({ ...current, displayName: event.target.value }))
            }
          />
        </Field>

        <Field id={emailId} label="Email" error={errors.email} required>
          <input
            id={emailId}
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${emailId}-error` : undefined}
            onChange={(event) =>
              setValues((current) => ({ ...current, email: event.target.value }))
            }
          />
        </Field>

        <Field id={orgId} label="Organization" error={errors.organization} required>
          <input
            id={orgId}
            name="organization"
            type="text"
            autoComplete="organization"
            value={values.organization}
            aria-invalid={Boolean(errors.organization)}
            aria-describedby={errors.organization ? `${orgId}-error` : undefined}
            onChange={(event) =>
              setValues((current) => ({ ...current, organization: event.target.value }))
            }
          />
        </Field>
      </div>

      <fieldset className="settings-section">
        <legend>Notifications</legend>
        <p className="settings-section__help">Choose how you receive device and OTA alerts.</p>
        <label className="checkbox-field">
          <input
            type="checkbox"
            name="notificationEmail"
            checked={values.notificationEmail}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                notificationEmail: event.target.checked,
              }))
            }
          />
          <span>Email notifications</span>
        </label>
        <label className="checkbox-field">
          <input
            type="checkbox"
            name="notificationInApp"
            checked={values.notificationInApp}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                notificationInApp: event.target.checked,
              }))
            }
          />
          <span>In-app notifications</span>
        </label>
      </fieldset>

      <fieldset className="settings-section">
        <legend>Accessibility preferences</legend>
        <p className="settings-section__help">
          These preferences improve readability and motion comfort.
        </p>
        <label className="checkbox-field">
          <input
            type="checkbox"
            name="highContrast"
            checked={values.highContrast}
            onChange={(event) =>
              setValues((current) => ({ ...current, highContrast: event.target.checked }))
            }
          />
          <span>Prefer high-contrast surfaces</span>
        </label>
        <label className="checkbox-field">
          <input
            type="checkbox"
            name="reduceMotion"
            checked={values.reduceMotion}
            onChange={(event) =>
              setValues((current) => ({ ...current, reduceMotion: event.target.checked }))
            }
          />
          <span>Reduce motion</span>
        </label>
      </fieldset>

      <div className="settings-section" role="group" aria-labelledby={`${formId}-landing-heading`}>
        <h2 id={`${formId}-landing-heading`}>Default landing page</h2>
        <label className="field-label" htmlFor={landingId}>
          Start page after sign-in
        </label>
        <select
          id={landingId}
          name="defaultLanding"
          value={values.defaultLanding}
          onChange={(event) =>
            setValues((current) => ({
              ...current,
              defaultLanding: event.target.value as SettingsValues['defaultLanding'],
            }))
          }
        >
          <option value="dashboard">Dashboard</option>
          <option value="devices">Devices</option>
          <option value="settings">Settings</option>
        </select>
      </div>

      <div className="settings-actions cluster">
        <button type="submit" className="button button--primary">
          Save settings
        </button>
        <button
          type="button"
          className="button button--secondary"
          onClick={() => {
            setValues(initialValues);
            setErrors({});
            setStatusMessage('Settings reset to last saved values.');
          }}
        >
          Reset
        </button>
      </div>

      <p id={statusId} className="form-status" role="status" aria-live="polite">
        {statusMessage}
      </p>
    </form>
  );
}

interface FieldProps {
  id: string;
  label: string;
  children: ReactNode;
  error?: string | undefined;
  required?: boolean;
}

function Field({ id, label, children, error, required }: FieldProps) {
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
        {required ? (
          <span className="required-indicator" aria-hidden="true">
            {' '}
            *
          </span>
        ) : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="field-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
