"""Dựng bản nghe ngắn cho EV024 của vụ Máy Cũ.

Trong truyện, tệp gốc dài 25 phút và phần lớn là tiếng mưa. Bản nghe chỉ giữ lời
thoại và tiếng động có trong bản gỡ băng. Script ghi vị trí thật của từng dòng
(giây trong bản nghe) vào phần tử thứ năm của `lines` trong docs/EV024.json, nên
bấm mốc giờ của tệp gốc vẫn nhảy đúng chỗ.

    python scripts/am-thanh-may-cu.py
"""

import json
from pathlib import Path

import av
import numpy as np
import soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'anh-goc/case-005-may-cu/ghi-am'
DOC = ROOT / 'content/case-005-may-cu/docs/EV024.json'
OUT = ROOT / 'content/case-005-may-cu/audio/case-005-may-cu_EV024_01.mp3'
SR = 32000
rng = np.random.default_rng(24)


def gain(db):
    return 10 ** (db / 20)


def load(name):
    x, sr = sf.read(SOURCE / f'{name}.wav', always_2d=True)
    return resample_poly(x.mean(1), SR // 1000, sr // 1000) if sr % 1000 == 0 else resample_poly(x.mean(1), 320, 441)


def band(x, low, high):
    return sosfilt(butter(2, (low, high), 'bandpass', fs=SR, output='sos'), x)


def fade(x, seconds=0.05):
    n = min(int(seconds * SR), len(x) // 2)
    ramp = np.linspace(0, 1, n)
    x = x.copy()
    x[:n] *= ramp
    x[-n:] *= ramp[::-1]
    return x


def voice(name, db=-20, high=7000):
    """Cắt khoảng lặng hai đầu rồi đưa mọi giọng về cùng độ to."""
    x = load(name)
    loud = np.flatnonzero(np.abs(x) > 0.012)
    x = x[max(0, loud[0] - SR // 20): loud[-1] + SR // 8]
    x = band(x, 170, high)
    active = x[np.abs(x) > 0.02 * np.abs(x).max()]
    return fade(x * gain(db) / np.sqrt((active**2).mean()), 0.02)


def effect(name, start=0.0, end=None, db=-24, high=7000):
    x = load(name)[int(start * SR): None if end is None else int(end * SR)]
    x = band(x, 60, high)
    return fade(x * gain(db) / np.sqrt((x**2).mean()), 0.15)


def drips(seconds):
    x = np.zeros(int(seconds * SR))
    for at in np.arange(0.4, seconds - 0.4, 0.8):
        t = np.arange(int(0.12 * SR)) / SR
        pitch = rng.uniform(700, 1100)
        i = int((at + rng.uniform(-0.12, 0.12)) * SR)
        x[i: i + len(t)] += 0.10 * np.sin(2 * np.pi * (pitch + 2500 * t) * t) * np.exp(-t * 38)
    crackle = rng.standard_normal(len(x)) * (rng.random(len(x)) > 0.9985) * 0.10
    return x + band(crackle, 400, 5000)


class Tape:
    def __init__(self):
        self.now = 0.0
        self.parts = []
        self.marks = {}
        self.scenes = []

    def put(self, sound, gap=0.0, mark=None, advance=True):
        at = self.now + gap
        self.parts.append((at, sound))
        if mark:
            self.marks[mark] = at
        if advance:
            self.now = at + len(sound) / SR

    def wait(self, seconds, mark=None):
        if mark:
            self.marks[mark] = self.now
        self.now += seconds

    def scene(self, bed):
        """Đổi cảnh: tiếng nền chìm xuống rồi lên lại, báo có đoạn bị cắt."""
        if self.scenes:
            self.now += 0.7
        self.scenes.append((self.now, bed))
        self.now += 0.7


tape = Tape()
tape.scene('nen-mua-ngoai')
tape.marks['00:00'] = 0.0
tape.wait(0.8)
tape.put(voice('01-thu'), mark='00:06')
tape.put(voice('02-thu'), 0.9, '00:14')
tape.put(voice('03-thu'), 1.2, '00:31')
tape.put(effect('khoa-keo-giay', 0, 1.6, -27), 0.6, '00:40')

tape.scene('nen-mua-ngoai')
start = tape.now
tape.put(effect('xe-toi', 0, 8, -22), mark='03:10', advance=False)
tape.now = start + 6.4
tape.put(voice('04-thu', -19), mark='03:22')
tape.put(voice('05-le', -19), 0.4, '03:30')
tape.put(voice('06-thu'), 0.5, '03:41')
tape.put(effect('dong-cua-xe', 0.75, 1.25, -30, 500), 0.4, '03:52')

tape.scene('nen-mua-ngoai')
tape.put(voice('07-thu'), mark='04:10')
tape.put(voice('08-le'), 0.4, '04:19')

tape.scene('nen-mua-ngoai')
tape.put(effect('khoa-keo-giay', 0, 5.7, -25), mark='05:20')
tape.put(voice('09-le'), 0.5, '05:41')
tape.put(voice('10-thu'), 0.5, '05:46')
tape.wait(2.6, '05:50')
tape.put(voice('11-le'), mark='06:40')
tape.put(voice('12-thu'), 0.5, '06:48')
tape.put(voice('13-le'), 0.3, '06:53')
start = tape.now + 0.2
tape.put(effect('dong-cua-xe', 0, 9, -22), 0.2, '07:05', advance=False)
tape.now = start + 1.6
tape.put(voice('14-thu', -25, 2600), mark='07:12')
tape.now = start + 7.2

tape.scene('nen-trong-xe')
tape.put(voice('15-toan'), mark='09:30')
tape.put(voice('16-le'), 0.8, '09:36')
tape.put(voice('17-toan'), 0.9, '09:44')
tape.put(voice('18-le'), 0.5, '09:49')

tape.scene('nen-trong-xe')
tape.put(voice('19-toan'), mark='14:20')
tape.put(voice('20-le'), 0.7, '14:29')
tape.put(voice('21-le', -21), 0.9, '14:35')
tape.wait(2.4, '14:41')

tape.scene('nen-trong-xe')
start = tape.now
tape.put(effect('qua-cau', 2.5, 10, -21), mark='20:10', advance=False)
tape.now = start + 4.6
tape.put(voice('22-toan', -21), mark='20:31')
tape.wait(1.2)

tape.scene('nen-mua-ngoai')
tape.put(drips(4), mark='24:46')
tape.marks['25:00'] = tape.now
tape.now += 0.8

total = int(tape.now * SR)
mix = np.zeros(total + SR * 10)
edges = [at for at, _ in tape.scenes] + [tape.now]
for index, (at, name) in enumerate(tape.scenes):
    # Cảnh cuối chỉ còn nước nhỏ giọt, tiếng mưa rất xa.
    level = -46 if index == len(tape.scenes) - 1 else -33
    length = int((edges[index + 1] - at) * SR)
    source = load(name)
    offset = (index * 7 * SR) % max(1, len(source) - length)
    bed = band(source[offset: offset + length], 80, 6000)
    i = int(at * SR)
    mix[i: i + length] += fade(bed * gain(level) / np.sqrt((bed**2).mean()), 0.45)
for at, sound in tape.parts:
    i = int(at * SR)
    mix[i: i + len(sound)] += sound
mix = mix[:total]
mix = np.tanh(mix * 1.6) / 1.6
mix *= gain(-1.5) / np.abs(mix).max()

doc = json.loads(DOC.read_text(encoding='utf-8'))
record = doc['data']['m']
times = [line[0] for line in record['lines']]
assert sorted(times) == sorted(tape.marks), set(times) ^ set(tape.marks)
record['lines'] = [
    [*(line + [''])[:4], round(tape.marks[line[0]], 1)] for line in record['lines']
]
record['clipNote'] = 'Bản nghe đã cắt các đoạn chỉ có tiếng mưa. Mốc giờ bên dưới là của tệp gốc, bấm vào để nghe đúng chỗ.'
DOC.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

OUT.parent.mkdir(parents=True, exist_ok=True)
with av.open(str(OUT), 'w', format='mp3') as box:
    stream = box.add_stream('libmp3lame', rate=SR, layout='mono')
    stream.bit_rate = 64000
    pcm = (mix * 32767).astype(np.int16)[None, :]
    frame = av.AudioFrame.from_ndarray(pcm, format='s16', layout='mono')
    frame.sample_rate = SR
    fifo = av.AudioFifo()
    fifo.write(frame)
    while (piece := fifo.read(1152, partial=True)) is not None:
        for packet in stream.encode(piece):
            box.mux(packet)
    for packet in stream.encode(None):
        box.mux(packet)
print(f'{tape.now:.1f} giây, {OUT.stat().st_size / 1024:.0f} KB')
