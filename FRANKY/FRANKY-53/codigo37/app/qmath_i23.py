"""Small dense Hermitian matrices. Runtime needs only Python's standard library."""
from math import copysign, hypot, sqrt, fsum


def dot(x, y):
    return fsum(a*b for a,b in zip(x,y,strict=True))


def eye(n):
    return [[float(i==j) for j in range(n)] for i in range(n)]


def add(x,y,k=1):
    return [[a+k*b for a,b in zip(u,v,strict=True)] for u,v in zip(x,y,strict=True)]


def linear(coeff,basis):
    n=len(basis[0])
    return [[sum(c*M[i][j] for c,M in zip(coeff,basis,strict=True))
             for j in range(n)] for i in range(n)]


def inner(x,y):
    return fsum((a.conjugate()*b).real for u,v in zip(x,y,strict=True)
                for a,b in zip(u,v,strict=True))


def distance(a,b):
    d=add(a,b,-1)
    return sqrt(inner(d,d))


def eig(matrix):
    """Cyclic Jacobi. Eigenvectors are returned as a list of columns."""
    a=[list(row) for row in matrix]
    n=len(a)
    v=eye(n)
    tol=max(1.,max(abs(x) for row in a for x in row))*2.e-15
    for _ in range(90):
        changed=False
        for i in range(n):
            for j in range(i+1,n):
                r=abs(a[i][j])
                if r<=tol:continue
                changed=True
                tau=(a[j][j].real-a[i][i].real)/(2*r)
                tangent=copysign(1.,tau)/(abs(tau)+hypot(1.,tau))
                c=1./hypot(1.,tangent)
                s=a[i][j]*(c*tangent/r)
                for k in range(n):
                    if k!=i and k!=j:
                        u,w=a[k][i],a[k][j]
                        a[k][i]=c*u-s.conjugate()*w
                        a[k][j]=s*u+c*w
                        a[i][k],a[j][k]=a[k][i].conjugate(),a[k][j].conjugate()
                    u,w=v[k][i],v[k][j]
                    v[k][i],v[k][j]=c*u-s.conjugate()*w,s*u+c*w
                a[i][i]=a[i][i].real-tangent*r
                a[j][j]=a[j][j].real+tangent*r
                a[i][j]=a[j][i]=0.
        if not changed:break
    else:raise ArithmeticError('La diagonalización no convergió')
    order=sorted(range(n),key=lambda j:a[j][j].real)
    return [a[j][j].real for j in order],[[row[j] for row in v] for j in order]


def rebuild(values,vectors):
    n=len(values)
    return [[sum(x*u[i]*u[j].conjugate() for x,u in zip(values,vectors,strict=True))
             for j in range(n)] for i in range(n)]


def positive(matrix,unit_trace):
    values,vectors=eig(matrix)
    theta=0.
    if unit_trace:
        # Euclidean simplex projection, including the rank-deficient boundary.
        for j in range(len(values)):
            theta=(fsum(values[j:])-1)/(len(values)-j)
            if values[j]>=theta:break
    return rebuild([max(0.,x-theta) for x in values],vectors)


def marginal(m,keep=0):
    def idx(i,k):
        return 2*i+k if keep==0 else 2*k+i
    return [[sum(m[idx(i,k)][idx(j,k)] for k in range(2))for j in range(2)]for i in range(2)]


def tp(m):
    # Normalized Choi in input ⊗ output order, Tr_out J = I/2.
    r=marginal(m)
    return [[m[i][j]+(0.25*(i==j)-0.5*r[i//2][j//2])*(i%2==j%2)
             for j in range(4)]for i in range(4)]


def physical(raw,channel):
    if not channel:return positive(raw,True),1
    # Dykstra projection onto CP and TP. Convergence requires primal feasibility.
    x=raw
    p=q=[[0.]*4 for _ in range(4)]
    for iteration in range(1,2001):
        u=add(x,p)
        y=positive(u,False)
        p=add(u,y,-1)
        w=add(y,q)
        z=tp(w)
        q=add(w,z,-1)
        if distance(x,z)<1e-11 and distance(z,y)<2e-11 and min(eig(z)[0])>=-2e-11:
            return z,iteration
        x=z
    raise ArithmeticError('La proyección de canal no convergió con la tolerancia exigida')


def gram(rows,n):
    return [[fsum(w*a[i]*a[j] for a,y,w in rows)for j in range(n)]for i in range(n)]


def geometry(rows,n):
    values,vectors=eig(gram(rows,n))
    top=max(values)
    threshold=max(top*1e-12,1e-15)
    k=sum(x<=threshold for x in values)
    condition=sqrt(top/values[k])if k<n else None
    return n-k,condition,vectors[:k],values[k:],vectors[k:]


def fit(rows,n,spec):
    rank,_,_,values,vectors=spec
    if rank!=n:raise ValueError('Rango insuficiente')
    rhs=[fsum(a[i]*y*w for a,y,w in rows) for i in range(n)]
    scales=[dot(rhs,u)/s for s,u in zip(values,vectors,strict=True)]
    return [dot(scales,col)for col in zip(*vectors,strict=True)]


def encode(m):
    return [[[float(z.real),float(z.imag)]for z in row]for row in m]


def unpack(p):
    """Diagonal, then real and imaginary parts of the upper triangle."""
    if len(p)!=16:raise ValueError('Programa de dimensión incorrecta')
    m=[[0.]*4 for _ in range(4)]
    k=4
    for i in range(4):
        m[i][i]=p[i]
        for j in range(i+1,4):
            m[i][j]=complex(p[k],p[k+1])
            m[j][i]=m[i][j].conjugate()
            k+=2
    return m
