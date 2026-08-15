import { useState } from 'react';
import { SettingsForm } from '@/components/settings/SettingsForm';
import { defaultSettings } from '@/data/devices';
import type { UserSettings } from '@/types/settings';

export function SettingsPage() {
  const [settings, setSettings] = useState<UserSettings>(defaultSettings);

  return (
    <div className="container">
      <SettingsForm initialValues={settings} onSave={setSettings} />
    </div>
  );
}
