const TIMEZONE = 'Asia/Kathmandu';

function kathmanduParts(date = new Date()) {
  const s = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
  const [y, m, d] = s.split('-').map(Number);
  return { y, m, d };
}

function todayKey(date = new Date()) {
  const { y, m, d } = kathmanduParts(date);
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function startOfDayKathmandu(date = new Date()) {
  const { y, m, d } = kathmanduParts(date);
  return new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0));
}

function endOfDayKathmandu(date = new Date()) {
  const { y, m, d } = kathmanduParts(date);
  return new Date(Date.UTC(y, m - 1, d, 23, 59, 59, 999));
}

function isPastDate(date) {
  if (!date || Number.isNaN(new Date(date).getTime())) return false;
  const day = todayKey(new Date(date));
  return day < todayKey();
}

function isToday(date) {
  if (!date || Number.isNaN(new Date(date).getTime())) return false;
  return todayKey(new Date(date)) === todayKey();
}

function isValidDate(value) {
  if (value === undefined || value === null || value === '') return false;
  const d = new Date(value);
  return !Number.isNaN(d.getTime());
}

function kathmanduNow() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).format(new Date());
  const [date, time] = parts.split(', ');
  const [m, d, y] = date.split('/');
  const [h, min, sec] = time.split(':');
  return new Date(Date.UTC(Number(y), Number(m) - 1, Number(d), Number(h), Number(min), Number(sec)));
}

module.exports = { TIMEZONE, kathmanduParts, todayKey, startOfDayKathmandu, endOfDayKathmandu, isPastDate, isToday, isValidDate, kathmanduNow };
