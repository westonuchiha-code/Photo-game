import numpy as np, scipy.signal as ss, wave, os, sys
SR = 44100
OUT = sys.argv[1]
LOOPS = []
rng = np.random.default_rng(7)
def T(d): return np.arange(int(d*SR))/SR
def noise(d): return rng.standard_normal(int(d*SR))
def bp(x, lo, hi, o=2): return ss.sosfilt(ss.butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return ss.sosfilt(ss.butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return ss.sosfilt(ss.butter(o, f, 'high', fs=SR, output='sos'), x)
def sine(f, d, ph=0):
    t = T(d)
    if np.ndim(f): return np.sin(2*np.pi*np.cumsum(f)/SR + ph)
    return np.sin(2*np.pi*f*t + ph)
def harm(f, d, amps):   # additive tone: amps[k] for harmonic k+1
    t = T(d); x = np.zeros_like(t)
    for k, a in enumerate(amps):
        if f*(k+1) < SR/2: x += a*np.sin(2*np.pi*f*(k+1)*t + k*1.3)
    return x
def buzz(f, d, n=40, tilt=1.0, odd=False):   # mains buzz: lots of harmonics
    return harm(f, d, [((1 if (not odd or k % 2 == 0) else 0.25)/(k+1)**tilt) for k in range(n)])
def env(n, a=0.002, r=0.05):
    e = np.ones(n); A = int(a*SR); R = int(r*SR)
    if A: e[:A] = np.linspace(0, 1, A)
    if R: e[-R:] *= np.linspace(1, 0, R)
    return e
def dec(d, tau): return np.exp(-T(d)/tau)
def beep(f, d, wave_='sq', a=0.002, r=0.01, vol=1):
    t = T(d)
    x = np.sign(np.sin(2*np.pi*f*t)) if wave_ == 'sq' else np.sin(2*np.pi*f*t)
    if wave_ == 'sq': x = lp(x, min(12000, f*7))
    return x*env(len(t), a, r)*vol
def at(buf, x, t0, g=1):
    i = int(t0*SR); j = min(len(buf), i+len(x)); buf[i:j] += x[:j-i]*g
def room(x, size=0.4, wet=0.25, damp=3000):
    ir = noise(size*2.5) * np.exp(-T(size*2.5)/size*3); ir = lp(ir, damp); ir /= np.sqrt(np.sum(ir**2))
    y = ss.fftconvolve(x, ir)[:len(x)]; return x*(1-wet) + y*wet*0.6
def loopify(x, xf=0.6):   # crossfade the tail into the head so it loops cleanly
    n = int(xf*SR); h = x[:n].copy(); t = x[-n:]
    w = np.linspace(0, 1, n); out = x[n:].copy(); out[-n:] = t*(1-w) + h*w
    return out
def save(name, x, peak=0.8, loop=False):
    if loop: x = loopify(x); LOOPS.append(name)
    x = x - np.mean(x); m = np.max(np.abs(x)) or 1; x = x/m*peak
    if not loop:
        f = int(0.004*SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    d = (np.clip(x, -1, 1)*32767).astype('<i2')
    with wave.open(os.path.join(OUT, name + '.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())
    print(name, round(len(x)/SR, 2))
def wobble(d, rate, depth, seed=0):
    r = np.random.default_rng(seed); k = max(4, int(d*rate)+4)
    pts = r.uniform(-1, 1, k); xs = np.linspace(0, d, k); return 1 + depth*np.interp(T(d), xs, pts)

# ---------- LIGHTS AND ELECTRICS ----------
D = 6.6
x = buzz(100, D, 60, 1.1)*0.5 + harm(50, D, [1, .5])*0.4 + bp(noise(D), 3000, 9000)*0.03
x = x*wobble(D, 3, 0.06, 1)
save('light_fluorescent_buzz', room(x, 0.3, 0.2), 0.6, loop=True)

d = 4.5; y = np.zeros(int(d*SR))
for i, t0 in enumerate([0.1, 0.55, 0.8, 1.3, 1.45, 2.0]):
    at(y, bp(noise(0.03), 1500, 8000)*dec(0.03, 0.006), t0, 0.9)              # starter tick
    seg = 0.05 + (0.25 if i == 5 else 0.05*i); at(y, buzz(100, seg, 40)*env(int(seg*SR), 0.003, 0.01)*0.5, t0+0.01)
at(y, sine(np.linspace(2400, 1800, int(0.4*SR)), 0.4)*dec(0.4, 0.1)*0.15, 2.0)  # the tube catching ("ping")
tail = d-2.05; at(y, buzz(100, tail, 50)*0.45*np.minimum(1, T(tail)*4), 2.05)
save('light_fluorescent_startup', room(y, 0.4, 0.3), 0.8)

D = 6.6
x = buzz(120, D, 70, 0.8, odd=True)*0.5 + bp(noise(D), 4000, 12000)*0.06*wobble(D, 20, 0.8, 2)
x *= wobble(D, 1.5, 0.1, 3)
save('light_neon_buzz', x, 0.55, loop=True)

d = 6; y = buzz(120, d, 70, 0.8, odd=True)*0.5; g = np.ones_like(y); r = np.random.default_rng(4)
t = 0.6
while t < d-0.3:
    L = r.uniform(0.03, 0.35); i, j = int(t*SR), int((t+L)*SR); g[i:j] = r.uniform(0, 0.15)
    at(y, bp(noise(0.05), 2000, 10000)*dec(0.05, 0.01), t, 1.2); at(y, bp(noise(0.05), 2000, 10000)*dec(0.05, 0.01), t+L, 1.0)
    t += L + r.uniform(0.15, 1.2)
save('light_neon_flicker', lp(y*lp(g, 200), 14000), 0.7)

D = 6.6
x = harm(100, D, [1, .3, .1])*0.4 + sine(2900, D)*0.02*wobble(D, 2, 0.5, 5) + bp(noise(D), 200, 900)*0.02
save('light_bulb_hum', room(x, 0.5, 0.3), 0.35, loop=True)

d = 10; base = buzz(100, d, 50, 1.4)*0.6 + harm(50, d, [1])*0.3; g = np.ones(int(d*SR)); y = np.zeros(int(d*SR)); r = np.random.default_rng(9)
for _ in range(14):
    t0 = r.uniform(0.3, d-0.5); L = r.uniform(0.05, 0.6); g[int(t0*SR):int((t0+L)*SR)] *= r.uniform(0.0, 0.4)
    for k in range(r.integers(1, 5)): at(y, bp(noise(0.02), 1000, 6000)*dec(0.02, 0.004), t0 + k*r.uniform(0.01, 0.05), 0.8)
save('light_street_lamp_dying', room(base*lp(g, 60) + y, 0.8, 0.35, 2000), 0.6)

D = 6.6
x = harm(50, D, [1, .8, .2, .35, .05, .15])*0.6 + buzz(100, D, 30, 1.6)*0.15
save('electric_transformer_hum', lp(x, 1500)*wobble(D, 0.4, 0.05, 6), 0.6, loop=True)

d = 1.2; y = np.zeros(int(d*SR)); r = np.random.default_rng(11)
for k in range(30):
    t0 = 0.05 + k*0.02 + r.uniform(0, 0.03); L = r.uniform(0.004, 0.03)
    at(y, hp(noise(L), 800)*dec(L, L/3), t0, r.uniform(0.3, 1))
at(y, buzz(180, 0.7, 40, 0.7)*dec(0.7, 0.2)*0.4, 0.05)
save('electric_spark_zap', y, 0.85)

# ---------- APPLIANCES ----------
d = 14; y = np.zeros(int(d*SR))
on0, on1 = 2.0, 11.0
L = on1-on0; comp = harm(50, L, [1, .6, .4, .3, .2, .15, .1])*0.5 + lp(noise(L), 300)*0.15
comp *= np.minimum(1, T(L)/0.6)*np.minimum(1, (L-T(L))/0.4)*wobble(L, 2, 0.05, 12)
at(y, comp, on0)
at(y, lp(noise(0.25), 400)*dec(0.25, 0.05), on0, 1.5); at(y, lp(noise(0.4), 300)*dec(0.4, 0.1), on1-0.1, 2)  # start knock, stop shudder
y += bp(noise(d), 400, 2000)*0.01
save('appliance_fridge_cycle', room(y, 0.4, 0.2), 0.6)

D = 6.6
x = harm(50, D, [1, .5, .4, .2])*0.25 + buzz(100, D, 40, 1.5)*0.08 + lp(noise(D), 700)*0.12
fan = bp(noise(D), 300, 2500)*0.08*(1 + 0.15*np.sin(2*np.pi*23*T(D)))
save('appliance_vending_machine', x + fan, 0.55, loop=True)

d = 2.5; y = np.zeros(int(d*SR))
for i, f in enumerate([1568, 1568, 2093]): at(y, beep(f, 0.08, 'sin')*0.6, 0.1 + i*0.15)
save('appliance_vending_beeps', room(y, 0.3, 0.2), 0.7)

D = 6.6; tt = T(D)
blade = 1 + 0.25*np.sin(2*np.pi*14*tt)
x = bp(noise(D), 150, 1800)*0.3*blade + harm(50, D, [1, .4, .3])*0.15 + lp(noise(D), 120)*0.3
x += np.sin(2*np.pi*7*tt + 0.5*np.sin(2*np.pi*0.2*tt))*0.0   # (keeps it steady)
r = np.random.default_rng(13); 
for _ in range(6): at(x, bp(noise(0.03), 1500, 4000)*dec(0.03, 0.008), r.uniform(0, D-0.1), 0.2)   # loose panel rattles
save('appliance_ac_unit', x, 0.6, loop=True)

D = 8.6; tt = T(D)
fan = bp(noise(D), 200, 3000)*0.25 + sine(180, D)*0.05 + sine(360, D)*0.03
hdd = sine(7200/60*4, D)*0.02 + sine(5400, D)*0.004
y = fan + hdd; r = np.random.default_rng(14); t0 = 0.5
while t0 < D-0.5:
    for k in range(r.integers(1, 7)):
        at(y, bp(noise(0.012), 1500, 7000)*dec(0.012, 0.003), t0, r.uniform(0.3, 0.8)); t0 += r.uniform(0.02, 0.09)
    t0 += r.uniform(0.3, 2.0)
save('computer_running', room(y, 0.3, 0.2), 0.55, loop=True)

d = 4; y = np.zeros(int(d*SR))
at(y, beep(1000, 0.09, 'sq')*0.5, 0.05)                                  # POST beep
spin = np.linspace(0, 1, int(2.5*SR))**0.7; L = len(spin)/SR
at(y, np.sin(2*np.pi*np.cumsum(60 + 220*spin)/SR)*0.08*spin, 0.3)        # drive spinning up
at(y, bp(noise(L), 200, 3000)*0.25*spin, 0.3)                            # fan coming up
for k in range(8): at(y, bp(noise(0.012), 1500, 7000)*dec(0.012, 0.003), 1.5 + k*0.11 + (k % 3)*0.03, 0.6)
at(y, bp(noise(d-2.8), 200, 3000)*0.25, 2.8)
save('computer_boot', room(y, 0.3, 0.2), 0.7)

d = 3; y = np.zeros(int(d*SR))
for k in range(3): at(y, beep(1250, 0.32, 'sin')*0.7, 0.1 + k*0.55)
save('appliance_microwave_done', room(y, 0.4, 0.25), 0.6)

d = 2.6; y = np.zeros(int(d*SR))
for i, f in enumerate([1046, 1318, 1568, 2093]): at(y, beep(f, 0.09, 'sin')*0.5, 0.1 + i*0.12)
at(y, beep(1568, 0.6, 'sin', 0.002, 0.4)*0.5, 0.65)
save('appliance_rice_cooker_tune', room(y, 0.3, 0.2), 0.6)

# ---------- SCREENS ----------
d = 4; y = np.zeros(int(d*SR))
at(y, lp(noise(0.5), 180)*dec(0.5, 0.12)*2 + harm(50, 0.5, [1, .7, .5])*dec(0.5, 0.15)*1.5, 0.05)   # degauss "thoomp"
wh = sine(15734, d-0.3)*0.05; static = bp(noise(d-0.3), 1500, 9000)*0.25*np.exp(-T(d-0.3)/0.6)
at(y, wh + static + buzz(60, d-0.3, 20, 1.5)*0.05, 0.3)
save('tv_crt_on', y, 0.8)

D = 6.6
x = bp(noise(D), 300, 11000)*0.7 + hp(noise(D), 6000)*0.2 + buzz(60, D, 30, 1.3)*0.08*np.sign(np.sin(2*np.pi*30*T(D)))*0.5
save('tv_static', x, 0.5, loop=True)

d = 2.5; y = np.zeros(int(d*SR))
at(y, bp(noise(0.08), 200, 3000)*dec(0.08, 0.03), 0.05, 1.0)
whine = np.sin(2*np.pi*np.cumsum(np.linspace(15734, 9000, int(1.5*SR)))/SR)*np.linspace(0.06, 0, int(1.5*SR)); at(y, whine, 0.05)
at(y, lp(noise(0.3), 400)*dec(0.3, 0.05)*0.5, 0.06)
for k in range(5): at(y, hp(noise(0.004), 3000)*0.3, 0.3 + k*0.17 + rng.uniform(0, 0.1))   # glass ticking as it cools
save('tv_crt_off', y, 0.7)

D = 6.6
x = buzz(60, D, 30, 1.4)*0.15 + sine(15734, D)*0.02 + bp(noise(D), 100, 400)*0.05
# a muffled TV programme through the wall: tones and voice-like bands, no words
y = np.zeros(int(D*SR)); r = np.random.default_rng(21); t0 = 0
while t0 < D-0.5:
    L = r.uniform(0.08, 0.25); f = r.uniform(110, 220)
    at(y, harm(f, L, [1, .7, .5, .4, .3, .2])*env(int(L*SR), 0.02, 0.05), t0, r.uniform(0.2, 0.5)); t0 += L + (r.uniform(0.2, 0.6) if r.random() < 0.2 else 0.02)
save('tv_through_wall', lp(x*0.5 + bp(y, 200, 1200), 1500), 0.5, loop=True)

# ---------- ALARMS AND BEEPERS ----------
d = 6; y = np.zeros(int(d*SR))
for g in range(5):
    for k in range(4): at(y, beep(4096, 0.06, 'sq')*0.5, 0.1 + g*1.0 + k*0.12)
save('alarm_clock_digital', y, 0.6)

d = 2; y = np.zeros(int(d*SR))
at(y, beep(4096, 0.04, 'sq')*0.5, 0.05); at(y, beep(4096, 0.04, 'sq')*0.5, 0.15)
save('watch_beep', y, 0.5)

d = 3; y = np.zeros(int(d*SR))
at(y, (beep(3200, 0.04, 'sq') + beep(3330, 0.04, 'sq'))*0.4, 0.2)
save('smoke_alarm_chirp', room(y, 0.6, 0.4), 0.6)

d = 4; y = np.zeros(int(d*SR))
for rep in range(2):
    for k in range(12): f = 1400 if k % 2 else 1100; at(y, beep(f, 0.04, 'sin')*0.5, 0.1 + rep*1.8 + k*0.04)
save('phone_ring_electronic', room(y, 0.3, 0.2), 0.6)

d = 1.5; y = np.zeros(int(d*SR))
at(y, beep(2637, 0.07, 'sin')*0.6, 0.05); at(y, beep(3520, 0.12, 'sin', 0.002, 0.08)*0.6, 0.14)
save('phone_message', y, 0.6)

d = 3; y = np.zeros(int(d*SR))
for k in range(3): at(y, beep(2800, 0.15, 'sq')*0.5, 0.1 + k*0.3)
save('pager_beep', y, 0.5)

d = 3.0; y = np.zeros(int(d*SR))
at(y, buzz(150, 1.2, 50, 0.6)*env(int(1.2*SR), 0.01, 0.02)*0.5, 0.1)
save('intercom_buzzer', lp(y, 5000), 0.6)

# ---------- SHOPS, STATION, STREET ----------
def bell(f, d, tau=0.8):   # an electronic chime note: a sine with a few inharmonic partials
    return (sine(f, d) + 0.3*sine(f*2.01, d)*dec(d, tau/3) + 0.15*sine(f*3.02, d)*dec(d, tau/5))*dec(d, tau)
d = 2.5; y = np.zeros(int(d*SR))
at(y, bell(988, 1.5, 0.5)*0.6, 0.05); at(y, bell(784, 2.0, 0.6)*0.6, 0.45)
save('shop_door_chime', room(y, 0.4, 0.25), 0.6)

d = 4; y = np.zeros(int(d*SR))
for i, (f, t0) in enumerate([(659, 0), (784, .25), (988, .5), (880, .75), (784, 1.1), (659, 1.35), (587, 1.6), (659, 1.95)]): at(y, bell(f, 1.6, 0.6)*0.5, 0.1 + t0)
save('shop_door_melody', room(y, 0.4, 0.25), 0.6)

d = 1.2; y = np.zeros(int(d*SR))
at(y, beep(2500, 0.09, 'sin')*0.6, 0.05)
save('shop_barcode_beep', y, 0.5)

d = 2.5; y = np.zeros(int(d*SR))
for k in range(4): at(y, beep(1800, 0.05, 'sq')*0.4, 0.05 + k*0.13)
at(y, lp(noise(0.25), 1200)*dec(0.25, 0.1)*0.7 + bp(noise(0.25), 2000, 6000)*dec(0.25, 0.05)*0.3, 0.7)   # drawer slides out
at(y, bell(2793, 0.8, 0.3)*0.4, 0.72)                                                                         # little ding
save('shop_till', room(y, 0.3, 0.2), 0.7)

d = 4; y = np.zeros(int(d*SR))
for k, f in enumerate([1200, 1200, 1500]): at(y, beep(f, 0.05, 'sq')*0.4, 0.1 + k*0.35)
L = 1.2; motor = (harm(70, L, [1, .7, .5, .4, .3])*0.2 + bp(noise(L), 1500, 6000)*0.15)*(1 + 0.6*np.sign(np.sin(2*np.pi*18*T(L))))
at(y, motor*env(int(L*SR), 0.02, 0.05), 1.3); at(y, bp(noise(0.06), 400, 3000)*dec(0.06, 0.015), 2.6, 0.8)
save('station_ticket_machine', room(y, 0.5, 0.25), 0.7)

d = 6; y = np.zeros(int(d*SR))
for i, (f, t0) in enumerate([(523, 0), (659, .3), (784, .6), (1046, .9), (880, 1.35), (784, 1.65), (880, 1.95), (1046, 2.25)]): at(y, bell(f, 2.2, 0.9)*0.5, 0.1 + t0)
save('station_chime', room(y, 1.5, 0.45, 2500), 0.6)

d = 6.2; y = np.zeros(int(d*SR))
for k in range(int(6.2/0.35) + 1): f = 740 if k % 2 else 880; at(y, (bell(f, 0.5, 0.25) + 0.5*buzz(f, 0.5, 8, 1.5)*dec(0.5, 0.1))*0.5, 0.1 + k*0.35)
save('railway_crossing_bell', room(y, 1.0, 0.3), 0.6, loop=True)

d = 4; y = np.zeros(int(d*SR))
for k in range(int(3.8/0.25)): at(y, beep(2000 if k % 4 < 2 else 1700, 0.05, 'sin')*0.5, 0.1 + k*0.25)
save('crossing_signal_beep', room(y, 1.2, 0.3), 0.5)

d = 3; y = np.zeros(int(d*SR)); at(y, bell(1318, 2.5, 0.9)*0.7, 0.1)
save('lift_ding', room(y, 0.4, 0.3), 0.6)

D = 8; tt = T(D)
x = harm(55, D, [1, .5, .3])*0.25 + bp(noise(D), 100, 800)*0.15*(1 + 0.2*np.sin(2*np.pi*0.7*tt)) + sine(420, D)*0.02
save('lift_moving_hum', x, 0.5, loop=True)

# ---------- ARCADE ----------
D = 10.2; y = np.zeros(int(D*SR)); notes = [0, 3, 7, 10, 12, 10, 7, 3, 5, 8, 12, 15, 12, 8, 5, 3]
for k in range(int(D/0.15)):
    n = notes[k % 16] + (0 if (k//16) % 2 == 0 else -2); f = 220*2**(n/12)
    at(y, beep(f*2, 0.12, 'sq')*0.25, k*0.15); 
    if k % 2 == 0: at(y, beep(f/2, 0.25, 'sq')*0.2, k*0.15)
for k in range(10): at(y, np.sin(2*np.pi*np.cumsum(np.linspace(1500, 300, int(0.25*SR)))/SR)*0.2*dec(0.25, 0.1), rng.uniform(0, D-0.3))
save('arcade_attract_loop', room(y, 0.5, 0.3), 0.55, loop=True)

d = 3; y = np.zeros(int(d*SR))
for i, n in enumerate([0, 4, 7, 12, 7, 12, 16, 19, 24]): at(y, beep(523*2**(n/12), 0.09, 'sq')*0.3, 0.05 + i*0.07)
at(y, beep(1046*2, 0.8, 'sq', 0.002, 0.5)*0.25, 0.7)
save('arcade_coin_win', y, 0.6)

d = 3.5; y = np.zeros(int(d*SR))
for i, n in enumerate([7, 7, 4, 7, 9, 7, 4, 2, 4, 7, 4, 0]): at(y, (beep(523*2**(n/12), 0.2, 'sin') + beep(523*2**(n/12)*2, 0.2, 'sin')*0.3)*0.4, 0.05 + i*0.25)
save('crane_game_tune', room(y, 0.3, 0.2), 0.6)

# ---------- RADIO, CAR ELECTRICS, SIREN ----------
d = 6; tt = T(d)
st = bp(noise(d), 800, 7000)*0.5; sweep = np.sin(2*np.pi*np.cumsum(300 + 2500*np.abs(np.sin(2*np.pi*0.25*tt)))/SR)*0.1
gate = 0.5 + 0.5*np.abs(np.sin(2*np.pi*0.4*tt))**4
carrier = harm(180, d, [1, .5, .3])*0.25*np.maximum(0, np.sin(2*np.pi*0.18*tt - 1))**6
save('radio_tuning', st*gate*0.6 + sweep + carrier, 0.6)

d = 4; y = np.zeros(int(d*SR))
for k in range(8):
    clk = bp(noise(0.01), 1500, 6000)*dec(0.01, 0.002) + sine(1800 if k % 2 == 0 else 1400, 0.01)*0.5*dec(0.01, 0.004)
    at(y, clk, 0.1 + k*0.42, 0.8)
save('car_indicator', room(y, 0.15, 0.2, 5000), 0.6)

d = 4; y = np.zeros(int(d*SR))
for k in range(5): at(y, bell(1760, 0.6, 0.15)*0.5, 0.1 + k*0.7)
save('car_key_reminder_chime', room(y, 0.15, 0.2), 0.5)

d = 8; tt = T(d)
f = 650 + 650*(0.5 - 0.5*np.cos(2*np.pi*tt/4))
x = np.sin(2*np.pi*np.cumsum(f)/SR); x = lp(np.tanh(x*2.5) + 0.3*np.sign(x), 4000)
save('siren_wail', x, 0.3, loop=True)
d = 4; tt = T(d)
f = 700 + 700*((tt*4.5) % 1)
x = np.sin(2*np.pi*np.cumsum(f)/SR); x = lp(np.tanh(x*2.5) + 0.3*np.sign(x), 4000)
save('siren_yelp', x, 0.3)

# ---------- UI ----------
y = np.zeros(int(0.15*SR)); at(y, beep(1800, 0.03, 'sin', 0.001, 0.02), 0.01); save('ui_tap', y, 0.4)
y = np.zeros(int(0.3*SR)); at(y, beep(1046, 0.06, 'sin'), 0); at(y, beep(1568, 0.1, 'sin', 0.002, 0.07), 0.06); save('ui_open', y, 0.45)
y = np.zeros(int(0.3*SR)); at(y, beep(1568, 0.06, 'sin'), 0); at(y, beep(1046, 0.1, 'sin', 0.002, 0.07), 0.06); save('ui_close', y, 0.45)
y = np.zeros(int(0.8*SR)); [at(y, bell(f, 0.6, 0.25)*0.5, t0) for f, t0 in [(1318, 0), (1760, 0.08), (2637, 0.16)]]; save('ui_buy', y, 0.5)
y = np.zeros(int(0.5*SR)); at(y, hp(noise(0.02), 2000)*dec(0.02, 0.004), 0.02); at(y, bp(noise(0.05), 800, 5000)*dec(0.05, 0.012), 0.11, 0.8); save('camera_shutter_digital', y, 0.6)

# ---------- UNEASY ----------
D = 10.6; tt = T(D)
x = harm(37, D, [1, .6, .4, .3, .2])*0.5 + harm(37.6, D, [1, .5, .3])*0.4 + sine(74*1.414, D)*0.04*wobble(D, 0.3, 0.8, 30)
x += bp(noise(D), 300, 900)*0.03*wobble(D, 0.5, 0.9, 31)
save('wrong_building_drone', lp(x, 900), 0.6, loop=True)

# ---------- loop versions the game uses ----------
D = 6.6; comp = harm(50, D, [1, .6, .4, .3, .2, .15, .1])*0.5 + lp(noise(D), 300)*0.15 + bp(noise(D), 400, 2000)*0.02
save('fridge_hum', room(comp*wobble(D, 2, 0.05, 40), 0.4, 0.2), 0.5, loop=True)
D = 6.6; save('lamp_buzz', room(buzz(100, D, 50, 1.4)*0.6 + harm(50, D, [1])*0.3, 0.8, 0.35, 2000), 0.5, loop=True)
D = 6.6; y = np.zeros(int(D*SR))
for k in range(int(D/0.25) + 1): at(y, beep(2000 if k % 4 < 2 else 1700, 0.05, 'sin')*0.5, k*0.25)
save('crossing_signal_loop', room(y, 1.2, 0.3), 0.5, loop=True)
d = 3.2; y = np.zeros(int(d*SR))
for i, f in enumerate([1175, 988, 784]): at(y, bell(f, 1.2, 0.4)*0.5, 0.05 + i*0.28)
at(y, bp(noise(0.7), 1500, 8000)*np.exp(-T(0.7)/0.25)*0.25, 1.0)
save('train_door_chime', room(y, 1.0, 0.35, 3000), 0.6)
d = 0.12; y = np.zeros(int(d*SR)); at(y, bp(noise(0.015), 1200, 6000)*dec(0.015, 0.003), 0.005); at(y, lp(noise(0.03), 600)*dec(0.03, 0.008)*0.6, 0.008)
save('relay_click', y, 0.6)
import json; json.dump(LOOPS, open(os.path.join(OUT, 'loops.json'), 'w'))
