// The electrical sounds of the town (POLISH_NOTES 163): everything that hums, buzzes, beeps or chimes, from the samples
// in sfx_data.js (made by tools/sfx_synth.py). Shares the AudioContext of mood/sound.js.
//   makeElec(sound) -> { tick(dt, st), play(name, o), ready }
//     st: { lx, ly, lz, yaw (camera heading, 0 = looking down -z), inside: room kind or null, room: the interior entry
//           you are in (or null), shut, list: [emitters], extra: [emitters] }
//     an emitter: { s: sound, x, y, z, vol, range, gate?: () => 0..1, room?: interior entry, click?: sound, clickVol? }
//       gate 0 = silent; a rise from 0 plays `click` there. room = only heard properly inside that room.
//     play(name, { x, y, z, vol, range, muffle, dur, rate }) a one-shot, placed if x is given, else straight in the ears.
import { SFX } from './sfx_data.js';

const ROOM = {   // the room tone of each kind of room: [sound, level]. Kept low: something you notice only if you listen
  shop:   [['light_fluorescent_buzz', 0.035], ['fridge_hum', 0.016]],
  office: [['light_fluorescent_buzz', 0.03], ['computer_running', 0.035]],
  clinic: [['light_fluorescent_buzz', 0.04]],
  police: [['light_fluorescent_buzz', 0.03], ['computer_running', 0.025]],
  school: [['light_fluorescent_buzz', 0.028]],
  flat:   [['light_bulb_hum', 0.012], ['fridge_hum', 0.012]],
  studio: [['light_bulb_hum', 0.016]],
  hall:   [['electric_transformer_hum', 0.025]],
  wrong:  [['wrong_building_drone', 0.11]],
};
const FAR = ['phone_ring_electronic', 'alarm_clock_digital', 'smoke_alarm_chirp', 'appliance_microwave_done', 'appliance_rice_cooker_tune', 'pager_beep', 'intercom_buzzer', 'tv_crt_on', 'computer_boot'];
const MAXV = 10;   // placed loops playing at once (the nearest / loudest)
const hash = (n) => { let h = (n * 374761393) >>> 0; h = ((h ^ (h >>> 13)) * 1274126177) >>> 0; return h / 4294967296; };

export function makeElec(sound) {
  let ctx = null, out = null, loading = false; const buf = {}, voices = new Map(), rooms = new Map();
  let farT = 40, boothT = 150;
  function init() { if (ctx || loading || !sound.ctx) return; loading = true; ctx = sound.ctx; out = ctx.createGain(); out.gain.value = 1; out.connect(ctx.destination);
    for (const [k, v] of Object.entries(SFX)) { const bin = atob(v.d), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
      ctx.decodeAudioData(a.buffer).then((b) => { buf[k] = { b, L: v.L, loop: v.loop }; }, () => {}); } }
  // one chain: source -> lowpass -> gain -> pan -> out
  function chain(name, offset = 0) { const B = buf[name]; if (!B) return null; const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    src.buffer = B.b; f.type = 'lowpass'; f.frequency.value = 20000; g.gain.value = 0; src.connect(f); f.connect(g); if (p) { g.connect(p); p.connect(out); } else g.connect(out);
    if (B.loop) { src.loop = true; src.loopStart = B.L / 2; src.loopEnd = B.L * 1.5; src.start(0, B.L / 2 + (offset % 1) * B.L); }
    return { src, f, g, p, B }; }
  const stop = (v, t) => { v.g.gain.setTargetAtTime(0, t, 0.08); try { v.src.stop(t + 0.5); } catch (e) { /* stopped */ } };
  // where a sound sits for the listener: level by distance, pan by bearing, dulled through a wall
  function place(L, x, y, z, range) { const dx = x - L.lx, dy = (y ?? L.ly) - L.ly, dz = z - L.lz, d = Math.hypot(dx, dy * 0.7, dz); if (d >= range) return null;
    const k = 1 - d / range, lv = k * k / (1 + d * 0.08), a = Math.atan2(dx, -dz) - L.yaw; return { lv, pan: Math.max(-0.85, Math.min(0.85, Math.sin(a) * Math.min(1, d / 2))), d }; }
  function through(L, room) {   // [level x, lowpass Hz] for a sound in `room` (null = outdoors) heard from where you are
    if (room) return L.room === room ? [1, 20000] : L.room ? [0.08, 500] : [L.doorOpen(room) ? 0.45 : 0.15, L.doorOpen(room) ? 2500 : 700];
    return L.room ? [L.shut ? 0.25 : 0.5, L.shut ? 600 : 1800] : [1, 20000]; }

  function play(name, o = {}) { if (!ctx || !buf[name]) return; const v = chain(name); if (!v) return; const t = ctx.currentTime; let lv = o.vol ?? 0.3, lp = o.muffle ? 900 : 20000, pan = 0;
    if (o.x !== undefined && last) { const P = place(last, o.x, o.y, o.z, o.range || 30); if (!P) return; const [k, f] = through(last, o.room || null); lv *= P.lv * k; pan = P.pan; lp = Math.min(lp, f); }
    if (lv < 0.002) return; v.g.gain.value = lv; v.f.frequency.value = lp; if (v.p) v.p.pan.value = pan; if (o.rate) v.src.playbackRate.value = o.rate;
    v.src.start(t); if (o.dur) { v.g.gain.setTargetAtTime(0, t + o.dur, 0.06); v.src.stop(t + o.dur + 0.5); } }

  let last = null;
  function tick(dt, st) { if (!sound.running) return; if (!ctx) init(); if (!ctx) return; const t = ctx.currentTime; last = st;
    // placed loops: score every emitter, keep the loudest few playing
    const want = [];
    for (const list of [st.list, st.extra]) if (list) for (const e of list) { const gt = e.gate ? e.gate() : 1;
      if (e.click && gt > 0 && !(e._g > 0) && e._g !== undefined) play(e.click, { x: e.x, y: e.y, z: e.z, vol: e.clickVol ?? 0.2, range: e.range * 1.3, room: e.room }); e._g = gt;
      if (gt <= 0 || !buf[e.s]) continue; const P = place(st, e.x, e.y, e.z, e.range); if (!P) continue; const [k, f] = through(st, e.room || null), lv = (e.vol ?? 0.2) * P.lv * k * gt; if (lv > 0.001) want.push({ e, lv, pan: P.pan, f }); }
    want.sort((a, b) => b.lv - a.lv); const keep = new Set();
    for (const w of want.slice(0, MAXV)) { keep.add(w.e); let v = voices.get(w.e); if (!v) { v = chain(w.e.s, hash((w.e.x * 31 + w.e.z * 17) | 0)); if (!v) continue; voices.set(w.e, v); }
      v.g.gain.setTargetAtTime(w.lv, t, w.e.gate ? 0.012 : 0.1); v.f.frequency.setTargetAtTime(w.f, t, 0.1); if (v.p) v.p.pan.setTargetAtTime(w.pan, t, 0.1); }
    for (const [e, v] of voices) if (!keep.has(e)) { stop(v, t); voices.delete(e); }
    // the room you are in: its own tone, in both ears; a flat now and then has a television on through the wall
    const kind = st.inside && ROOM[st.inside] ? st.inside : null, layers = kind ? ROOM[kind].slice() : [];
    if (kind === 'flat' && st.room && hash(st.room.b ? st.room.b.index + 7 : 3) < 0.4) layers.push(['tv_through_wall', 0.025]);
    const lvRoom = st.shut ? 1 : 0.6, fridge = 0.55 + 0.45 * (Math.sin(t * 0.21) > -0.3 ? 1 : 0);
    const now = new Set(layers.map((l) => l[0]));
    for (const [s, lv] of layers) { let v = rooms.get(s); if (!v) { v = chain(s, Math.random()); if (!v) continue; rooms.set(s, v); } v.g.gain.setTargetAtTime(lv * lvRoom * (s === 'fridge_hum' ? fridge : 1), t, 0.4); }
    for (const [s, v] of rooms) if (!now.has(s)) { v.g.gain.setTargetAtTime(0, t, 0.25); try { v.src.stop(t + 1.5); } catch (e) { /* stopped */ } rooms.delete(s); }
    // now and then, from behind a door down the street: a phone, an alarm clock, a smoke alarm wanting a battery...
    if (!st.inside && st.doors) { farT -= dt; if (farT <= 0) { farT = 45 + Math.random() * 60; const c = st.doors.filter((p) => { const d = Math.hypot(p[0] - st.lx, p[1] - st.lz); return d > 8 && d < 30; });
      if (c.length) { const p = c[Math.floor(Math.random() * c.length)], s = FAR[Math.floor(Math.random() * FAR.length)]; play(s, { x: p[0], y: 2 + Math.random() * 5, z: p[1], vol: 0.25, range: 35, muffle: true }); } } }
    // a phone box ringing for nobody
    if (!st.inside && st.booths) { boothT -= dt; if (boothT <= 0) { boothT = 180 + Math.random() * 180; const b = st.booths.find((p) => { const d = Math.hypot(p.x - st.lx, p.z - st.lz); return d > 6 && d < 28; });
      if (b) play('phone_ring_electronic', { x: b.x, y: 1.4, z: b.z, vol: 0.4, range: 35 }); } } }

  return { tick, play, get ready() { return !!ctx && Object.keys(buf).length > 0; }, get count() { return voices.size; }, debug() { return { voices: [...voices.keys()].map((e) => e.s), rooms: [...rooms.keys()] }; }, get loaded() { return Object.keys(buf).length; } };
}
