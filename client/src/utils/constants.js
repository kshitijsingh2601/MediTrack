export const MED_FORMS = ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Drops', 'Inhaler', 'Cream', 'Other'];
export const FOOD_OPTIONS = ['Any time', 'Before food', 'After food', 'With food'];
export const MED_COLORS = ['#12877f', '#3b6fd8', '#8a63d2', '#e3a018', '#d9534f', '#2f9e5b', '#d6619a', '#5b6b82'];

export const FORM_ICONS = {
  Tablet: 'bi-capsule-pill',
  Capsule: 'bi-capsule',
  Syrup: 'bi-cup-straw',
  Injection: 'bi-eyedropper',
  Drops: 'bi-droplet-half',
  Inhaler: 'bi-wind',
  Cream: 'bi-bandaid',
  Other: 'bi-plus-circle',
};

export const ROUTINE_CATEGORIES = {
  Exercise: { icon: 'bi-person-walking', color: '#2f9e5b' },
  Hydration: { icon: 'bi-droplet', color: '#3b6fd8' },
  Sleep: { icon: 'bi-moon-stars', color: '#8a63d2' },
  Diet: { icon: 'bi-egg-fried', color: '#e3a018' },
  Mindfulness: { icon: 'bi-flower1', color: '#d6619a' },
  Other: { icon: 'bi-check2-square', color: '#5b6b82' },
};

export const HEALTH_TYPES = {
  weight: { label: 'Weight', unit: 'kg', icon: 'bi-speedometer', color: '#12877f', step: 0.1 },
  bloodPressure: { label: 'Blood pressure', unit: 'mmHg', icon: 'bi-heart-pulse', color: '#d9534f', step: 1 },
  heartRate: { label: 'Heart rate', unit: 'bpm', icon: 'bi-activity', color: '#d6619a', step: 1 },
  bloodSugar: { label: 'Blood sugar', unit: 'mg/dL', icon: 'bi-droplet-fill', color: '#e3a018', step: 1 },
  sleep: { label: 'Sleep', unit: 'hrs', icon: 'bi-moon', color: '#8a63d2', step: 0.1 },
  water: { label: 'Water', unit: 'glasses', icon: 'bi-cup', color: '#3b6fd8', step: 1 },
};

export const fmtReading = (log) =>
  log.type === 'bloodPressure' ? `${log.value}/${log.value2}` : `${log.value}`;
