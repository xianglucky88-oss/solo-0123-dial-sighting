import { report } from './status.js';
export function exclusive(region) {
  let active = false;
  return async operation => {
    if (active) return;
    active = true;
    region.inert = true;
    region.setAttribute('aria-busy', 'true');
    try { await operation(); }
    catch (error) { report(error.message || '无法完成操作', true); }
    finally {
      region.inert = false;
      region.removeAttribute('aria-busy');
      active = false;
    }
  };
}
