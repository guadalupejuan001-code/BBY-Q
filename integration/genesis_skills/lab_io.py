"""Bounded binary file interface. Reuse the verified I.4 worker protocol."""
import os
from pathlib import Path
import struct
import subprocess
import tempfile

from lab_cell import Cell
import skills_i as sk
from skill_graph import digest

SOURCE = Path(__file__).with_suffix('.c')
PIN = digest([sk.digest(f.read_bytes()) for f in (SOURCE,SOURCE.with_name('lab_cell.c'))])


class FileLab(Cell):
    def __enter__(self):
        if os.geteuid()==0:
            raise PermissionError('Unprivileged Linux required')
        self.tmp = tempfile.TemporaryDirectory(prefix='bb-io-')
        folder=Path(self.tmp.name)
        exe=folder/'io'
        subprocess.run(['/usr/bin/gcc','-std=c11','-O2','-Wall','-Wextra','-Werror',
                        str(SOURCE.resolve()),'-o',exe],cwd=folder,timeout=20,check=True,
                       env={'PATH':'/usr/bin:/bin','TMPDIR':str(folder)})
        self.file=tempfile.TemporaryFile(dir=folder)
        fd=self.file.fileno()
        self.proc=subprocess.Popen([str(exe),str(fd)],cwd=folder,pass_fds=(fd,),env={},
                                   stdin=subprocess.PIPE,stdout=subprocess.PIPE,
                                   stderr=subprocess.DEVNULL,bufsize=0)
        self.calls=0
        try:
            if self.read(4)!=struct.pack('=i',1):
                raise RuntimeError('Isolation failed')
        except BaseException:
            self.__exit__(True,None,None)
            raise
        return self

    def probe(self,size,offset,count):
        sk.row([size,offset,count],[(0,32),(0,32),(1,32)])
        fd=self.file.fileno()
        original=bytes(range(1,size+1))
        os.ftruncate(fd,0)
        if os.pwrite(fd,original,0)!=size:
            raise RuntimeError('Initial file mismatch')
        if self.proc.stdin.write(struct.pack('=2i',offset,count))!=8:
            raise RuntimeError('Short message')
        self.calls+=1
        previous,available,got,sent,final,zeros=struct.unpack('=6i',self.read(24))
        actual=os.pread(fd,65,0)
        expected=original[:offset].ljust(offset,b'\0')+bytes(range(128,128+count))+original[offset+count:]
        if (actual!=expected or os.fstat(fd).st_size!=final or previous!=size or sent!=count
                or zeros!=actual.count(b'\0') or available!=len(original[offset:])
                or got!=len(original[offset:offset+count])):
            raise RuntimeError('Independent byte check failed')
        return dict(available=available,read=got,final=final,gap=zeros,content_sha256=sk.digest(actual))


def run(g,name,size,offset,count):
    """Predict first. Verify one file operation and bind its receipt to an ID."""
    import skills_i2 as i2
    from skill_graph import rights
    key='io:'+i2.check_name(name)
    data=sk.row([size,offset,count],[(0,32),(0,32),(1,32)])
    fields=dict(available='i2:io-available',gap='i2:io-gap',final='i2:io-final',read='page:io-read')
    detector='i2:io-disagreement'
    src=rights(PIN,'own-synthetic',True)
    with g.transaction():
        pins={}
        for node in [*fields.values(),detector]:
            rec=g.node(node)
            if rec['provenance']!=src:
                raise ValueError('Source mismatch')
            g.payload(rec)
            pins[node]=digest(rec)
        fp=digest([data,pins])
        saved=g.event(key)
        if saved:
            if saved['data']['fp']!=fp:
                raise ValueError('File test identity conflict')
            return dict(**saved['data']['result'],replayed=True)
        predictions={field:g.predict(node,[[*data]+[0]*(5 if field=='read' else 1)])[0]
                     for field,node in fields.items()}
        with FileLab() as lab:
            actual=lab.probe(*data)
        discrepancy=g.predict(detector,[[predictions['read'],actual['read'],size,offset]])[0]
        observed={k:actual[k] for k in fields}
        answer=dict(inputs=data,predicted=predictions,observed=observed,
                    content_sha256=actual['content_sha256'],learned_read_discrepancy=discrepancy,
                    verified=observed==predictions and discrepancy==0)
        g.log(key,'typed_file_measurement',src,fp=fp,result=answer,pins=pins)
    return dict(**answer,replayed=False)
