import { byId } from './dom.js';
export function report(message, error = false) {
  const output = byId('status');
  output.textContent = message;
  output.classList.toggle('error', error);
}
