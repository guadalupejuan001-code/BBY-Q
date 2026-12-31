"""Emisor de objetos durante la compilación; no se usa al ejecutar FRANKY."""
import ctypes as C, sys
L=C.CDLL("libLLVM.so.19.1")
P=C.c_void_p; I=C.c_int; S=C.c_char_p
def bind(name, restype, *params):
    f=getattr(L,name); f.restype=restype; f.argtypes=params; return f
for n in ("TargetInfo","Target","TargetMC","AsmPrinter"):
    bind("LLVMInitializeX86"+n,None)()
ctx=bind("LLVMContextCreate",P)()
buf=P(); mod=P(); msg=P()
def die(msg):
    raise RuntimeError(C.string_at(msg).decode() if msg else "Error LLVM")
if bind("LLVMCreateMemoryBufferWithContentsOfFile",I,S,C.POINTER(P),C.POINTER(P))(sys.argv[1].encode(),C.byref(buf),C.byref(msg)):die(msg)
if bind("LLVMParseIRInContext",I,P,P,C.POINTER(P),C.POINTER(P))(ctx,buf,C.byref(mod),C.byref(msg)):die(msg)
triple=b"x86_64-linux-gnu"; target=P()
if bind("LLVMGetTargetFromTriple",I,S,C.POINTER(P),C.POINTER(P))(triple,C.byref(target),C.byref(msg)):die(msg)
tm=bind("LLVMCreateTargetMachine",P,P,S,S,S,I,I,I)(target,triple,b"x86-64",b"",3,2,0)
if not tm:raise RuntimeError("No target machine")
dl=bind("LLVMCreateTargetDataLayout",P,P)(tm)
dlstr=bind("LLVMCopyStringRepOfTargetData",P,P)(dl)
bind("LLVMSetTarget",None,P,S)(mod,triple)
bind("LLVMSetDataLayout",None,P,S)(mod,C.string_at(dlstr))
passopt=bind("LLVMCreatePassBuilderOptions",P)()
err=bind("LLVMRunPasses",P,P,S,P,P)(mod,b"default<O3>",tm,passopt)
if err:die(bind("LLVMGetErrorMessage",P,P)(err))
if bind("LLVMVerifyModule",I,P,I,C.POINTER(P))(mod,2,C.byref(msg)):die(msg)
if bind("LLVMTargetMachineEmitToFile",I,P,P,S,I,C.POINTER(P))(tm,mod,sys.argv[2].encode(),1,C.byref(msg)):die(msg)
bind("LLVMDisposePassBuilderOptions",None,P)(passopt)
bind("LLVMDisposeModule",None,P)(mod)
bind("LLVMDisposeTargetMachine",None,P)(tm)
bind("LLVMContextDispose",None,P)(ctx)
