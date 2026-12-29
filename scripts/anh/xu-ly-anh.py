"""Xử lý ảnh vụ án cho giống ảnh chụp bằng máy thật.

Ảnh tạo bằng AI thường nét đều từ giữa ra mép, sạch nhiễu, màu rực và vùng tối
quá trong. Script này thêm lại dấu vết của ống kính, cảm biến và nén ảnh. Nó
không vẽ thêm hay xóa chi tiết nào, nên manh mối trong ảnh giữ nguyên.

Bản gốc được chép một lần vào anh-goc/truoc-xu-ly/ và mọi lần chạy đều đọc từ
đó, nên chạy lại không chồng nhiễu. Thay ảnh mới: xóa bản cũ trong thư mục ấy.

    python scripts/anh/xu-ly-anh.py            # xử lý hết
    python scripts/anh/xu-ly-anh.py EV004      # chỉ ảnh có tên chứa EV004
    python scripts/anh/xu-ly-anh.py --goc      # trả lại bản gốc
"""

import io
import shutil
import sys
import zlib
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
ORIGINALS = ROOT / 'anh-goc' / 'truoc-xu-ly'

# Loại máy chụp ra từng ảnh. Không ghi ở đây thì suy từ tên file.
CAMERAS = {
    '001_EV004': 'cctv',
    '001_EV019': 'phone_day',
    '001_EV020': 'phone_night',
    '001_EV023': 'phone_night',
    '002_EV010': 'cctv',
    '002_EV011': 'phone_night',
    '003_EV003': 'phone_night',
    '003_EV011': None,  # đã là ảnh cũ ố màu
    '003_EV012': 'cctv',
    '003_NV01': None,  # đã là ảnh thẻ cũ
    '004_EV024': 'phone_night',
    '004_EV026': 'cctv',
    '004_EV030': 'cctv',
    '004_EV033': 'phone_night',
    '005_EV009': None,  # đã là ảnh webcam mờ
    '005_EV023': 'cctv',
}


def camera_for(path: Path):
    case, rest = path.stem.split('-')[1], path.stem.split('_', 1)[1]
    key = f"{case}_{rest.split('_')[0]}"
    if key in CAMERAS:
        return CAMERAS[key]
    if rest.startswith('NV'):
        return 'portrait'
    if rest.startswith('EV'):
        return 'phone_day'
    return 'film'


def blur(image: np.ndarray, sigma: float) -> np.ndarray:
    """Làm mờ Gauss bằng numpy; bộ lọc của Pillow không nhận ảnh số thực."""
    reach = max(1, int(sigma * 2.5 + 0.5))
    kernel = np.exp(-0.5 * (np.arange(-reach, reach + 1) / max(sigma, 1e-3)) ** 2).astype(np.float32)
    kernel /= kernel.sum()
    for axis in (0, 1):
        pad = [(0, 0)] * image.ndim
        pad[axis] = (reach, reach)
        padded = np.pad(image, pad, mode='edge')
        size = image.shape[axis]
        image = sum(k * np.take(padded, range(i, i + size), axis=axis) for i, k in enumerate(kernel))
    return image


def saturate(image, amount):
    grey = (image @ np.array([0.2126, 0.7152, 0.0722], np.float32))[..., None]
    return grey + (image - grey) * amount


def radius_map(h, w):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    return np.sqrt(((x / w - 0.5) * 2) ** 2 + ((y / h - 0.5) * 2) ** 2) / 1.4142


def shift_scale(channel, scale):
    """Phóng một kênh màu quanh tâm: viền tím và xanh ở rìa ống kính."""
    h, w = channel.shape
    dx, dy = w * (1 - 1 / scale) / 2, h * (1 - 1 / scale) / 2
    source = Image.fromarray(channel.astype(np.float32), 'F')
    return np.asarray(source.transform((w, h), Image.AFFINE, (1 / scale, 0, dx, 0, 1 / scale, dy), Image.BICUBIC))


def grain(rng, h, w, size):
    """Nhiễu có kích thước hạt, đơn vị là độ lệch chuẩn 1."""
    small = rng.standard_normal((int(h / size) + 2, int(w / size) + 2)).astype(np.float32)
    big = np.asarray(Image.fromarray(small, 'F').resize((w, h), Image.BICUBIC))
    return big / big.std()


# soft: độ mềm ống kính; edge: mờ thêm ở rìa; luma/chroma: nhiễu; sat: độ đậm màu;
# lift: vùng tối bị nâng; roll: vùng sáng cháy; vig: tối góc; cast: ám màu R, G, B.
LOOKS = {
    'portrait': dict(soft=0.65, edge=0.8, luma=0.015, chroma=0.007, size=1.5, sat=0.84, lift=0.022, roll=0.07, vig=0.10, ca=1.0006, cast=(1.012, 1.0, 0.965), q=84),
    'phone_day': dict(soft=0.65, edge=1.2, luma=0.015, chroma=0.008, size=1.4, sat=0.80, lift=0.016, roll=0.10, vig=0.14, ca=1.0010, cast=(1.0, 1.0, 0.975), q=80),
    'phone_night': dict(soft=0.8, edge=1.4, luma=0.021, chroma=0.011, size=1.8, sat=0.78, lift=0.030, roll=0.10, vig=0.20, ca=1.0013, cast=(1.02, 1.0, 0.94), q=74),
    'film': dict(soft=0.6, edge=1.6, luma=0.018, chroma=0.005, size=1.9, sat=0.74, lift=0.020, roll=0.09, vig=0.18, ca=1.0010, cast=(1.0, 1.005, 0.985), q=85),
}


def photograph(image, look, rng):
    h, w, _ = image.shape
    unit = max(h, w) / 1500
    r = radius_map(h, w)[..., None]
    soft = blur(image, look['soft'] * unit)
    out = soft + (blur(image, (look['soft'] + look['edge'] * 1.6) * unit) - soft) * np.clip(r * 1.5 - 0.55, 0, 1)
    # Quầng sáng quanh chỗ cháy sáng.
    glow = np.repeat(np.repeat(blur(np.clip(image[::4, ::4] - 0.72, 0, 1), 4 * unit), 4, axis=0), 4, axis=1)[:h, :w]
    glow = blur(glow, 2)
    out = out + glow * 0.35
    out = np.stack([shift_scale(out[..., 0], look['ca']), out[..., 1], shift_scale(out[..., 2], 1 / look['ca'])], axis=-1)
    out = saturate(out, look['sat']) * np.array(look['cast'], np.float32)
    # Lá cây của ảnh AI quá xanh: kéo riêng phần xanh lá về ô liu.
    green = np.clip(out[..., 1] - np.maximum(out[..., 0], out[..., 2]), 0, 1)
    out[..., 1] -= green * 0.30
    out[..., 0] += green * 0.10
    out = out * (1 - look['vig'] * r ** 2.4)
    out = look['lift'] + out * (1 - look['lift'])
    out = np.where(out > 0.75, 0.75 + (out - 0.75) * (1 + look['roll'] * 2), out)
    # Nhiễu cảm biến rõ nhất ở vùng tối và trung tính, gần như mất ở vùng cháy.
    light = np.clip(out.mean(axis=-1, keepdims=True), 0, 1)
    weight = 0.45 + 0.75 * np.sqrt(light) * (1 - light) * 2
    size = look['size'] * unit
    out = out + grain(rng, h, w, size)[..., None] * look['luma'] * weight
    for c in (0, 2):
        out[..., c] += grain(rng, h, w, size * 2.6) * look['chroma'] * weight[..., 0]
    return out


def surveillance(image, rng):
    """Đầu ghi camera: khung nhỏ, sắc giả, nhiễu, rồi khối nén."""
    h, w, _ = image.shape
    small_w = 800
    small_h = round(h * small_w / w)
    small = Image.fromarray((np.clip(image, 0, 1) * 255).astype(np.uint8)).resize((small_w, small_h), Image.BOX)
    small = small.filter(ImageFilter.UnsharpMask(1.6, 90, 2))
    s = np.asarray(small, np.float32) / 255
    s = saturate(s, 0.82) * np.array((0.97, 1.02, 0.98), np.float32)
    s = 0.045 + s * 0.93
    light = s.mean(axis=-1, keepdims=True)
    s += grain(rng, small_h, small_w, 1.0)[..., None] * 0.030 * (1.2 - light)
    for c in (0, 2):
        s[..., c] += grain(rng, small_h, small_w, 3.0) * 0.012
    buffer = io.BytesIO()
    Image.fromarray((np.clip(s, 0, 1) * 255).astype(np.uint8)).save(buffer, 'JPEG', quality=38, subsampling=0)
    return np.asarray(Image.open(buffer).convert('RGB').resize((w, h), Image.BILINEAR), np.float32) / 255


def process(path: Path):
    original = ORIGINALS / path.parent.parent.name / path.name
    if not original.exists():
        original.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(path, original)
    camera = camera_for(path)
    if camera is None:
        return 'giữ nguyên'
    rng = np.random.default_rng(zlib.crc32(path.name.encode()))
    image = np.asarray(Image.open(original).convert('RGB'), np.float32) / 255
    if camera == 'cctv':
        out, quality = surveillance(image, rng), 80
    else:
        # Mỗi tấm lệch phơi sáng một chút, như chụp vào những ngày khác nhau.
        exposure = 1 + rng.uniform(-0.05, 0.04)
        out, quality = photograph(image * exposure, LOOKS[camera], rng), LOOKS[camera]['q']
    result = Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8))
    # Các file .png của vụ án vốn đã chứa dữ liệu JPEG; giữ tên để không phải sửa tài liệu.
    result.save(path, 'JPEG', quality=quality, subsampling=2, optimize=True)
    return camera


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    args = sys.argv[1:]
    restore = '--goc' in args
    wanted = [arg for arg in args if not arg.startswith('--')]
    paths = [
        path
        for path in sorted((ROOT / 'content').glob('case-0*/images/case-*'))
        if not wanted or any(name in path.name for name in wanted)
    ]
    if restore:
        for path in paths:
            original = ORIGINALS / path.parent.parent.name / path.name
            if original.exists():
                shutil.copy2(original, path)
        return
    # Mỗi ảnh độc lập với nhau; 4 tiến trình là đủ nhanh mà máy vẫn dùng được.
    with ProcessPoolExecutor(max_workers=4) as pool:
        for path, camera in zip(paths, pool.map(process, paths)):
            print(f'{path.name}: {camera}')


if __name__ == '__main__':
    main()
