export const dayKey = (d = new Date()) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(
    x.getDate()
  ).padStart(2, "0")}`;
};

export const isSameDay = (a, b) => dayKey(a) === dayKey(b);

export const isYesterday = (date, ref = new Date()) => {
  const y = new Date(ref);
  y.setDate(y.getDate() - 1);
  return dayKey(date) === dayKey(y);
};
