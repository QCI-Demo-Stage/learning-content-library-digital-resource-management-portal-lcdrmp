export type NotificationChannel = 'email' | 'in-app' | 'both';
export type DensityPreference = 'comfortable' | 'compact';

export interface UserSettings {
  displayName: string;
  email: string;
  organization: string;
  timezone: string;
  language: string;
  notificationsEnabled: boolean;
  notificationChannel: NotificationChannel;
  highContrast: boolean;
  reduceMotion: boolean;
  density: DensityPreference;
}
