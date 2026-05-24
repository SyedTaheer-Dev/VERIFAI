export const fakeHeadlines = [
  'BREAKING: Secret rule freezes all bank accounts tonight',
  'Viral video claims celebrity died after eating street food',
  'Government official quote shared without original source',
  'Old flood image reused as current city disaster'
];
export const sampleCases = [
  { label: 'Bank Hoax', category: 'Finance', text: 'BREAKING 🚨 Government has secretly approved a new rule from tonight: all private bank accounts will be frozen for 72 hours. Share this immediately before midnight. Source: forwarded message from a bank employee.' },
  { label: 'Health Rumor', category: 'Health', text: 'Doctors are hiding this simple cure! Share immediately because big pharma does not want you to know. No official source is provided.' },
  { label: 'Missing Context', category: 'Political', text: 'A viral post claims this old protest video happened today, but the caption provides no date, location, or source.' }
];
export const historyItems = [
  { analysis_id: 'sample-1', verdict: 'LIKELY FAKE', confidence: 88, text_preview: 'Forwarded bank freeze warning with urgent midnight sharing language.', category: 'finance', timestamp: new Date().toISOString() },
  { analysis_id: 'sample-2', verdict: 'MISLEADING', confidence: 74, text_preview: 'Celebrity health miracle claim with no medical source.', category: 'health', timestamp: new Date(Date.now()-86400000).toISOString() },
  { analysis_id: 'sample-3', verdict: 'MISSING CONTEXT', confidence: 68, text_preview: 'Old image reposted as current event without date/location.', category: 'social_media', timestamp: new Date(Date.now()-172800000).toISOString() }
];
export const verdictData = [
  { name: 'LIKELY FAKE', value: 42 }, { name: 'MISLEADING', value: 36 }, { name: 'MISSING CONTEXT', value: 24 }, { name: 'LIKELY TRUE', value: 19 }, { name: 'UNVERIFIED', value: 31 }
];
export const categoryData = [
  { name: 'Social', value: 52 }, { name: 'Political', value: 34 }, { name: 'Health', value: 28 }, { name: 'Finance', value: 19 }, { name: 'News', value: 41 }
];
