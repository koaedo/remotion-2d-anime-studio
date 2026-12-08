#!/usr/bin/env python3
"""
이상한 하루 EP.01 — 오늘을 반품하러 왔습니다 (V2 고도화 사운드 파이프라인)
- edge-tts 한국어 음성(공간감/치찰음 EQ 정돈)
- Rosenberg 성대 글로탈 펄스 + 3중 포먼트 필터 기반 아기 고양이 울음소리 합성
- 다층 Foley(빗소리, 금속 셔터, 충격 붐) + FM 일렉트릭 피아노/첼레스타 BGM 합성
- 30fps 립싱크 엔벨로프(audioGeneratedData.ts) 추출
"""

import asyncio
import json
import math
import subprocess
import tempfile
import wave
from pathlib import Path

import edge_tts
import numpy as np
from scipy import signal

ROOT_DIR = Path(__file__).resolve().parent.parent
VOICES_DIR = ROOT_DIR / "public" / "ep01" / "voices"
SFX_DIR = ROOT_DIR / "public" / "ep01" / "sfx"
OUT_TS = ROOT_DIR / "src" / "ep01" / "config" / "audioGeneratedData.ts"

SAMPLE_RATE = 44100
FPS = 30

TTS_CUES = [
    {"id": "s01_minsu_01", "speaker": "minsu", "text": "저기요! 방금 보낸 카톡도 환불되나요?!", "voice": "ko-KR-InJoonNeural", "rate": "+12%", "pitch": "+6Hz"},
    {"id": "s02_clerk_01", "speaker": "clerk", "text": "시간을 반품하시려고요?", "voice": "ko-KR-SunHiNeural", "rate": "-4%", "pitch": "-7Hz"},
    {"id": "s02_minsu_01", "speaker": "minsu", "text": "네? 시간도 반품이 돼요?", "voice": "ko-KR-InJoonNeural", "rate": "+6%", "pitch": "+5Hz"},
    {"id": "s02_clerk_02", "speaker": "clerk", "text": "최근 15분까지 가능합니다.", "voice": "ko-KR-SunHiNeural", "rate": "-4%", "pitch": "-7Hz"},
    {"id": "s03_minsu_01", "speaker": "minsu", "text": "아아악! 친구한테 보내려던 건데!!", "voice": "ko-KR-InJoonNeural", "rate": "+14%", "pitch": "+12Hz"},
    {"id": "s04_minsu_01", "speaker": "minsu", "text": "제발 15분 전으로 돌려주세요!", "voice": "ko-KR-InJoonNeural", "rate": "+10%", "pitch": "+6Hz"},
    {"id": "s04_clerk_01", "speaker": "clerk", "text": "가능합니다. 다만 조건이 하나 있어요.", "voice": "ko-KR-SunHiNeural", "rate": "-4%", "pitch": "-7Hz"},
    {"id": "s04_minsu_02", "speaker": "minsu", "text": "뭔데요?", "voice": "ko-KR-InJoonNeural", "rate": "+4%", "pitch": "+3Hz"},
    {"id": "s04_clerk_02", "speaker": "clerk", "text": "그동안 얻은 것은 전부 반납하셔야 합니다.", "voice": "ko-KR-SunHiNeural", "rate": "-4%", "pitch": "-7Hz"},
    {"id": "s05_clerk_01", "speaker": "clerk", "text": "커피 한 모금, 적립 포인트 20점, 그리고…", "voice": "ko-KR-SunHiNeural", "rate": "-4%", "pitch": "-7Hz"},
    {"id": "s05_minsu_01", "speaker": "minsu", "text": "포인트까지 뺏어요?", "voice": "ko-KR-InJoonNeural", "rate": "+8%", "pitch": "+6Hz"},
    {"id": "s05_clerk_02", "speaker": "clerk", "text": "네. 감정은 환불 대상이 아니고요.", "voice": "ko-KR-SunHiNeural", "rate": "-4%", "pitch": "-7Hz"},
    {"id": "s06_clerk_01", "speaker": "clerk", "text": "저 고양이도 반납하셔야겠네요.", "voice": "ko-KR-SunHiNeural", "rate": "-4%", "pitch": "-7Hz"},
    {"id": "s06_minsu_01", "speaker": "minsu", "text": "얘요? 왜요?", "voice": "ko-KR-InJoonNeural", "rate": "+8%", "pitch": "+6Hz"},
    {"id": "s06_clerk_02", "speaker": "clerk", "text": "7분 전에 골목에서 구조하셨죠?", "voice": "ko-KR-SunHiNeural", "rate": "-4%", "pitch": "-7Hz"},
    {"id": "s06_minsu_02", "speaker": "minsu", "text": "그건 맞는데…", "voice": "ko-KR-InJoonNeural", "rate": "-6%", "pitch": "-3Hz"},
    {"id": "s07_clerk_01", "speaker": "clerk", "text": "시간을 되돌리면 저 아이도 다시 그 골목에 있게 됩니다.", "voice": "ko-KR-SunHiNeural", "rate": "-4%", "pitch": "-7Hz"},
    {"id": "s08_minsu_01", "speaker": "minsu", "text": "오늘 좀 망한 날이긴 한데…", "voice": "ko-KR-InJoonNeural", "rate": "-5%", "pitch": "-2Hz"},
    {"id": "s08_minsu_02", "speaker": "minsu", "text": "그래도 널 만난 것까지 없던 일로 하긴 싫다.", "voice": "ko-KR-InJoonNeural", "rate": "-4%", "pitch": "-1Hz"},
    {"id": "s08_minsu_03", "speaker": "minsu", "text": "환불 안 할게요.", "voice": "ko-KR-InJoonNeural", "rate": "-2%", "pitch": "+0Hz"},
    {"id": "s09_minsu_01", "speaker": "minsu", "text": "휴… 이제 진짜 끝났다.", "voice": "ko-KR-InJoonNeural", "rate": "-6%", "pitch": "-4Hz"},
    {"id": "s10_minsu_01", "speaker": "minsu", "text": "어…? 진짜요?", "voice": "ko-KR-InJoonNeural", "rate": "+4%", "pitch": "+5Hz"},
    {"id": "s11_minsu_01", "speaker": "minsu", "text": "저기요! 지금부터 15분 환불해 주세요!!", "voice": "ko-KR-InJoonNeural", "rate": "+14%", "pitch": "+10Hz"},
]


def add_room_reverb(audio: np.ndarray, decay_sec: float = 0.25, wet: float = 0.18, seed: int = 7) -> np.ndarray:
    """초기 반사음 + 지수 감쇠 임펄스 응답으로 자연스러운 공간 잔향을 부여한다."""
    ir_len = int(decay_sec * SAMPLE_RATE)
    rng = np.random.default_rng(seed)
    ir = rng.normal(0, 1, ir_len) * np.exp(-np.linspace(0, 5.5, ir_len))
    ir[0] = 1.0
    # 초기 반사 4개 추가
    for ms, gain in ((11, 0.45), (23, 0.35), (37, 0.25), (53, 0.16)):
        idx = int((ms / 1000.0) * SAMPLE_RATE)
        if idx < ir_len:
            ir[idx] += gain
    ir /= np.sqrt(np.sum(ir ** 2)) + 1e-8
    convolved = signal.fftconvolve(audio, ir, mode="full")[: len(audio)]
    return ((1.0 - wet) * audio + wet * convolved).astype(np.float32)


def save_wav_and_convert_mp3(audio: np.ndarray, out_mp3: Path, sr: int = SAMPLE_RATE) -> None:
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    peak = float(np.max(np.abs(audio))) if audio.size > 0 else 1.0
    if peak > 0.96:
        audio = audio * (0.92 / peak)
    pcm = np.clip(audio * 32767.0, -32768, 32767).astype(np.int16)

    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        tmp_path = Path(tmp.name)

    try:
        with wave.open(str(tmp_path), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sr)
            wf.writeframes(pcm.tobytes())

        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-i",
                str(tmp_path),
                "-codec:a",
                "libmp3lame",
                "-b:a",
                "192k",
                str(out_mp3),
            ],
            check=True,
        )
    finally:
        if tmp_path.exists():
            tmp_path.unlink()


def trim_silence_and_polish_tts(raw_mp3: Path, out_mp3: Path) -> None:
    """TTS 앞뒤 무음 트리밍 + 치찰음 완화 + 따뜻한 중저역 보정 + 노멀라이즈."""
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-i",
            str(raw_mp3),
            "-af",
            "silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.06:start_threshold=-45dB,areverse,highpass=f=85,equalizer=f=5800:t=q:w=1.5:g=-3.5,equalizer=f=240:t=q:w=1.2:g=1.8,loudnorm=I=-16:TP=-1.5:LRA=11",
            "-ar",
            str(SAMPLE_RATE),
            "-ac",
            "1",
            "-codec:a",
            "libmp3lame",
            "-b:a",
            "192k",
            str(out_mp3),
        ],
        check=True,
    )


async def synthesize_all_tts() -> None:
    VOICES_DIR.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(4)

    async def synth_one(cue: dict) -> None:
        out_path = VOICES_DIR / f"{cue['id']}.mp3"
        async with sem:
            with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as tmp:
                raw_path = Path(tmp.name)
            try:
                last_err = None
                for attempt in range(3):
                    try:
                        comm = edge_tts.Communicate(
                            cue["text"],
                            cue["voice"],
                            rate=cue["rate"],
                            pitch=cue["pitch"],
                        )
                        await comm.save(str(raw_path))
                        trim_silence_and_polish_tts(raw_path, out_path)
                        print(f"[TTS OK] {cue['id']}")
                        last_err = None
                        break
                    except Exception as exc:
                        last_err = exc
                        await asyncio.sleep(0.8 * (attempt + 1))
                if last_err is not None:
                    raise last_err
            finally:
                if raw_path.exists():
                    raw_path.unlink()

    await asyncio.gather(*(synth_one(c) for c in TTS_CUES))


def rosenberg_glottal_source(f0_curve: np.ndarray, sr: int = SAMPLE_RATE) -> np.ndarray:
    """Rosenberg 성대 펄스 트레인을 생성해 자연스러운 성대 배음을 만든다."""
    phase = np.cumsum(f0_curve / sr) % 1.0
    tp = 0.40
    tn = 0.16
    pulse = np.zeros_like(phase)
    m1 = phase < tp
    m2 = (phase >= tp) & (phase < tp + tn)
    pulse[m1] = 0.5 * (1.0 - np.cos(np.pi * phase[m1] / tp))
    pulse[m2] = np.cos(0.5 * np.pi * (phase[m2] - tp) / tn)
    # 성대 펄스 미분 (방사 특성)
    return np.diff(pulse, prepend=pulse[0]).astype(np.float32)


def synth_kitten_meow_v2(duration: float, base_f0: float, sad: bool) -> np.ndarray:
    """글로탈 펄스 + 시간 가변 3단 포먼트 공명 필터로 실제 아기 고양이 울음을 합성한다."""
    n = int(duration * SAMPLE_RATE)
    t = np.linspace(0, duration, n, endpoint=False)
    nt = t / duration

    if sad:
        # 여리게 올라갔다 떨리며 떨어지는 애처로운 '야~옹...'
        f0 = base_f0 * (0.88 + 0.34 * np.sin(np.pi * np.power(nt, 0.72)) - 0.16 * nt)
        f0 += 14.0 * np.sin(2 * np.pi * 7.2 * t)
    else:
        # 짧고 또렷한 시크한 '야옹.'
        f0 = base_f0 * (1.0 + 0.25 * np.sin(np.pi * nt) - 0.12 * nt)

    src = rosenberg_glottal_source(f0)
    rng = np.random.default_rng(77 if sad else 88)
    breath = signal.lfilter(*signal.butter(2, [900 / (SAMPLE_RATE / 2), 4200 / (SAMPLE_RATE / 2)], btype="band"), rng.normal(0, 0.08, n))
    src = src + breath

    # 시간 구간별 포먼트('이' -> '아' -> '오/응') 모핑
    out = np.zeros(n, dtype=np.float32)
    hop = 512
    for start in range(0, n, hop):
        end = min(n, start + hop)
        mid_nt = (start + end) * 0.5 / n
        if mid_nt < 0.25:
            f1, f2, f3 = 750.0, 2250.0, 3400.0
        elif mid_nt < 0.65:
            f1, f2, f3 = 1280.0, 1850.0, 3150.0
        else:
            f1, f2, f3 = 680.0, 1250.0, 2850.0

        seg = src[start:end]
        acc = np.zeros_like(seg)
        for fc, bw, gain in ((f1, 160.0, 1.0), (f2, 220.0, 0.55), (f3, 320.0, 0.28)):
            q = fc / bw
            b, a = signal.iirpeak(fc / (SAMPLE_RATE / 2), q)
            acc += signal.lfilter(b, a, seg) * gain
        out[start:end] = acc

    env = np.sin(np.pi * np.clip(nt, 0, 1)) ** 0.75
    if sad:
        env *= np.exp(-0.9 * np.maximum(0, nt - 0.45))
    out = out * env
    out = add_room_reverb(out, decay_sec=0.28, wet=0.16, seed=19)
    peak = float(np.max(np.abs(out))) + 1e-8
    return (out / peak * 0.72).astype(np.float32)


def synth_cat_lick_and_purr_v2(duration: float = 1.25) -> np.ndarray:
    n = int(duration * SAMPLE_RATE)
    t = np.linspace(0, duration, n, endpoint=False)
    rng = np.random.default_rng(108)

    purr_carrier = 0.55 * np.sin(2 * np.pi * 54 * t) + 0.30 * np.sin(2 * np.pi * 108 * t) + 0.15 * np.sin(2 * np.pi * 162 * t)
    purr_mod = 0.45 + 0.55 * np.sin(2 * np.pi * 23 * t)
    purr = purr_carrier * purr_mod * 0.22

    noise = rng.normal(0, 1, n)
    b, a = signal.butter(2, [1100 / (SAMPLE_RATE / 2), 3800 / (SAMPLE_RATE / 2)], btype="band")
    lick_tex = signal.lfilter(b, a, noise)
    lick_env = np.zeros(n)
    for center in (0.24, 0.70):
        lick_env += np.exp(-((t - center) / 0.055) ** 2)

    fade = np.minimum(1.0, t / 0.08) * np.minimum(1.0, (duration - t) / 0.12)
    res = (purr + lick_tex * lick_env * 0.34) * fade
    return add_room_reverb(res.astype(np.float32), decay_sec=0.18, wet=0.12)


def fm_epiano_note(freq: float, dur: float, sr: int = SAMPLE_RATE) -> np.ndarray:
    """Rhodes/Celesta 계열 FM 일렉트릭 피아노 음색."""
    n = int(dur * sr)
    t = np.linspace(0, dur, n, endpoint=False)
    mod_env = np.exp(-t * 6.0)
    mod = 1.6 * mod_env * np.sin(2 * np.pi * freq * 2.0 * t)
    bell = 0.25 * np.exp(-t * 14.0) * np.sin(2 * np.pi * freq * 5.0 * t)
    tone = np.sin(2 * np.pi * freq * t + mod) * np.exp(-t * 1.45)
    attack = np.minimum(1.0, t / 0.008)
    return ((tone + bell) * attack).astype(np.float32)


def generate_cat_voices() -> None:
    save_wav_and_convert_mp3(synth_kitten_meow_v2(0.95, 515.0, sad=True), VOICES_DIR / "s07_cat_01.mp3")
    save_wav_and_convert_mp3(synth_cat_lick_and_purr_v2(1.25), VOICES_DIR / "s08_cat_lick.mp3")
    save_wav_and_convert_mp3(synth_kitten_meow_v2(0.55, 595.0, sad=False), VOICES_DIR / "s11_cat_01.mp3")
    print("[CAT V2 OK] Glottal + Formant kitten voices ready.")


def generate_sfx_and_bgm() -> None:
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(2026)

    # 1. rain_alley.mp3 (저역 아스팔트 + 중역 빗물 + 처마 물방울 8초 심리스)
    dur = 8.0
    n = int(dur * SAMPLE_RATE)
    w = rng.normal(0, 1, n)
    low_wash = signal.lfilter(*signal.butter(2, [140 / (SAMPLE_RATE / 2), 950 / (SAMPLE_RATE / 2)], btype="band"), w) * 0.22
    hi_hiss = signal.lfilter(*signal.butter(2, [1600 / (SAMPLE_RATE / 2), 6800 / (SAMPLE_RATE / 2)], btype="band"), w) * 0.14
    rain = low_wash + hi_hiss
    for _ in range(180):
        pos = int(rng.integers(0, n - 1400))
        freq = float(rng.uniform(900, 2800))
        dt = np.arange(1000) / SAMPLE_RATE
        drop = np.sin(2 * np.pi * freq * dt) * np.exp(-dt * 85.0) * 0.10
        rain[pos : pos + 1000] += drop
    cf = int(0.35 * SAMPLE_RATE)
    alpha = np.linspace(0, 1, cf)
    rain[:cf] = rain[:cf] * alpha + rain[-cf:] * (1 - alpha)
    save_wav_and_convert_mp3(rain.astype(np.float32), SFX_DIR / "rain_alley.mp3")

    # 2. door_bell_open.mp3
    dur = 1.4
    n = int(dur * SAMPLE_RATE)
    t = np.linspace(0, dur, n, endpoint=False)
    bell = fm_epiano_note(1567.98, dur) * 0.5
    bell2 = np.roll(fm_epiano_note(1975.53, dur) * 0.45, int(0.15 * SAMPLE_RATE))
    bell2[: int(0.15 * SAMPLE_RATE)] = 0
    whoosh = signal.lfilter(*signal.butter(2, 1100 / (SAMPLE_RATE / 2), btype="low"), rng.normal(0, 0.22, n))
    whoosh *= np.exp(-((t - 0.18) / 0.11) ** 2)
    save_wav_and_convert_mp3(add_room_reverb((bell + bell2 + whoosh).astype(np.float32), 0.35, 0.22), SFX_DIR / "door_bell_open.mp3")

    # 3. footstep_splash.mp3
    dur = 3.0
    n = int(dur * SAMPLE_RATE)
    splash = np.zeros(n, dtype=np.float32)
    b_sp, a_sp = signal.butter(2, [500 / (SAMPLE_RATE / 2), 4800 / (SAMPLE_RATE / 2)], btype="band")
    for step_t in np.arange(0.10, 2.80, 0.22):
        idx = int(step_t * SAMPLE_RATE)
        seg_n = int(0.18 * SAMPLE_RATE)
        if idx + seg_n >= n:
            break
        dt = np.arange(seg_n) / SAMPLE_RATE
        thud = np.sin(2 * np.pi * (130 * np.exp(-dt * 18) + 48) * dt) * np.exp(-dt * 30) * 0.48
        water = signal.lfilter(b_sp, a_sp, rng.normal(0, 1, seg_n)) * np.exp(-dt * 17) * 0.42
        splash[idx : idx + seg_n] += (thud + water)
    save_wav_and_convert_mp3(add_room_reverb(splash, 0.22, 0.16), SFX_DIR / "footstep_splash.mp3")

    # 4. kakao_send.mp3
    dur = 0.28
    n = int(dur * SAMPLE_RATE)
    t = np.linspace(0, dur, n, endpoint=False)
    send = np.sin(2 * np.pi * (680 + 460 * np.exp(-t * 45)) * t) * np.exp(-t * 28) * 0.52
    save_wav_and_convert_mp3(send.astype(np.float32), SFX_DIR / "kakao_send.mp3")

    # 5. kakao_ping.mp3
    dur = 0.55
    n = int(dur * SAMPLE_RATE)
    t = np.linspace(0, dur, n, endpoint=False)
    tone1 = fm_epiano_note(1046.5, dur) * 0.45 * np.exp(-t * 8)
    tone2 = np.roll(fm_epiano_note(1318.5, dur) * 0.55, int(0.11 * SAMPLE_RATE))
    tone2[: int(0.11 * SAMPLE_RATE)] = 0
    save_wav_and_convert_mp3((tone1 + tone2).astype(np.float32), SFX_DIR / "kakao_ping.mp3")

    # 6. phone_typing.mp3
    dur = 2.2
    n = int(dur * SAMPLE_RATE)
    typ = np.zeros(n, dtype=np.float32)
    for kt in np.arange(0.08, 2.05, 0.10):
        pos = int((kt + rng.uniform(-0.015, 0.015)) * SAMPLE_RATE)
        seg = int(0.035 * SAMPLE_RATE)
        if pos + seg >= n:
            continue
        dt = np.arange(seg) / SAMPLE_RATE
        freq = float(rng.uniform(1700, 2600))
        click = np.sin(2 * np.pi * freq * dt) * np.exp(-dt * 160) * 0.28
        typ[pos : pos + seg] += click
    save_wav_and_convert_mp3(typ, SFX_DIR / "phone_typing.mp3")

    # 7. shock_hit.mp3 (코믹 타격 + 서브베이스 붐 + 리버브)
    dur = 1.6
    n = int(dur * SAMPLE_RATE)
    t = np.linspace(0, dur, n, endpoint=False)
    boom = np.sin(2 * np.pi * (155 * np.exp(-t * 6.5) + 38) * t) * np.exp(-t * 3.0) * 0.78
    transient = signal.lfilter(*signal.butter(2, 2400 / (SAMPLE_RATE / 2), btype="low"), rng.normal(0, 0.6, n)) * np.exp(-t * 14)
    shock = add_room_reverb((boom + transient).astype(np.float32), 0.55, 0.28)
    save_wav_and_convert_mp3(shock, SFX_DIR / "shock_hit.mp3")

    # 8. flashback_ripple.mp3
    dur = 1.2
    n = int(dur * SAMPLE_RATE)
    rip = np.zeros(n, dtype=np.float32)
    for i, f in enumerate((523.25, 659.25, 783.99, 1046.5)):
        idx = int(i * 0.085 * SAMPLE_RATE)
        note = fm_epiano_note(f, dur - i * 0.085) * 0.25
        rip[idx : idx + len(note)] += note
    save_wav_and_convert_mp3(add_room_reverb(rip, 0.4, 0.30), SFX_DIR / "flashback_ripple.mp3")

    # 9. receipt_printer.mp3
    dur = 5.0
    n = int(dur * SAMPLE_RATE)
    pr = np.zeros(n, dtype=np.float32)
    b_pr, a_pr = signal.butter(2, [1300 / (SAMPLE_RATE / 2), 5400 / (SAMPLE_RATE / 2)], btype="band")
    for pt in np.arange(0.04, 4.8, 0.032):
        pos = int(pt * SAMPLE_RATE)
        seg = int(0.022 * SAMPLE_RATE)
        if pos + seg >= n:
            continue
        dt = np.arange(seg) / SAMPLE_RATE
        burst = signal.lfilter(b_pr, a_pr, rng.normal(0, 1, seg)) * np.exp(-dt * 95) * 0.28
        motor = np.sin(2 * np.pi * 235 * dt) * 0.08
        pr[pos : pos + seg] += (burst + motor)
    save_wav_and_convert_mp3(pr, SFX_DIR / "receipt_printer.mp3")

    # 10. clock_rewind.mp3
    dur = 3.0
    n = int(dur * SAMPLE_RATE)
    t = np.linspace(0, dur, n, endpoint=False)
    cw = np.zeros(n, dtype=np.float32)
    tick_t = 0.05
    step = 0.20
    while tick_t < 2.85:
        pos = int(tick_t * SAMPLE_RATE)
        seg = int(0.03 * SAMPLE_RATE)
        if pos + seg < n:
            dt = np.arange(seg) / SAMPLE_RATE
            cw[pos : pos + seg] += (np.sin(2 * np.pi * 1950 * dt) + 0.4 * np.sin(2 * np.pi * 3900 * dt)) * np.exp(-dt * 125) * 0.35
        step = max(0.05, step * 0.89)
        tick_t += step
    sweep = np.sin(2 * np.pi * (460 - 240 * (t / dur)) * t) * np.sin(np.pi * t / dur) * 0.16
    save_wav_and_convert_mp3(add_room_reverb((cw + sweep).astype(np.float32), 0.35, 0.25), SFX_DIR / "clock_rewind.mp3")

    # 11. warm_sparkle.mp3
    dur = 1.9
    n = int(dur * SAMPLE_RATE)
    sp = np.zeros(n, dtype=np.float32)
    for i, f in enumerate((523.25, 659.25, 783.99, 1046.5, 1318.5)):
        idx = int(i * 0.12 * SAMPLE_RATE)
        note = fm_epiano_note(f, dur - i * 0.12) * 0.24
        sp[idx : idx + len(note)] += note
    save_wav_and_convert_mp3(add_room_reverb(sp, 0.45, 0.32), SFX_DIR / "warm_sparkle.mp3")

    # 12. record_scratch_boom.mp3
    dur = 1.25
    n = int(dur * SAMPLE_RATE)
    t = np.linspace(0, dur, n, endpoint=False)
    scr_mask = t < 0.40
    scr_freq = 820 + 520 * np.sin(2 * np.pi * 16 * t) - 650 * (t / 0.40)
    scr = scr_mask * np.sin(2 * np.pi * np.cumsum(scr_freq) / SAMPLE_RATE) * 0.38
    dt2 = np.maximum(0, t - 0.36)
    boom = (t >= 0.36) * np.sin(2 * np.pi * (160 * np.exp(-dt2 * 8) + 42) * dt2) * np.exp(-dt2 * 4.0) * 0.72
    save_wav_and_convert_mp3(add_room_reverb((scr + boom).astype(np.float32), 0.42, 0.24), SFX_DIR / "record_scratch_boom.mp3")

    # 13. shutter_slam.mp3 (철제 슬랫 진동 + 묵직한 철컹! + 골목 잔향)
    dur = 1.7
    n = int(dur * SAMPLE_RATE)
    t = np.linspace(0, dur, n, endpoint=False)
    b_sh, a_sh = signal.butter(2, [280 / (SAMPLE_RATE / 2), 3400 / (SAMPLE_RATE / 2)], btype="band")
    roll = signal.lfilter(b_sh, a_sh, rng.normal(0, 1, n)) * (0.45 + 0.55 * np.sin(2 * np.pi * 28 * t))
    roll *= (t < 1.12) * 0.30
    dt_slam = np.maximum(0, t - 1.08)
    metal_ring = np.sin(2 * np.pi * 410 * dt_slam) * np.exp(-dt_slam * 9) * 0.25 + np.sin(2 * np.pi * 870 * dt_slam) * np.exp(-dt_slam * 14) * 0.16
    slam = (t >= 1.08) * (
        np.sin(2 * np.pi * (110 * np.exp(-dt_slam * 12) + 38) * dt_slam) * np.exp(-dt_slam * 5.5) * 0.75
        + signal.lfilter(b_sh, a_sh, rng.normal(0, 0.6, n)) * np.exp(-dt_slam * 11)
        + metal_ring
    )
    save_wav_and_convert_mp3(add_room_reverb((roll + slam).astype(np.float32), 0.5, 0.26), SFX_DIR / "shutter_slam.mp3")

    # 14. bgm_mystic_shop.mp3 (신비로운 Celesta/E-Piano 12초 심리스 루프)
    dur = 12.0
    n = int(dur * SAMPLE_RATE)
    t = np.linspace(0, dur, n, endpoint=False)
    pad = (
        0.09 * np.sin(2 * np.pi * 146.83 * t)
        + 0.06 * np.sin(2 * np.pi * 220.00 * t)
        + 0.05 * np.sin(2 * np.pi * 261.63 * t)
    ) * (0.75 + 0.25 * np.sin(2 * np.pi * t / 4.0))
    melody = [587.33, 659.25, 698.46, 880.0, 783.99, 659.25, 587.33, 523.25]
    arp = np.zeros(n, dtype=np.float32)
    for idx in range(16):
        start = int(idx * 0.75 * SAMPLE_RATE)
        note = fm_epiano_note(melody[idx % len(melody)], min(1.5, dur - idx * 0.75)) * 0.16
        arp[start : start + len(note)] += note
    bgm1 = add_room_reverb((pad + arp).astype(np.float32), 0.55, 0.30, seed=31)
    cf = int(0.45 * SAMPLE_RATE)
    alpha = np.linspace(0, 1, cf)
    bgm1[:cf] = bgm1[:cf] * alpha + bgm1[-cf:] * (1 - alpha)
    save_wav_and_convert_mp3(bgm1, SFX_DIR / "bgm_mystic_shop.mp3")

    # 15. bgm_warm_choice.mp3 (씬 08 따뜻한 E-Piano 화음 12.5초)
    dur = 12.5
    n = int(dur * SAMPLE_RATE)
    t = np.linspace(0, dur, n, endpoint=False)
    chords = [
        (0.0, [261.63, 329.63, 392.00, 493.88]),
        (3.0, [220.00, 261.63, 329.63, 392.00]),
        (6.0, [174.61, 220.00, 261.63, 349.23]),
        (9.0, [196.00, 246.94, 293.66, 392.00]),
    ]
    warm = np.zeros(n, dtype=np.float32)
    for start_t, freqs in chords:
        start = int(start_t * SAMPLE_RATE)
        for fi, f in enumerate(freqs):
            note = fm_epiano_note(f, dur - start_t) * (0.14 if fi == 0 else 0.11)
            delay = int(fi * 0.045 * SAMPLE_RATE)
            if start + delay < n:
                seg_len = min(len(note), n - (start + delay))
                warm[start + delay : start + delay + seg_len] += note[:seg_len]
    warm = add_room_reverb(warm, 0.65, 0.32, seed=41)
    warm *= np.minimum(1.0, t / 0.4) * np.minimum(1.0, (dur - t) / 0.8)
    save_wav_and_convert_mp3(warm.astype(np.float32), SFX_DIR / "bgm_warm_choice.mp3")
    print("[SFX V2 OK] 15 enhanced Foley/BGM tracks ready.")


def extract_voice_envelope(mp3_path: Path) -> tuple[float, int, list[float]]:
    res = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(mp3_path), "-f", "s16le", "-acodec", "pcm_s16le", "-ac", "1", "-ar", "16000", "-"],
        capture_output=True,
        check=True,
    )
    samples = np.frombuffer(res.stdout, dtype=np.int16).astype(np.float32) / 32768.0
    sr = 16000
    duration_sec = len(samples) / sr
    samples_per_frame = sr / FPS
    num_frames = max(1, math.ceil(duration_sec * FPS))

    rms_values = []
    for f in range(num_frames):
        s0 = int(round(f * samples_per_frame))
        s1 = int(round((f + 1) * samples_per_frame))
        chunk = samples[s0:s1]
        rms_values.append(float(np.sqrt(np.mean(chunk ** 2))) if chunk.size else 0.0)

    max_rms = max(rms_values) if rms_values else 1.0
    if max_rms < 1e-5:
        max_rms = 1.0
    env = [round(min(1.0, (v / max_rms) ** 0.68), 3) for v in rms_values]
    return round(duration_sec, 3), num_frames, env


def build_audio_ts_manifest() -> None:
    OUT_TS.parent.mkdir(parents=True, exist_ok=True)
    voice_ids = [c["id"] for c in TTS_CUES] + ["s07_cat_01", "s08_cat_lick", "s11_cat_01"]
    voice_map = {}
    for vid in voice_ids:
        mp3_path = VOICES_DIR / f"{vid}.mp3"
        dur_sec, dur_frames, env = extract_voice_envelope(mp3_path)
        voice_map[vid] = {
            "file": f"ep01/voices/{vid}.mp3",
            "durationSec": dur_sec,
            "durationFrames": dur_frames,
            "envelope": env,
        }

    lines = [
        "// 이 파일은 scripts/generate_ep01_audio.py에 의해 자동 생성되었습니다.",
        "// 각 대사 MP3의 실측 길이(초/프레임)와 30fps 립싱크용 RMS 볼륨 엔벨로프(0~1)를 담고 있습니다.",
        "",
        "export type VoiceAudioMeta = {",
        "  readonly file: string;",
        "  readonly durationSec: number;",
        "  readonly durationFrames: number;",
        "  readonly envelope: readonly number[];",
        "};",
        "",
        f"export const VOICE_DATA: Record<string, VoiceAudioMeta> = {json.dumps(voice_map, ensure_ascii=False, indent=2)};",
        "",
    ]
    OUT_TS.write_text("\n".join(lines), encoding="utf-8")
    print(f"[TS V2 OK] Wrote {OUT_TS} ({len(voice_map)} voice entries)")


def main() -> None:
    print("1/4 Polishing Korean TTS voices...")
    asyncio.run(synthesize_all_tts())
    print("2/4 Synthesizing Formant+Glottal cat voices...")
    generate_cat_voices()
    print("3/4 Synthesizing enhanced Foley SFX & FM E-Piano BGM...")
    generate_sfx_and_bgm()
    print("4/4 Updating 30fps lip-sync envelopes...")
    build_audio_ts_manifest()
    print("ALL V2 AUDIO ASSETS READY.")


if __name__ == "__main__":
    main()
