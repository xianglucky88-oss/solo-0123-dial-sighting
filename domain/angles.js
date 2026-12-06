export const wrap = degrees => ((degrees % 360) + 360) % 360;
export const radians = degrees => degrees * Math.PI / 180;
export const distance = (a,b) => Math.min(wrap(a-b), wrap(b-a));
