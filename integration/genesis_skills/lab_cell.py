"""Examiner only. Static fixture build and a typed, scoped Linux transport."""
import os
from pathlib import Path
import select
import struct
import subprocess
import tempfile

import skills_i as sk

SOURCE = Path(__file__).with_suffix('.c')


class Cell:
    def __enter__(self):
        if os.geteuid() == 0:
            raise PermissionError('Use an unprivileged lab account')
        self.tmp = tempfile.TemporaryDirectory(prefix='cell-')
        wd = Path(self.tmp.name)
        exe = wd/'cell'
        subprocess.run(['/usr/bin/gcc', '-std=c11', '-O2', '-Wall', '-Wextra', '-Werror',
                        str(SOURCE.resolve()), '-o', str(exe)], cwd=wd, check=True,
                       env={'PATH': '/usr/bin:/bin', 'TMPDIR': str(wd)}, timeout=30)
        self.identity = {'source': sk.digest(SOURCE.read_bytes()), 'binary': sk.digest(exe.read_bytes())}
        self.file = tempfile.TemporaryFile(dir=wd)
        fd = self.file.fileno()
        self.proc = subprocess.Popen([str(exe), str(fd)], cwd=wd, pass_fds=(fd,), env={},
                                     stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                     stderr=subprocess.DEVNULL, bufsize=0)
        self.calls = 0
        try:
            if self.read(4) != struct.pack('=i', 1):
                raise RuntimeError('Missing isolation receipt')
        except BaseException:
            self.__exit__(True, None, None)
            raise
        return self

    def read(self, size):
        if not select.select([self.proc.stdout], [], [], 3)[0]:
            self.proc.kill()
            raise TimeoutError('Lab action timed out')
        buf = self.proc.stdout.read(size)
        if len(buf) != size:
            raise RuntimeError(f'Closed lab worker, status {self.proc.poll()}')
        return buf

    def reset(self, state):
        os.pwrite(self.file.fileno(), struct.pack('=i', sk.integer(state, 0, 31)), 0)

    def act(self, state, a, b, context, action, fault=0):
        data = sk.row([state, a, b, context, action, fault],
                      [(0, 31), (1, 6), (1, 6), (0, 1), (0, 4), (0, 1)])
        if self.proc.stdin.write(struct.pack('=6i', *data)) != 24:
            raise RuntimeError('Partial request')
        self.calls += 1
        value, cost, succeeded = struct.unpack('=3i', self.read(12))
        if os.pread(self.file.fileno(), 4, 0) != struct.pack('=i', value):
            raise RuntimeError('Observation does not match file')
        return value, cost, succeeded

    def __exit__(self, exc, *_):
        self.proc.stdin.close()
        self.proc.stdout.close()
        try:
            status = self.proc.wait(timeout=3)
        except subprocess.TimeoutExpired:
            self.proc.kill()
            self.proc.wait()
            raise
        finally:
            self.file.close()
            self.tmp.cleanup()
        if status and not exc:
            raise RuntimeError(f'Lab worker failed: {status}')
