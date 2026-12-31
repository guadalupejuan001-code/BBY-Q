"""Prueba de integración de memoria. Cada plan inicia otra instancia nativa."""
from pathlib import Path
import hashlib
import json
import os
import stat
import subprocess
import tempfile

APP = Path(__file__).resolve().parents[1] / "bin" / "franky-mx"


def digest(data):
    return hashlib.sha256(data).hexdigest()


def run(root, tasks, fail=False):
    plan = root.parent / "plan.json"
    plan.write_text(json.dumps({"tasks": tasks}))
    result = subprocess.run([APP, "run", root, plan], capture_output=True, text=True, timeout=30)
    assert (result.returncode != 0) == fail, (result.returncode, result.stderr, result.stdout)
    if fail:
        return []
    events = [json.loads(row) for row in result.stdout.splitlines()]
    end = {event["task"]: event["result"] for event in events if event["event"] == "task_verified"}
    assert len(end) == len(tasks), (result.stdout, result.stderr)
    return [end[i] for i in range(len(tasks))]


def main():
    with tempfile.TemporaryDirectory() as temp:
        base = Path(temp)
        root = base / "test-franky"
        root.mkdir()
        other = base / "other-project"
        other.mkdir()

        def op(tool, action, hand=1, fail=False, **args):
            rows = run(root, [dict(tool=tool, action=action, hand=hand, **args)], fail)
            if rows:
                return rows[0]

        four = [dict(tool="notebook", action="append", kind="knowledge", hand=h,
                     title="Descubrimiento", text=f"α/β · hallazgo {h}\nrecuperado") for h in range(1, 5)]
        ids = [row["id"] for row in run(root, four)]
        assert len(set(ids)) == 4
        for h in range(1, 5):
            entry = op("notebook", "get", hand=h, id=ids[h - 1])["entry"]
            assert entry["text"] == four[h - 1]["text"] and entry["kind"] == "knowledge"
            notes = op("notebook", "list", hand=h, query="HALLAZGO")["entries"]
            assert [note["id"] for note in notes] == [ids[h - 1]]
        op("notebook", "get", hand=2, id=ids[0], fail=True)
        op("notebook", "append", kind="journal", text="falso", fail=True)
        op("notebook", "append", kind="knowledge", text="Cambios de hoy")
        first = op("notebook", "list", kind="knowledge", limit=1)
        second = op("notebook", "list", kind="knowledge", limit=1, before=first["next_before"])
        assert second["entries"][0]["id"] == ids[0]
        assert first["entries"][0]["id"] != ids[0]
        print("Memoria · cuatro cuadernos persistentes, búsqueda, permisos de mano, paginación")

        clips = [dict(tool="clipboard", action="copy", hand=h, text=f"mano {h} α") for h in range(1, 5)]
        run(root, clips)
        run(root, [dict(tool="clipboard", action="paste", hand=h, destination=f"h{h}.txt")
                   for h in range(1, 5)])
        for h in range(1, 5):
            assert (root / f"h{h}.txt").read_text() == clips[h - 1]["text"]
        assert "preview" not in op("clipboard", "peek")
        assert op("clipboard", "peek", preview=True)["preview"] == "mano 1 α"
        op("clipboard", "paste", destination="h1.txt", fail=True)
        assert (root / "h1.txt").read_text() == "mano 1 α"
        op("clipboard", "clear")
        assert op("clipboard", "peek")["empty"] and not op("clipboard", "peek", hand=2)["empty"]
        op("clipboard", "paste", destination="nada.txt", fail=True)
        assert not (root / "nada.txt").exists()
        raw = bytes(range(256)) * 200
        (root / "raw.bin").write_bytes(raw)
        info = op("clipboard", "copy", source="raw.bin")
        assert info["sha256"] == digest(raw)
        op("clipboard", "paste", destination="exact.bin")
        assert (root / "exact.bin").read_bytes() == raw
        assert op("restore", "list", source="exact.bin")["versions"][0]["sha256"] == digest(raw)
        op("clipboard", "copy", text="")
        op("clipboard", "paste", destination="empty.bin")
        assert (root / "empty.bin").read_bytes() == b""
        assert run(other, [dict(tool="clipboard", action="peek", hand=2)])[0]["empty"]
        assert not run(other, [dict(tool="notebook", action="list", kind="knowledge", hand=1)])[0]["entries"]
        assert not run(other, [dict(tool="restore", action="list", source="exact.bin", hand=2)])[0]["versions"]
        print("Memoria · portapapeles aislados por mano y proyecto, archivos binarios y vacíos")

        source = root / "historial.txt"
        versions = [b"texto original", b"v2 diferente", b"v3 final"]
        archived = []
        for data in versions:
            source.write_bytes(data)
            os.chmod(source, 0o640)
            info = op("restore", "save", source=source.name)
            assert info["sha256"] == digest(data)
            archived.append(info["version"])
        assert op("restore", "save", source=source.name)["version"] == archived[2]
        assert len(op("restore", "list", source=source.name)["versions"]) == 3
        op("restore", "recover", source=source.name, version=archived[0], destination="nueva.txt")
        assert (root / "nueva.txt").read_bytes() == versions[0]
        assert source.read_bytes() == versions[2]
        op("restore", "recover", source="raw.bin", version=archived[0], destination="no.bin", fail=True)
        op("restore", "undo", source=source.name, expected_sha256=digest(versions[2]), fail=True)
        op("restore", "undo", source=source.name, expected_sha256=digest(versions[0]), confirm=True, fail=True)
        assert source.read_bytes() == versions[2]
        for action, a, b in [("undo", 2, 1), ("undo", 1, 0), ("redo", 0, 1), ("redo", 1, 2)]:
            info = op("restore", action, source=source.name, expected_sha256=digest(versions[a]), confirm=True)
            assert info["version"] == archived[b] and source.read_bytes() == versions[b]
            assert stat.S_IMODE(source.stat().st_mode) == 0o640
        external = b"edicion fuera de FRANKY"
        source.write_bytes(external)
        op("restore", "undo", source=source.name, expected_sha256=digest(external), confirm=True)
        assert source.read_bytes() == versions[2]
        op("restore", "redo", source=source.name, expected_sha256=digest(versions[2]), confirm=True)
        assert source.read_bytes() == external
        op("restore", "undo", source=source.name, expected_sha256=digest(external), confirm=True)
        source.write_bytes(b"rama")
        op("restore", "save", source=source.name)
        op("restore", "redo", source=source.name, expected_sha256=digest(b"rama"), confirm=True, fail=True)
        assert source.read_bytes() == b"rama"
        previous = op("restore", "list", source=source.name)["versions"]
        assert any(row["sha256"] == digest(external) for row in previous)
        os.link(source, root / "linked.txt")
        op("restore", "undo", source=source.name, expected_sha256=digest(b"rama"), confirm=True, fail=True)
        assert source.read_bytes() == b"rama"
        assert not list(root.glob(".franky-restore-*"))
        print("Memoria · guardado, recuperación, deshacer/rehacer, ramas y protección ante conflictos")

        journal = op("notebook", "list", kind="journal", limit=100)["entries"]
        assert journal and any("task_verified" in x["text"] for x in journal)
        op("clipboard", "peek")
        op("restore", "list", source=source.name)
        op("notebook", "get", id=ids[0])
        assert op("notebook", "list", kind="journal", limit=100)["entries"] == journal
        assert all("hallazgo" not in x["text"] for x in journal)
        print("Memoria · registro automático de progreso sin duplicar contenido privado")


if __name__ == "__main__":
    main()
