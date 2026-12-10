// Facts shared by the legal documents (pages/Legal.tsx) and the legal overview (pages/LegalHub.tsx).
// Written to match what the app actually does; update them together with the documents.
export const UPDATED = 'October 24, 2026';

export const RETENTION: Array<[string, string]> = [
  ['Account, profile and settings', 'Until you delete your account'],
  ['Food items, change history and saved recipes', 'Until you delete them or your account'],
  ['Scan photos', '30 days after upload, then deleted automatically (or right away when you delete your account)'],
  ['Household memberships', 'Until you leave the household, it is deleted, or you delete your account'],
  ['Household invites', 'Until they are accepted, declined or cancelled, and at most 30 days'],
  ['Unsaved recipe ideas', '14 days'],
  ['Daily limit counters (time and type of each AI request)', '35 days'],
  ['Push subscription and reminder log', 'Until you turn reminders off, the subscription expires, or you delete your account'],
  ['Recipe chat with the AI chef', 'Not stored on our servers; kept in your browser tab until you close it or sign out'],
  ['Offline copy on your device', 'Until you sign out, delete your account or clear the site data'],
];
