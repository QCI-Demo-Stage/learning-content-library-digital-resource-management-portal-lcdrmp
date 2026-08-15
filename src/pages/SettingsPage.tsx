import { useId } from 'react';
import { SettingsForm } from '@/components/settings/SettingsForm';

export function SettingsPage() {
  const headingId = useId();
  const formHeadingId = useId();

  return (
    <div className="container stack">
      <section className="page-intro" aria-labelledby={headingId}>
        <h1 id={headingId}>Settings</h1>
        <p>
          Manage profile details, notification channels, and accessibility preferences for the
          HEDCSP portal.
        </p>
      </section>

      <section className="panel settings-panel" aria-labelledby={formHeadingId}>
        <h2 id={formHeadingId} className="visually-hidden">
          Account and accessibility settings
        </h2>
        <SettingsForm />
      </section>
    </div>
  );
}
