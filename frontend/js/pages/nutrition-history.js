import { todayDate, isValidDate } from './fitness-data.js';
import { push, readSession } from '../api/sync.js';

const builtInAccounts = ['alex', 'sara', 'omar', 'admin', 'professional'];
const nutrients = ['cal', 'protein', 'carbs', 'fat'];
const empty = () => ({ days: [], targets: null });
const key = (id) => `locked-in:nutrition:${id || 'guest'}`;

export function nutritionTotals(meals) {
  return meals.reduce((totals, meal) => {
    nutrients.forEach((name) => { totals[name] += meal[name]; });
    return totals;
  }, { cal: 0, protein: 0, carbs: 0, fat: 0 });
}

export function sampleNutritionHistory(id, today = todayDate()) {
  if (!builtInAccounts.includes(id)) return empty();
  const menus = [
    [
      { name: 'Oats, yogurt & berries', cal: 420, protein: 26, carbs: 58, fat: 10 },
      { name: 'Grilled chicken & rice', cal: 650, protein: 48, carbs: 78, fat: 16 },
      { name: 'Salmon, potatoes & vegetables', cal: 610, protein: 42, carbs: 52, fat: 26 },
      { name: 'Apple & almonds', cal: 220, protein: 5, carbs: 28, fat: 11 },
    ],
    [
      { name: 'Eggs & wholegrain toast', cal: 390, protein: 24, carbs: 35, fat: 17 },
      { name: 'Lentil soup & pita', cal: 540, protein: 25, carbs: 82, fat: 12 },
      { name: 'Turkey pasta & salad', cal: 680, protein: 46, carbs: 85, fat: 18 },
      { name: 'Greek yogurt & banana', cal: 240, protein: 18, carbs: 36, fat: 3 },
    ],
  ];
  const offset = builtInAccounts.indexOf(id);
  return {
    targets: null,
    days: Array.from({ length: 5 }, (_, index) => {
      const date = new Date(`${today}T12:00:00Z`);
      date.setUTCDate(date.getUTCDate() - index - 1);
      return { date: date.toISOString().slice(0, 10), sample: true, meals: menus[(index + offset) % menus.length].map((meal, i) => ({ ...meal, id: i + 1 })) };
    }),
  };
}

function valid(data) {
  return data && Array.isArray(data.days) && data.days.length <= 3660
    && new Set(data.days.map((day) => day?.date)).size === data.days.length
    && data.days.every((day) => day && isValidDate(day.date) && typeof day.sample === 'boolean'
      && Array.isArray(day.meals) && day.meals.length <= 1000
      && new Set(day.meals.map((meal) => meal?.id)).size === day.meals.length
      && day.meals.every((meal) => meal && Number.isSafeInteger(meal.id) && meal.id > 0
        && typeof meal.name === 'string' && meal.name.trim().length > 0 && meal.name.length <= 100
        && nutrients.every((name) => Number.isFinite(meal[name]) && meal[name] >= 0 && meal[name] <= (name === 'cal' ? 5000 : 500))))
    && (data.targets === null || ['calories', 'protein', 'carbs', 'fat'].every((name) => Number.isFinite(data.targets?.[name]) && data.targets[name] >= 0));
}

export function loadNutritionHistory(id, storage = globalThis.sessionStorage, today = todayDate()) {
  try {
    const raw = storage.getItem(key(id));
    if (raw !== null) {
      const data = JSON.parse(raw);
      return valid(data) ? data : empty();
    }
    const initial = sampleNutritionHistory(id, today);
    storage.setItem(key(id), JSON.stringify(initial));
    return initial;
  } catch { return empty(); }
}

export function saveNutritionHistory(id, data, storage = globalThis.sessionStorage) {
  if (!valid(data)) return false;
  try {
    storage.setItem(key(id), JSON.stringify(data));
    if (storage === globalThis.sessionStorage && readSession()?.profile.id === id) push('nutrition', data);
    return true;
  } catch { return false; }
}
