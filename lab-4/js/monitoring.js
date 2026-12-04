'use strict';

const noiseLevels = [
  42, 55, 61, 78, 83, 67, 49, 72, 91, 58, 64, 76,
  53, 47, 88, 69, 74, 82, 95, 51, 71, -1, 85, 63,
  79, 39, 141, 86
];

const warningLevel = 70;
const criticalLevel = 85;
const minValidLevel = 30;
const maxValidLevel = 130;

const formatDb = value => (value === null ? 'немає даних' : `${value} dB`);

const isAbove = (value, threshold) => value > threshold;

const formatNumber = (value, digits) =>
  value === null ? 'немає даних' : value.toFixed(digits).replace('.', ',');

function isValidLevel(level, min, max) {
  return Number.isFinite(level) && level >= min && level <= max;
}

function calculateAverage(data, min, max) {
  let sum = 0;
  let count = 0;
  for (const level of data) {
    if (!isValidLevel(level, min, max)) {
      continue;
    }
    sum += level;
    count++;
  }
  return count === 0 ? null : sum / count;
}

function findFirstValid(data, min, max) {
  if (data.length === 0) {
    return null;
  }
  let i = 0;
  do {
    if (isValidLevel(data[i], min, max)) {
      return { level: data[i], position: i + 1 };
    }
    i++;
  } while (i < data.length);
  return null;
}

function findMinimum(data, min, max) {
  const first = findFirstValid(data, min, max);
  if (first === null) {
    return null;
  }
  let result = first.level;
  for (const level of data) {
    if (isValidLevel(level, min, max) && level < result) {
      result = level;
    }
  }
  return result;
}

function findMaximum(data, min, max) {
  const first = findFirstValid(data, min, max);
  if (first === null) {
    return null;
  }
  let result = first.level;
  for (const level of data) {
    if (isValidLevel(level, min, max) && level > result) {
      result = level;
    }
  }
  return result;
}

function findFirstCritical(data, critical, min, max) {
  let found = null;
  for (let i = 0; i < data.length; i++) {
    if (!isValidLevel(data[i], min, max)) {
      continue;
    }
    if (isAbove(data[i], critical)) {
      found = { level: data[i], position: i + 1 };
      break;
    }
  }
  return found;
}

function findRecovery(data, critical, warning, min, max, needed = 3) {
  const first = findFirstCritical(data, critical, min, max);
  if (first === null) {
    return null;
  }
  let i = first.position;
  let streak = 0;
  while (i < data.length) {
    const level = data[i];
    if (isValidLevel(level, min, max) && level <= warning) {
      streak++;
      if (streak === needed) {
        return { position: i + 1 };
      }
    } else {
      streak = 0;
    }
    i++;
  }
  return null;
}

function collectInvalid(data, min, max) {
  const invalid = [];
  for (let i = 0; i < data.length; i++) {
    if (!isValidLevel(data[i], min, max)) {
      invalid.push({ position: i + 1, level: data[i] });
    }
  }
  return invalid;
}

const countByCategory = function (data, warning, critical, min, max) {
  const counts = { valid: 0, normal: 0, warning: 0, critical: 0 };
  for (const level of data) {
    if (!isValidLevel(level, min, max)) {
      continue;
    }
    counts.valid++;
    if (level <= warning) {
      counts.normal++;
    } else if (level <= critical) {
      counts.warning++;
    } else {
      counts.critical++;
    }
  }
  return counts;
};

function summarize(data, counter) {
  const counts = counter(data, warningLevel, criticalLevel, minValidLevel, maxValidLevel);
  return {
    total: data.length,
    valid: counts.valid,
    invalid: data.length - counts.valid,
    normal: counts.normal,
    warning: counts.warning,
    critical: counts.critical,
    average: calculateAverage(data, minValidLevel, maxValidLevel),
    min: findMinimum(data, minValidLevel, maxValidLevel),
    max: findMaximum(data, minValidLevel, maxValidLevel),
    firstCritical: findFirstCritical(data, criticalLevel, minValidLevel, maxValidLevel),
    recovery: findRecovery(data, criticalLevel, warningLevel, minValidLevel, maxValidLevel),
    invalidList: collectInvalid(data, minValidLevel, maxValidLevel)
  };
}

function buildConclusion(result) {
  if (result.valid === 0) {
    return 'коректних вимірювань немає, аналіз неможливий.';
  }
  if (result.critical === 0) {
    return 'критичних вимірювань не зафіксовано.';
  }
  if (result.recovery === null) {
    return `зафіксовано ${result.critical} критичних вимірювань; після першого з них стійкого відновлення не виявлено.`;
  }
  return `зафіксовано ${result.critical} критичних вимірювань; відновлення настало на позиції ${result.recovery.position}.`;
}

function printReport(data, title = 'Акустична варта — звіт моніторингу') {
  const r = summarize(data, countByCategory);

  console.group(title);
  console.log(`Пороги: попередження > ${warningLevel} dB; критичний рівень > ${criticalLevel} dB`);
  console.log(`Усього вимірювань: ${r.total}`);
  console.log(`Коректних: ${r.valid}`);
  console.log(`Некоректних: ${r.invalid}`);

  console.table([
    { Категорія: 'Без перевищення', Кількість: r.normal },
    { Категорія: 'Попередження', Кількість: r.warning },
    { Категорія: 'Критичні', Кількість: r.critical }
  ]);

  console.log(`Середній рівень: ${r.average === null ? 'немає даних' : formatNumber(r.average, 2) + ' dB'}`);
  console.log(`Мінімальний рівень: ${formatDb(r.min)}`);
  console.log(`Максимальний рівень: ${formatDb(r.max)}`);

  if (r.firstCritical === null) {
    console.log('Перше критичне вимірювання: не знайдено');
  } else {
    console.log(`Перше критичне вимірювання: ${formatDb(r.firstCritical.level)}, позиція ${r.firstCritical.position}`);
  }

  if (r.recovery === null) {
    console.log('Відновлення — три безпечні вимірювання поспіль: не знайдено');
  } else {
    console.log(`Відновлення — три безпечні вимірювання поспіль: так, позиція ${r.recovery.position}`);
  }

  const exceeded = r.warning + r.critical;
  if (exceeded > 0) {
    console.warn(`Поріг ${warningLevel} dB перевищено у ${exceeded} вимірюваннях.`);
  }

  if (r.invalidList.length > 0) {
    const parts = [];
    for (const item of r.invalidList) {
      parts.push(`позиція ${item.position} (${item.level} dB)`);
    }
    console.error(`Некоректні дані (відхилено): ${parts.join(', ')}.`);
  }

  console.log(`Висновок: ${buildConclusion(r)}`);
  console.groupEnd();

  return r;
}

const sameValue = (actual, expected) => actual === expected;

function runChecks() {
  console.group('Перевірка алгоритмів на тестових наборах');

  const cases = [
    { name: '[]', data: [],
      expect: { valid: 0, avg: null, first: null, rec: null, firstValid: null } },
    { name: '[-1, 141]', data: [-1, 141],
      expect: { valid: 0, avg: null, first: null, rec: null, firstValid: null } },
    { name: '[70, 85, 86]', data: [70, 85, 86],
      expect: { valid: 3, avg: 241 / 3, first: 3, rec: null, firstValid: 1 } },
    { name: '[95, 60, 61, 80, 62, 63, 64]', data: [95, 60, 61, 80, 62, 63, 64],
      expect: { valid: 7, avg: 485 / 7, first: 1, rec: 7, firstValid: 1 } },
    { name: '[90, 60, 61, -1, 62, 63]', data: [90, 60, 61, -1, 62, 63],
      expect: { valid: 5, avg: 336 / 5, first: 1, rec: null, firstValid: 1 } }
  ];

  for (const c of cases) {
    const s = summarize(c.data, countByCategory);
    const ok =
      sameValue(s.valid, c.expect.valid) &&
      sameValue(s.average, c.expect.avg) &&
      sameValue(s.firstCritical === null ? null : s.firstCritical.position, c.expect.first) &&
      sameValue(s.recovery === null ? null : s.recovery.position, c.expect.rec) &&
      sameValue(
        findFirstValid(c.data, minValidLevel, maxValidLevel) === null
          ? null
          : findFirstValid(c.data, minValidLevel, maxValidLevel).position,
        c.expect.firstValid
      );
    console.log(`${ok ? 'OK ' : 'ПОМИЛКА'} ${c.name}: коректних ${s.valid}, середнє ${formatNumber(s.average, 2)}, ` +
      `перший критичний ${s.firstCritical === null ? 'немає' : s.firstCritical.position}, ` +
      `відновлення ${s.recovery === null ? 'немає' : s.recovery.position}`);
  }

  console.groupEnd();
}

printReport(noiseLevels);
runChecks();
