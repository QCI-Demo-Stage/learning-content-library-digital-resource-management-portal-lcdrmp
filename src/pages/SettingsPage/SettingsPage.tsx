import { useId, useState, type FormEvent } from 'react';
import './SettingsPage.css';

export interface SettingsFormValues {
  displayName: string;
  email: string;
  facility: string;
  timezone: string;
  notifyOta: boolean;
  notifyOffline: boolean;
  highContrast: boolean;
  reduceMotion: boolean;
  language: string;
}

export interface SettingsPageProps {
  initialValues?: Partial<SettingsFormValues>;
  onSave?: (values: SettingsFormValues) => void;
}

const DEFAULT_VALUES: SettingsFormValues = {
  displayName: 'Clinical Admin',
  email: 'admin@facility.example',
  facility: 'Metro General Hospital',
  timezone: 'America/New_York',
  notifyOta: true,
  notifyOffline: true,
  highContrast: false,
  reduceMotion: false,
  language: 'en',
};

export function SettingsPage({ initialValues, onSave }: SettingsPageProps) {
  const formId = useId();
  const statusId = `${formId}-status`;
  const [values, setValues] = useState<SettingsFormValues>({
    ...DEFAULT_VALUES,
    ...initialValues,
  });
  const [statusMessage, setStatusMessage] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof SettingsFormValues, string>>>({});

  const updateField = <K extends keyof SettingsFormValues>(
    key: K,
    value: SettingsFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const validate = (
    next: SettingsFormValues,
  ): Partial<Record<keyof SettingsFormValues, string>> => {
    const nextErrors: Partial<Record<keyof SettingsFormValues, string>> = {};
    if (!next.displayName.trim()) {
      nextErrors.displayName = 'Display name is required.';
    }
    if (!next.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!next.facility.trim()) {
      nextErrors.facility = 'Facility name is required.';
    }
    return nextErrors;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatusMessage('Settings could not be saved. Please correct the highlighted fields.');
      return;
    }
    onSave?.(values);
    setStatusMessage('Settings saved successfully.');
  };

  const handleReset = () => {
    setValues({ ...DEFAULT_VALUES, ...initialValues });
    setErrors({});
    setStatusMessage('Form reset to last saved values.');
  };

  return (
    <section className="settings-page" aria-labelledby={`${formId}-heading`}>
      <header className="settings-page__header">
        <h1 id={`${formId}-heading`}>Settings</h1>
        <p className="settings-page__lede">
          Manage profile, notification preferences, and accessibility options for the HEDCSP portal.
        </p>
      </header>

      <div
        id={statusId}
        className="settings-page__status"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {statusMessage}
      </div>

      <form
        className="settings-page__form"
        onSubmit={handleSubmit}
        noValidate
        aria-describedby={statusId}
      >
        <fieldset className="settings-fieldset">
          <legend>Profile</legend>
          <div className="settings-grid">
            <div className="form-field">
              <label htmlFor={`${formId}-displayName`}>Display name</label>
              <input
                id={`${formId}-displayName`}
                name="displayName"
                type="text"
                autoComplete="name"
                value={values.displayName}
                aria-required="true"
                aria-invalid={Boolean(errors.displayName)}
                aria-describedby={errors.displayName ? `${formId}-displayName-error` : undefined}
                onChange={(event) => updateField('displayName', event.target.value)}
              />
              {errors.displayName ? (
                <p id={`${formId}-displayName-error`} className="form-field__error" role="alert">
                  {errors.displayName}
                </p>
              ) : null}
            </div>

            <div className="form-field">
              <label htmlFor={`${formId}-email`}>Work email</label>
              <input
                id={`${formId}-email`}
                name="email"
                type="email"
                autoComplete="email"
                value={values.email}
                aria-required="true"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? `${formId}-email-error` : undefined}
                onChange={(event) => updateField('email', event.target.value)}
              />
              {errors.email ? (
                <p id={`${formId}-email-error`} className="form-field__error" role="alert">
                  {errors.email}
                </p>
              ) : null}
            </div>

            <div className="form-field">
              <label htmlFor={`${formId}-facility`}>Facility</label>
              <input
                id={`${formId}-facility`}
                name="facility"
                type="text"
                value={values.facility}
                aria-required="true"
                aria-invalid={Boolean(errors.facility)}
                aria-describedby={errors.facility ? `${formId}-facility-error` : undefined}
                onChange={(event) => updateField('facility', event.target.value)}
              />
              {errors.facility ? (
                <p id={`${formId}-facility-error`} className="form-field__error" role="alert">
                  {errors.facility}
                </p>
              ) : null}
            </div>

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
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
              </select>
            </div>
          </div>
        </fieldset>

        <fieldset className="settings-fieldset">
          <legend>Notifications</legend>
          <div className="settings-stack" role="group" aria-label="Notification preferences">
            <label className="checkbox-field" htmlFor={`${formId}-notifyOta`}>
              <input
                id={`${formId}-notifyOta`}
                name="notifyOta"
                type="checkbox"
                checked={values.notifyOta}
                onChange={(event) => updateField('notifyOta', event.target.checked)}
              />
              <span>Email me when OTA firmware updates are available</span>
            </label>
            <label className="checkbox-field" htmlFor={`${formId}-notifyOffline`}>
              <input
                id={`${formId}-notifyOffline`}
                name="notifyOffline"
                type="checkbox"
                checked={values.notifyOffline}
                onChange={(event) => updateField('notifyOffline', event.target.checked)}
              />
              <span>Alert me when devices go offline</span>
            </label>
          </div>
        </fieldset>

        <fieldset className="settings-fieldset">
          <legend>Accessibility</legend>
          <div className="settings-stack" role="group" aria-label="Accessibility preferences">
            <label className="checkbox-field" htmlFor={`${formId}-highContrast`}>
              <input
                id={`${formId}-highContrast`}
                name="highContrast"
                type="checkbox"
                checked={values.highContrast}
                onChange={(event) => updateField('highContrast', event.target.checked)}
              />
              <span>Prefer higher contrast UI accents</span>
            </label>
            <label className="checkbox-field" htmlFor={`${formId}-reduceMotion`}>
              <input
                id={`${formId}-reduceMotion`}
                name="reduceMotion"
                type="checkbox"
                checked={values.reduceMotion}
                onChange={(event) => updateField('reduceMotion', event.target.checked)}
              />
              <span>Reduce motion and animations</span>
            </label>
          </div>
        </fieldset>

        <div className="settings-page__actions">
          <button type="submit" className="button button--primary">
            Save settings
          </button>
          <button type="button" className="button button--secondary" onClick={handleReset}>
            Reset
          </button>
        </div>
      </form>
    </section>
  );
}
