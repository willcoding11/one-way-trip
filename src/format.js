// Every time and number on screen goes through here: US style on every device, 0:45.63 and 1,969.
export const fmt = t => { const c = Math.floor(t * 100 + 1e-6); return `${Math.floor(c / 6000)}:${String(Math.floor(c / 100) % 60).padStart(2, '0')}.${String(c % 100).padStart(2, '0')}`; };
export const num = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');
export const dec = (x, d = 2) => x.toFixed(d);
export const NO_TIME = '-:--.--';
