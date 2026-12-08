#!/usr/bin/env python3
"""
이상한 하루 EP.02 — 완벽한 시작을 기다리다 (선택의 역설) 사운드 파이프라인
- edge-tts 한국어 음성 15개(민수 + 내레이터, 치찰음 EQ 정돈 및 노멀라이즈)
- 11종 맞춤형 효과음/BGM (8비트 칩튠, 죠스 2음 서스펜스, 탭 닫기, 새벽 여명 피아노)
- 30fps 립싱크 엔벨로프(src/ep02/config/audioGeneratedData.ts) 자동 추출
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
VOICES_DIR = ROOT_DIR / "public" / "ep02" / "voices"
SFX_DIR = ROOT_DIR / "public" / "ep02" / "sfx"
OUT_TS = ROOT_DIR / "src" / "ep02" / "config" / "audioGeneratedData.ts"

SAMPLE_RATE = 44100
FPS = 30

TTS_CUES = [
    # Act 1: 피식 웃음 — 결정 장애 브이로그
    {
        "id": "e02_s01_minsu_01",
        "speaker": "minsu",
        "text": "좋아, 오늘 안에 유튜브 첫 영상… 아니, 블로그부터 쓸까?",
        "voice": "ko-KR-InJoonNeural",
        "rate": "+6%",
        "pitch": "+2Hz",
    },
    {
        "id": "e02_s01_minsu_02",
        "speaker": "minsu",
        "text": "잠깐, 인트로는 숏폼이 낫나? 툴 비교만 보고 정하자!",
        "voice": "ko-KR-InJoonNeural",
        "rate": "+10%",
        "pitch": "+5Hz",
    },
    {
        "id": "e02_s02_narr_01",
        "speaker": "narrator",
        "text": "다섯 시간째, 그가 고른 건 썸네일 폰트 2번이었습니다.",
        "voice": "ko-KR-SunHiNeural",
        "rate": "+4%",
        "pitch": "-2Hz",
    },
    {
        "id": "e02_s02_minsu_01",
        "speaker": "minsu",
        "text": "아… 눈 아파. 내일부터 진짜 시작해야지.",
        "voice": "ko-KR-InJoonNeural",
        "rate": "-8%",
        "pitch": "-4Hz",
    },
    # Act 2: 뜨끔한 팩트폭격 — 준비 중독의 민낯
    {
        "id": "e02_s03_narr_01",
        "speaker": "narrator",
        "text": "우리는 실패할까 봐 미루는 게 아닙니다.",
        "voice": "ko-KR-SunHiNeural",
        "rate": "+2%",
        "pitch": "-3Hz",
    },
    {
        "id": "e02_s03_narr_02",
        "speaker": "narrator",
        "text": "더 나은 선택지가 있을까 봐, 아무것도 못 고르고 있을 뿐이죠.",
        "voice": "ko-KR-SunHiNeural",
        "rate": "+4%",
        "pitch": "-2Hz",
    },
    {
        "id": "e02_s04_narr_01",
        "speaker": "narrator",
        "text": "잼이 여섯 개일 땐 열 명 중 세 명이 샀지만, 스물네 개를 깔아주자 구매율은 3퍼센트로 뚝 떨어졌습니다.",
        "voice": "ko-KR-SunHiNeural",
        "rate": "+6%",
        "pitch": "-2Hz",
    },
    {
        "id": "e02_s04_minsu_01",
        "speaker": "minsu",
        "text": "어… 이거 완전 내 폴더 얘기잖아?",
        "voice": "ko-KR-InJoonNeural",
        "rate": "-4%",
        "pitch": "-4Hz",
    },
    # Act 3: 신기한 지식 — 제약이 걸작을 만든 순간
    {
        "id": "e02_s05_narr_01",
        "speaker": "narrator",
        "text": "신기하게도, 대작들은 오히려 선택지가 없을 때 탄생했습니다.",
        "voice": "ko-KR-SunHiNeural",
        "rate": "+4%",
        "pitch": "-2Hz",
    },
    {
        "id": "e02_s05_narr_02",
        "speaker": "narrator",
        "text": "1985년 마리오는 도트 칸이 너무 부족해, 입 대신 콧수염을, 머리카락 대신 모자를 씌웠죠.",
        "voice": "ko-KR-SunHiNeural",
        "rate": "+5%",
        "pitch": "-2Hz",
    },
    {
        "id": "e02_s06_narr_01",
        "speaker": "narrator",
        "text": "영화 죠스의 상어 로봇이 고장 나지 않았다면, 그 유명한 등 지느러미와 2음짜리 공포 음악도 없었을 겁니다.",
        "voice": "ko-KR-SunHiNeural",
        "rate": "+4%",
        "pitch": "-3Hz",
    },
    {
        "id": "e02_s06_minsu_01",
        "speaker": "minsu",
        "text": "와… 부족해서 뺀 게 오히려 시그니처가 됐네?",
        "voice": "ko-KR-InJoonNeural",
        "rate": "+6%",
        "pitch": "+4Hz",
    },
    # Act 4: 잔잔한 여운 — 탭 41개를 닫는 밤
    {
        "id": "e02_s07_narr_01",
        "speaker": "narrator",
        "text": "완벽한 도구가 작품을 만드는 게 아니라, 지금 고른 하나가 오늘을 바꿉니다.",
        "voice": "ko-KR-SunHiNeural",
        "rate": "+0%",
        "pitch": "-3Hz",
    },
    {
        "id": "e02_s07_minsu_01",
        "speaker": "minsu",
        "text": "좋아, 오늘은 이 툴 딱 하나만 쓰자!",
        "voice": "ko-KR-InJoonNeural",
        "rate": "+2%",
        "pitch": "+2Hz",
    },
    {
        "id": "e02_s08_narr_01",
        "speaker": "narrator",
        "text": "고민은 선택지를 늘리지만, 삶은 결국 단 하나의 실행으로 완성됩니다.",
        "voice": "ko-KR-SunHiNeural",
        "rate": "-2%",
        "pitch": "-3Hz",
    },
]


def add_room_reverb(
    audio: np.ndarray, decay_sec: float = 0.25, wet: float = 0.18, seed: int = 19
) -> np.ndarray:
    ir_len = int(decay_sec * SAMPLE_RATE)
    rng = np.random.default_rng(seed)
    ir = rng.normal(0, 1, ir_len) * np.exp(-np.linspace(0, 5.5, ir_len))
    ir[0] = 1.0
    for ms, gain in ((11, 0.42), (24, 0.32), (39, 0.22), (56, 0.14)):
        idx = int((ms / 1000.0) * SAMPLE_RATE)
        if idx < ir_len:
            ir[idx] += gain
    ir /= np.sqrt(np.sum(ir**2)) + 1e-8
    convolved = signal.fftconvolve(audio, ir, mode="full")[: len(audio)]
    return ((1.0 - wet) * audio + wet * convolved).astype(np.float32)


def save_wav_and_convert_mp3(
    audio: np.ndarray, out_mp3: Path, sr: int = SAMPLE_RATE
) -> None:
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    peak = float(np.max(np.abs(audio))) if audio.size > 0 else 1.0
    if peak > 0.95:
        audio = audio * (0.90 / peak)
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
            "silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,areverse,highpass=f=85,equalizer=f=5600:t=q:w=1.5:g=-3.0,equalizer=f=230:t=q:w=1.2:g=1.6,loudnorm=I=-16:TP=-1.5:LRA=11",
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


def fm_epiano_note(freq: float, dur: float, sr: int = SAMPLE_RATE) -> np.ndarray:
    n = int(dur * sr)
    t = np.linspace(0, dur, n, endpoint=False)
    mod = 1.45 * np.exp(-t * 5.8) * np.sin(2 * np.pi * freq * 2.0 * t)
    bell = 0.22 * np.exp(-t * 14.0) * np.sin(2 * np.pi * freq * 5.0 * t)
    tone = np.sin(2 * np.pi * freq * t + mod) * np.exp(-t * 1.45)
    attack = np.minimum(1.0, t / 0.008)
    return ((tone + bell) * attack).astype(np.float32)


def add_segment(buf: np.ndarray, start_sec: float, seg: np.ndarray, gain: float = 1.0) -> None:
    idx = int(start_sec * SAMPLE_RATE)
    if idx >= len(buf) or idx < 0:
        return
    take = min(len(seg), len(buf) - idx)
    buf[idx : idx + take] += seg[:take] * gain


def generate_sfx_and_bgm() -> None:
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(202602)

    # 1. tab_pop_swarm.mp3 (브라우저 탭/AI 툴 카드 증식 팝팝 1.1초)
    dur = 1.15
    n = int(dur * SAMPLE_RATE)
    buf = np.zeros(n, dtype=np.float32)
    pop_times = [0.02, 0.14, 0.25, 0.35, 0.44, 0.52, 0.60, 0.68, 0.78]
    for i, st in enumerate(pop_times):
        f = 520.0 + i * 78.0
        nd = 0.09
        nn = int(nd * SAMPLE_RATE)
        tt = np.linspace(0, nd, nn, endpoint=False)
        seg = np.sin(2 * np.pi * (f * (1.0 + 0.35 * np.exp(-tt * 38))) * tt) * np.exp(-tt * 30.0)
        add_segment(buf, st, seg.astype(np.float32), 0.34)
    save_wav_and_convert_mp3(add_room_reverb(buf, 0.2, 0.14), SFX_DIR / "tab_pop_swarm.mp3")

    # 2. clock_tick_4am.mp3 (새벽 시계 초침 + 한숨 바람 3.0초)
    dur = 3.0
    n = int(dur * SAMPLE_RATE)
    buf = np.zeros(n, dtype=np.float32)
    for sec in np.arange(0.05, 2.9, 0.5):
        nd = 0.055
        nn = int(nd * SAMPLE_RATE)
        tt = np.linspace(0, nd, nn, endpoint=False)
        pitch = 1650.0 if int(round(sec * 2)) % 2 == 0 else 1280.0
        click = (np.sin(2 * np.pi * pitch * tt) * 0.55 + rng.normal(0, 0.25, nn)) * np.exp(-tt * 75.0)
        add_segment(buf, float(sec), click.astype(np.float32), 0.35)
    save_wav_and_convert_mp3(add_room_reverb(buf, 0.3, 0.18), SFX_DIR / "clock_tick_4am.mp3")

    # 3. fact_punch_stamp.mp3 (뜨끔한 팩트폭격 저음 펀치 + 타이프라이터 스탬프 0.75초)
    dur = 0.75
    n = int(dur * SAMPLE_RATE)
    t = np.linspace(0, dur, n, endpoint=False)
    boom = np.sin(2 * np.pi * (145 * np.exp(-t * 11) + 46) * t) * np.exp(-t * 5.2) * 0.75
    b_bp, a_bp = signal.butter(2, [600 / (SAMPLE_RATE / 2), 3600 / (SAMPLE_RATE / 2)], btype="band")
    snap = signal.lfilter(b_bp, a_bp, rng.normal(0, 1, n)) * np.exp(-t * 45.0) * 0.65
    save_wav_and_convert_mp3(
        add_room_reverb((boom + snap).astype(np.float32), 0.32, 0.18),
        SFX_DIR / "fact_punch_stamp.mp3",
    )

    # 4. mario_8bit_jingle.mp3 (8비트 레트로 구형파 픽셀 등장음 1.35초)
    dur = 1.35
    n = int(dur * SAMPLE_RATE)
    buf = np.zeros(n, dtype=np.float32)
    notes = [(0.02, 523.25, 0.11), (0.14, 659.25, 0.11), (0.26, 783.99, 0.11), (0.38, 1046.50, 0.26), (0.72, 1318.51, 0.45)]
    for st, freq, nd in notes:
        nn = int(nd * SAMPLE_RATE)
        tt = np.linspace(0, nd, nn, endpoint=False)
        sq = np.sign(np.sin(2 * np.pi * freq * tt)) * 0.22 + np.sin(2 * np.pi * freq * tt) * 0.14
        env = np.minimum(1.0, tt / 0.004) * np.exp(-tt * 7.5)
        add_segment(buf, st, (sq * env).astype(np.float32), 0.65)
    save_wav_and_convert_mp3(add_room_reverb(buf, 0.22, 0.14), SFX_DIR / "mario_8bit_jingle.mp3")

    # 5. jaws_two_note.mp3 (심해 2음 서스펜스 E1 -> F1 점층 + 수중 소나 핑 3.2초)
    dur = 3.2
    n = int(dur * SAMPLE_RATE)
    buf = np.zeros(n, dtype=np.float32)
    pulses = [
        (0.05, 41.20, 0.44),
        (0.55, 43.65, 0.36),
        (1.08, 41.20, 0.34),
        (1.46, 43.65, 0.30),
        (1.86, 41.20, 0.26),
        (2.14, 43.65, 0.24),
        (2.42, 41.20, 0.22),
        (2.66, 43.65, 0.30),
    ]
    for st, f0, nd in pulses:
        nn = int(nd * SAMPLE_RATE)
        tt = np.linspace(0, nd, nn, endpoint=False)
        saw_warm = (
            0.55 * np.sin(2 * np.pi * f0 * tt)
            + 0.35 * np.sin(2 * np.pi * f0 * 2.0 * tt)
            + 0.20 * np.sin(2 * np.pi * f0 * 3.0 * tt)
            + 0.10 * np.sin(2 * np.pi * f0 * 4.0 * tt)
        )
        env = np.minimum(1.0, tt / 0.025) * np.exp(-tt * 4.2)
        add_segment(buf, st, (saw_warm * env).astype(np.float32), 0.55)
    # 수중 소나 핑 1방
    p_n = int(0.8 * SAMPLE_RATE)
    pt = np.linspace(0, 0.8, p_n, endpoint=False)
    ping = np.sin(2 * np.pi * 1180.0 * pt) * np.exp(-pt * 5.2) * 0.16
    add_segment(buf, 0.22, ping.astype(np.float32), 0.7)
    save_wav_and_convert_mp3(add_room_reverb(buf, 0.45, 0.24), SFX_DIR / "jaws_two_note.mp3")

    # 6. tab_close_sweep.mp3 (41개 탭 연속 닫힘 스윽-탁 + 엔터 스위치 차임 1.65초)
    dur = 1.65
    n = int(dur * SAMPLE_RATE)
    buf = np.zeros(n, dtype=np.float32)
    b_sw, a_sw = signal.butter(2, [450 / (SAMPLE_RATE / 2), 2600 / (SAMPLE_RATE / 2)], btype="band")
    for idx in range(5):
        st = 0.06 + idx * 0.17
        nn = int(0.14 * SAMPLE_RATE)
        tt = np.linspace(0, 0.14, nn, endpoint=False)
        sw = signal.lfilter(b_sw, a_sw, rng.normal(0, 1, nn)) * np.sin(np.pi * tt / 0.14) * 0.35
        pip = np.sin(2 * np.pi * (880 - idx * 65) * tt) * np.exp(-tt * 35.0) * 0.28
        add_segment(buf, st, (sw + pip).astype(np.float32), 0.8)
    # 마지막 묵직한 ENTER! 클릭 + 밝은 종소리
    ent_n = int(0.5 * SAMPLE_RATE)
    et = np.linspace(0, 0.5, ent_n, endpoint=False)
    key_thud = np.sin(2 * np.pi * (240 * np.exp(-et * 30) + 75) * et) * np.exp(-et * 18.0) * 0.65
    chime = fm_epiano_note(987.77, 0.5) * 0.38
    add_segment(buf, 1.02, (key_thud + chime).astype(np.float32), 0.9)
    save_wav_and_convert_mp3(add_room_reverb(buf, 0.32, 0.20), SFX_DIR / "tab_close_sweep.mp3")

    # 7. file_export_chime.mp3 (첫 작품 완성 따스한 하프 아르페지오 1.6초)
    dur = 1.6
    n = int(dur * SAMPLE_RATE)
    buf = np.zeros(n, dtype=np.float32)
    chord = [523.25, 659.25, 783.99, 987.77, 1046.50]
    for ci, f in enumerate(chord):
        seg = fm_epiano_note(f, 1.25) * 0.32
        add_segment(buf, 0.04 + ci * 0.08, seg, 0.9)
    save_wav_and_convert_mp3(add_room_reverb(buf, 0.55, 0.28), SFX_DIR / "file_export_chime.mp3")

    # 8. bgm_late_night_comic.mp3 (16초 — 새벽 코믹 피치카토/E-Piano 루프)
    dur = 16.0
    n = int(dur * SAMPLE_RATE)
    t = np.linspace(0, dur, n, endpoint=False)
    buf = (
        0.045 * np.sin(2 * np.pi * 130.81 * t)
        + 0.03 * np.sin(2 * np.pi * 196.00 * t)
    ) * (0.75 + 0.25 * np.sin(2 * np.pi * t / 4.0))
    pizz_notes = [523.25, 659.25, 587.33, 493.88, 523.25, 392.00, 440.00, 493.88]
    for step in range(32):
        st = step * 0.5
        f = pizz_notes[step % len(pizz_notes)]
        note = fm_epiano_note(f, 0.75) * (0.14 if step % 2 == 0 else 0.09)
        add_segment(buf, st, note, 1.0)
    bgm1 = add_room_reverb(buf.astype(np.float32), 0.45, 0.24, seed=51)
    bgm1 *= np.minimum(1.0, t / 0.35) * np.minimum(1.0, (dur - t) / 0.5)
    save_wav_and_convert_mp3(bgm1, SFX_DIR / "bgm_late_night_comic.mp3")

    # 9. bgm_fact_tension.mp3 (17초 — 팩트폭격 긴장 베이스 펄스)
    dur = 17.0
    n = int(dur * SAMPLE_RATE)
    t = np.linspace(0, dur, n, endpoint=False)
    buf = np.zeros(n, dtype=np.float32)
    bass_freqs = [110.0, 110.0, 98.0, 87.31]
    for step in range(34):
        st = step * 0.5
        bf = bass_freqs[(step // 4) % len(bass_freqs)]
        nd = 0.32
        nn = int(nd * SAMPLE_RATE)
        tt = np.linspace(0, nd, nn, endpoint=False)
        pulse = (0.5 * np.sin(2 * np.pi * bf * tt) + 0.22 * np.sin(2 * np.pi * bf * 2 * tt)) * np.exp(-tt * 7.5)
        add_segment(buf, st, pulse.astype(np.float32), 0.22)
        if step % 2 == 1:
            add_segment(buf, st, fm_epiano_note(440.0, 0.45), 0.08)
    bgm2 = add_room_reverb(buf, 0.42, 0.22, seed=62)
    bgm2 *= np.minimum(1.0, t / 0.3) * np.minimum(1.0, (dur - t) / 0.5)
    save_wav_and_convert_mp3(bgm2, SFX_DIR / "bgm_fact_tension.mp3")

    # 10. bgm_discovery_wonder.mp3 (22초 — 신기한 발견 마림바/신스)
    dur = 22.0
    n = int(dur * SAMPLE_RATE)
    t = np.linspace(0, dur, n, endpoint=False)
    buf = (0.05 * np.sin(2 * np.pi * 146.83 * t) + 0.04 * np.sin(2 * np.pi * 220.0 * t)).astype(np.float32)
    arp_notes = [587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 523.25, 587.33]
    for step in range(44):
        st = step * 0.5
        f = arp_notes[step % len(arp_notes)]
        add_segment(buf, st, fm_epiano_note(f, 0.9), 0.13)
    bgm3 = add_room_reverb(buf, 0.5, 0.26, seed=73)
    bgm3 *= np.minimum(1.0, t / 0.4) * np.minimum(1.0, (dur - t) / 0.6)
    save_wav_and_convert_mp3(bgm3, SFX_DIR / "bgm_discovery_wonder.mp3")

    # 11. bgm_dawn_resolve.mp3 (22초 — 따뜻한 새벽 결심 피아노 화음)
    dur = 22.0
    n = int(dur * SAMPLE_RATE)
    t = np.linspace(0, dur, n, endpoint=False)
    buf = np.zeros(n, dtype=np.float32)
    chords = [
        (0.0, [261.63, 329.63, 392.00, 493.88]),
        (3.5, [220.00, 261.63, 329.63, 440.00]),
        (7.0, [174.61, 220.00, 261.63, 349.23]),
        (10.5, [196.00, 246.94, 293.66, 392.00]),
        (14.0, [261.63, 329.63, 392.00, 523.25]),
        (17.5, [293.66, 392.00, 493.88, 587.33]),
    ]
    for start_t, freqs in chords:
        for fi, f in enumerate(freqs):
            note = fm_epiano_note(f, min(4.2, dur - start_t)) * (0.14 if fi == 0 else 0.10)
            add_segment(buf, start_t + fi * 0.055, note, 1.0)
    bgm4 = add_room_reverb(buf, 0.72, 0.34, seed=84)
    bgm4 *= np.minimum(1.0, t / 0.45) * np.minimum(1.0, (dur - t) / 1.4)
    save_wav_and_convert_mp3(bgm4, SFX_DIR / "bgm_dawn_resolve.mp3")

    print("[SFX EP02 OK] 11 tracks generated.")


def extract_voice_envelope(mp3_path: Path) -> tuple[float, int, list[float]]:
    res = subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-i",
            str(mp3_path),
            "-f",
            "s16le",
            "-acodec",
            "pcm_s16le",
            "-ac",
            "1",
            "-ar",
            "16000",
            "-",
        ],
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
        rms_values.append(float(np.sqrt(np.mean(chunk**2))) if chunk.size else 0.0)

    max_rms = max(rms_values) if rms_values else 1.0
    if max_rms < 1e-5:
        max_rms = 1.0
    env = [round(min(1.0, (v / max_rms) ** 0.68), 3) for v in rms_values]
    return round(duration_sec, 3), num_frames, env


def build_audio_ts_manifest() -> None:
    OUT_TS.parent.mkdir(parents=True, exist_ok=True)
    voice_map = {}
    for cue in TTS_CUES:
        vid = cue["id"]
        mp3_path = VOICES_DIR / f"{vid}.mp3"
        dur_sec, dur_frames, env = extract_voice_envelope(mp3_path)
        voice_map[vid] = {
            "file": f"ep02/voices/{vid}.mp3",
            "durationSec": dur_sec,
            "durationFrames": dur_frames,
            "envelope": env,
        }

    lines = [
        "// 이 파일은 scripts/generate_ep02_audio.py에 의해 자동 생성되었습니다.",
        "// 각 대사 MP3의 실측 길이(초/프레임)와 30fps 립싱크용 RMS 볼륨 엔벨로프(0~1)를 담고 있습니다.",
        "",
        "export type Ep02VoiceAudioMeta = {",
        "  readonly file: string;",
        "  readonly durationSec: number;",
        "  readonly durationFrames: number;",
        "  readonly envelope: readonly number[];",
        "};",
        "",
        f"export const VOICE_DATA_EP02: Record<string, Ep02VoiceAudioMeta> = {json.dumps(voice_map, ensure_ascii=False, indent=2)};",
        "",
    ]
    OUT_TS.write_text("\n".join(lines), encoding="utf-8")
    print(f"[TS EP02 OK] Wrote {OUT_TS} ({len(voice_map)} voice entries)")


def main() -> None:
    print("1/3 Synthesizing EP.02 Korean TTS voices...")
    asyncio.run(synthesize_all_tts())
    print("2/3 Synthesizing EP.02 Foley SFX & BGM tracks...")
    generate_sfx_and_bgm()
    print("3/3 Building 30fps lip-sync envelope manifest...")
    build_audio_ts_manifest()
    print("ALL EP.02 AUDIO ASSETS READY.")


if __name__ == "__main__":
    main()
