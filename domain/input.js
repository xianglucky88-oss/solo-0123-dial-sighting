export class InputError extends Error {}
export function requireInput(condition, message) {
  if (!condition) throw new InputError(message);
}
export function object(value, label) {
  requireInput(value !== null && typeof value === 'object' && !Array.isArray(value), `${label}须为对象`);
  return value;
}
export function number(value, min, max, label, integer = false) {
  requireInput(Number.isFinite(value) && (!integer || Number.isInteger(value)) && value >= min && value <= max,
    `${label}须为 ${min} 至 ${max} 的${integer ? '整数' : '数值'}`);
  return value;
}
export function array(value, min, max, label) {
  requireInput(Array.isArray(value) && value.length >= min && value.length <= max, `${label}数量须在 ${min} 至 ${max} 之间`);
  return value;
}
