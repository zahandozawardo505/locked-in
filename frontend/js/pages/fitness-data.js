import { getDemoProfile } from './demo-profiles.js';
import { push, readSession } from '../api/sync.js';

export const measurementFields = ['height', 'waist', 'chest', 'hips'];
export const goalUnits = ['sessions', 'minutes', 'km', 'kg', 'reps'];
export const defaultSettings = { weightUnit: 'kg', chartRange: 'all', historyOrder: 'newest', showBio: true };
export const emptyFitnessData = () => ({ goals: [], weights: [], measurements: [], settings: { ...defaultSettings } });

export function todayDate() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const isNumber = (value) => (typeof value === 'number' || (typeof value === 'string' && value.trim() !== '')) && Number.isFinite(Number(value));

export function validateGoal(values) {
  const errors = {};
  if (typeof values.title !== 'string' || values.title.trim().length < 2 || values.title.trim().length > 80) errors.title = 'Use a title between 2 and 80 characters.';
  if (!goalUnits.includes(values.unit)) errors.unit = 'Choose a goal unit.';
  if (!isNumber(values.target) || Number(values.target) <= 0 || Number(values.target) > 100000) errors.target = 'Enter a target greater than 0 and no more than 100,000.';
  if (!isNumber(values.current) || Number(values.current) < 0 || Number(values.current) > 100000) errors.current = 'Enter progress between 0 and 100,000.';
  if (values.deadline && !isValidDate(values.deadline)) errors.deadline = 'Enter a valid deadline or leave it empty.';
  return errors;
}

function validateLogDate(values, records, today) {
  const errors = {};
  if (!isValidDate(values.date) || values.date > today) errors.date = 'Choose a valid date that is not in the future.';
  else if (records.some((record) => record.date === values.date && record.id !== values.id)) errors.date = 'An entry already exists on this date. Edit that entry instead.';
  if (typeof values.notes !== 'string' || values.notes.length > 200) errors.notes = 'Notes cannot exceed 200 characters.';
  return errors;
}

export function validateWeight(values, records = [], today = todayDate()) {
  const errors = validateLogDate(values, records, today);
  if (!isNumber(values.weight) || Number(values.weight) < 20 || Number(values.weight) > 500) errors.weight = 'Enter a weight between 20 and 500 kg (or its equivalent in lb).';
  return errors;
}

export function validateMeasurement(values, records = [], today = todayDate()) {
  const errors = validateLogDate(values, records, today);
  if (!measurementFields.some((field) => values[field] !== '' && values[field] != null)) errors.height = 'Enter at least one measurement.';
  for (const field of measurementFields) {
    if (values[field] === '' || values[field] == null) continue;
    const min = field === 'height' ? 50 : 10;
    const max = field === 'height' ? 250 : 300;
    if (!isNumber(values[field]) || Number(values[field]) < min || Number(values[field]) > max) errors[field] = `Enter ${field} between ${min} and ${max} cm, or leave it empty.`;
  }
  return errors;
}

export const toDisplayWeight = (kg, unit) => unit === 'lb' ? kg * 2.2046226218 : kg;
export const toKilograms = (value, unit) => unit === 'lb' ? Number(value) / 2.2046226218 : Number(value);
export const goalProgress = (goal) => Math.min(100, Math.max(0, goal.current / goal.target * 100));
export const sortedEntries = (records) => [...records].sort((a, b) => a.date.localeCompare(b.date));

export function chartDateRange(range, today = todayDate()) {
  if (!['30', '90'].includes(String(range))) return null;
  const start = new Date(`${today}T12:00:00Z`);
  start.setUTCDate(start.getUTCDate() - Number(range) + 1);
  return { start: start.toISOString().slice(0, 10), end: today };
}

export function chartEntries(records, range, today = todayDate()) {
  const bounds = chartDateRange(range, today);
  return sortedEntries(records).filter(({ date }) => !bounds || (date >= bounds.start && date <= bounds.end));
}

export function adjustGoalProgress(goal, direction) {
  return { ...goal, current: Math.min(100000, Math.max(0, Number((goal.current + direction).toFixed(2)))) };
}

export function normalizeGoal(values) {
  return { id: values.id, title: values.title.trim(), unit: values.unit, target: Number(values.target), current: Number(values.current), deadline: values.deadline || '' };
}

export function normalizeLog(values, type) {
  const result = { id: values.id, date: values.date, notes: values.notes.trim() };
  if (type === 'weights') result.weight = Number(values.weight);
  else for (const field of measurementFields) result[field] = values[field] === '' || values[field] == null ? null : Number(values[field]);
  return result;
}

function validState(data) {
  if (!data || !['goals', 'weights', 'measurements'].every((key) => Array.isArray(data[key]) && data[key].length <= 1000)) return false;
  const settings = data.settings;
  if (!settings || !['kg', 'lb'].includes(settings.weightUnit) || !['all', '30', '90'].includes(settings.chartRange) || !['newest', 'oldest'].includes(settings.historyOrder) || typeof settings.showBio !== 'boolean') return false;
  return ['goals', 'weights', 'measurements'].every((key) => {
    const records = data[key];
    if (new Set(records.map((record) => record?.id)).size !== records.length) return false;
    return records.every((record) => {
      if (!record || typeof record.id !== 'string' || !record.id) return false;
      const errors = key === 'goals' ? validateGoal(record) : key === 'weights' ? validateWeight(record, records) : validateMeasurement(record, records);
      return Object.keys(errors).length === 0;
    });
  });
}

function cleanState(data) {
  return {
    goals: data.goals.map(normalizeGoal),
    weights: data.weights.map((record) => normalizeLog(record, 'weights')),
    measurements: data.measurements.map((record) => normalizeLog(record, 'measurements')),
    settings: { weightUnit: data.settings.weightUnit, chartRange: data.settings.chartRange, historyOrder: data.settings.historyOrder, showBio: data.settings.showBio },
  };
}

export function loadFitnessData(id, storage) {
  if (!getDemoProfile(id, storage)) return emptyFitnessData();
  try {
    const store = storage ?? globalThis.sessionStorage;
    const key = `locked-in:fitness:${id}`;
    const raw = store.getItem(key);
    if (raw === null) {
      const initial = accountFitnessData(id);
      store.setItem(key, JSON.stringify(initial));
      return initial;
    }
    const data = JSON.parse(raw);
    return validState(data) ? cleanState(data) : emptyFitnessData();
  } catch {
    return emptyFitnessData();
  }
}

export function saveFitnessData(id, data, storage) {
  if (!getDemoProfile(id, storage) || !validState(data)) return false;
  try {
    const clean = cleanState(data);
    (storage ?? globalThis.sessionStorage).setItem(`locked-in:fitness:${id}`, JSON.stringify(clean));
    if (!storage && readSession()?.profile.id === id) push('fitness', clean);
    return true;
  } catch {
    return false;
  }
}

// Explicitly loaded fictional data for chart previews, never real health records.
export function sampleFitnessData(today = todayDate()) {
  const dates = [28, 21, 14, 7, 0].map((days) => {
    const date = new Date(`${today}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() - days);
    return date.toISOString().slice(0, 10);
  });
  return {
    ...emptyFitnessData(),
    goals: [
      { id: 'sample-strength', title: 'Complete strength sessions', unit: 'sessions', target: 12, current: 8, deadline: '' },
      { id: 'sample-walk', title: 'Build a walking routine', unit: 'km', target: 40, current: 24, deadline: '' },
      { id: 'sample-mobility', title: 'Practice mobility', unit: 'minutes', target: 120, current: 120, deadline: '' },
    ],
    weights: dates.map((date, index) => ({ id: `sample-weight-${index}`, date, weight: [78.2, 78, 77.7, 77.9, 77.5][index], notes: 'Fictional sample entry' })),
    measurements: [0, 2, 4].map((index) => ({ id: `sample-measurement-${index}`, date: dates[index], height: 175, waist: 84 - index * 0.3, chest: 98 + index * 0.2, hips: 96, notes: 'Fictional sample entry' })),
  };
}

// Fictional starter history for built-in test accounts; never overwrites saved data.
export function accountFitnessData(id, today = todayDate()) {
  const configurations = {
    alex: { offset: 0, height: 175, goals: [['Complete strength sessions', 'sessions', 12, 8], ['Walk regularly', 'km', 40, 24], ['Practice mobility', 'minutes', 120, 120]] },
    sara: { offset: -14, height: 165, goals: [['Build a workout routine', 'sessions', 16, 10], ['Improve walking consistency', 'km', 30, 22], ['Stretch after training', 'minutes', 90, 90]] },
    omar: { offset: 6, height: 181, goals: [['Complete weekly walks', 'km', 50, 32], ['Try strength training', 'sessions', 8, 5], ['Stay active consistently', 'minutes', 300, 210]] },
    admin: { offset: -5, height: 170, goals: [['Stay consistent with training', 'sessions', 12, 7], ['Build daily movement', 'km', 35, 20], ['Maintain mobility', 'minutes', 100, 100]] },
    professional: { offset: 3, height: 179, goals: [['Complete training sessions', 'sessions', 20, 16], ['Practice movement drills', 'minutes', 180, 140], ['Add recovery walks', 'km', 25, 25]] },
  };
  const configuration = configurations[id];
  if (!configuration) return emptyFitnessData();
  const data = sampleFitnessData(today);
  data.goals = configuration.goals.map(([title, unit, target, current], index) => ({ id: `${id}-goal-${index}`, title, unit, target, current, deadline: '' }));
  data.weights = data.weights.map((entry, index) => ({ ...entry, id: `${id}-weight-${index}`, weight: Number((entry.weight + configuration.offset).toFixed(1)), notes: 'Morning weigh-in' }));
  data.measurements = data.measurements.map((entry, index) => ({ ...entry, id: `${id}-measurement-${index}`, height: configuration.height, waist: Number((entry.waist + configuration.offset * 0.3).toFixed(1)), notes: 'Monthly progress check' }));
  return data;
}
