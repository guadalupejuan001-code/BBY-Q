"""Pruebas de integración del adaptador FRANKY, sin acceder a la red."""
from pathlib import Path
import array
import hashlib
import json
import os
import shutil
import subprocess
import tempfile
import wave

BASE = Path(__file__).resolve().parents[1]
BIN = Path(os.environ.get("FRANKY_TEST_BIN", BASE / "bin" / "franky-mx")).resolve()
assert shutil.which("ffmpeg") and shutil.which("ffprobe"), "Se requieren FFmpeg y ffprobe"
ff = ["ffmpeg", "-hide_banner", "-v", "error", "-nostdin", "-filter_threads", "1", "-threads", "1"]

def check(args):
    return subprocess.run(args, check=True, capture_output=True, timeout=15).stdout

def pixels(path):
    return check(ff + ["-i", str(path), "-f", "rawvideo", "-frames:v", "1", "-threads", "1", "-pix_fmt", "rgba", "-"])

def image_op(source, destination, action, **kw):
    return dict(tool="media", action=action, source=source, destination=destination, **kw)

def main():
    with tempfile.TemporaryDirectory(prefix="franky-media-") as temp:
        base = Path(temp)
        root = base / "project"
        root.mkdir()
        plan = base / "mission.json"

        def execute(tasks, valid=True):
            plan.write_text(json.dumps(dict(tasks=tasks)), encoding="utf-8")
            p = subprocess.run([str(BIN), "run", str(root), str(plan)], capture_output=True,
                               text=True, timeout=90)
            events = [json.loads(line) for line in p.stdout.splitlines()]
            details = (p.returncode, p.stderr, p.stdout[-4000:])
            if valid:
                assert p.returncode == 0, details
                done = {e["task"]: e["result"] for e in events if e["event"] == "task_verified"}
                assert sorted(done) == list(range(len(tasks))), details
                for i, task in enumerate(tasks):
                    if task["action"] != "inspect":
                        actual = (root / task["destination"]).read_bytes()
                        assert done[i]["bytes"] == len(actual)
                        assert done[i]["sha256"] == hashlib.sha256(actual).hexdigest()
                        assert done[i]["decoded"] is True
                return done
            assert p.returncode != 0 and not any(e["event"] == "task_verified" for e in events), details
            assert all(not (root / t["destination"]).exists() for t in tasks)

        check(ff + ["-f", "lavfi", "-i", "testsrc=s=64x48:d=1:r=1", "-frames:v", "1",
                    "-threads", "1", str(root / "source.png")])
        original = (root / "source.png").read_bytes()
        result = execute([
            dict(tool="media", action="inspect", source="source.png"),
            image_op("source.png", "rotate.png", "rotate", turn=90),
            image_op("source.png", "crop.webp", "crop", crop_x=8, crop_y=4, crop_w=40, crop_h=32),
            image_op("source.png", "resize.jpeg", "resize", width=32)
        ])
        assert result[0]["input"]["height"] == 48
        assert result[1]["output"]["width"] == 48 and result[1]["output"]["height"] == 64
        assert result[2]["output"]["width"] == 40 and result[2]["output"]["height"] == 32
        assert result[3]["output"]["width"] == 32 and result[3]["output"]["height"] == 24
        raw = pixels(root / "source.png")
        def at(x,y):
            off = 4 * (y * 64 + x)
            return raw[off:off+4]
        assert pixels(root / "rotate.png") == b"".join(at(y,47-x) for y in range(64) for x in range(48))
        assert pixels(root / "crop.webp") == b"".join(at(x+8,y+4) for y in range(32) for x in range(40))
        execute([image_op("crop.webp", "back.png", "convert"), image_op("resize.jpeg", "small.png", "convert")])
        assert (root / "source.png").read_bytes() == original
        assert pixels(root / "back.png") == pixels(root / "crop.webp")
        print("Media · PNG / JPEG / WebP · giro y recorte cotejados píxel a píxel · PASS", flush=True)

        # Pulsos de ensayo de dos segundos a 16 kHz.
        with wave.open(str(root / "pulse.wav"), "wb") as audio:
            audio.setparams((1, 2, 16000, 32000, "NONE", ""))
            audio.writeframes(array.array("h", [12000 if i % 4 == 0 else 0 for i in range(32000)]).tobytes())
        result = execute([image_op("pulse.wav", "segment.flac", "edit", start_ms=250,
                                   duration_ms=500, gain_db=-6)])
        assert result[0]["output"]["duration_ms"] == 500
        execute([image_op("segment.flac", "listen.wav", "convert")])
        with wave.open(str(root / "listen.wav"), "rb") as audio:
            samples = array.array("h", audio.readframes(audio.getnframes()))
            assert audio.getframerate() == 16000 and len(samples) == 8000
            assert 6010 <= max(samples) <= 6017
        print("Media · WAV / FLAC · duración, ganancia y recuento de muestras · PASS", flush=True)

        check(ff + ["-f", "lavfi", "-i", "testsrc=s=96x64:d=2:r=10",
                    "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono:d=2",
                    "-pix_fmt", "yuv420p", "-threads", "1", "-c:v", "libx264",
                    "-c:a", "aac", str(root / "source.mp4")])
        result = execute([image_op("source.mp4", "clip.mp4", "edit", start_ms=200, duration_ms=1000,
                                   crop_w=80, crop_h=60, crop_x=2, crop_y=2, turn=270, width=48)])
        video = result[0]["output"]
        assert video["video_codec"] == "h264" and video["audio_codec"] == "aac"
        assert (video["width"], video["height"]) == (48, 64)
        assert abs(video["duration_ms"] - 1000) <= 100
        print("Media · MP4 H.264/AAC · recorte, giro, escala y duración · PASS", flush=True)

        (root / "bad.png").write_bytes(b"#EXTM3U\nnot-a-raster")
        for source, action, options in [
            ("bad.png", "convert", {}),
            ("source.png", "crop", dict(crop_w=64, crop_h=24, crop_x=5)),
            ("source.png", "resize", dict(width=8193)),
            ("source.png", "rotate", dict(turn=-45)),
            ("source.png", "convert", dict(filter="scale=iw:ih")),
            ("source.png", "trim", dict(duration_ms=10)),
            ("source.png", "resize", dict(width="17")),
        ]:
            execute([image_op(source, "invalid.png", action, **options)], valid=False)
        assert (root / "source.png").read_bytes() == original
        print("Media · 7 rechazos sin publicar resultados · PASS", flush=True)
if __name__ == "__main__":
    main()
