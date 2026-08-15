import { formatPhoneDisplay, supportMailto } from '../formatContact';

describe('formatContact utilities', () => {
  it('formats 10- and 11-digit phone numbers for display', () => {
    expect(formatPhoneDisplay('8005550199')).toBe('(800) 555-0199');
    expect(formatPhoneDisplay('18005550199')).toBe('+1 (800) 555-0199');
  });

  it('builds mailto links with optional subjects', () => {
    expect(supportMailto('support@hedcsp.example')).toBe(
      'mailto:support@hedcsp.example',
    );
    expect(supportMailto('support@hedcsp.example', 'Device help')).toBe(
      'mailto:support@hedcsp.example?subject=Device%20help',
    );
  });
});
