// Cada tupla especifica aridad, tamaño inicial, radio de ajuste, oráculo y, opcionalmente, dominio.
const abs=Math.abs, hi=Math.max, lo=Math.min, q=Math.floor, r=(u,v)=>u-v*q(u/v)
export const familias = {
  planos:[
    [1,7,310000,a=>17-8*a],
    [2,9,47,(a,b)=>3*b-2*a+7],
    [3,10,10000,(a,b,c)=>a+c-2*b],
    [4,12,35,(a,b,c,d)=>a-b+c-d],
    [4,21,180000,(a,b,c,d)=>3*a+2*b-c+4*d-5]
  ],
  productos:[
    [1,10,91,a=>a*a-5*a+6],
    [2,14,34000,(a,b)=>(a-b)*(a+b)],
    [3,15,64,(a,b,c)=>a*b-c],
    [4,21,30,(a,b,c,d)=>a*d-b*c],
    [4,28,50,(a,b,c,d)=>(a+c)*(b-d)]
  ],
  cocientes:[
    [1,20,98,a=>r(a,7)],
    [2,17,78,(a,b)=>q((a+b)/2)],
    [2,25,39,(a,b)=>r(a,abs(b)+1)],
    [3,18,135,(a,b,c)=>q((a+2*b+c)/4)],
    [4,31,60,(a,b,c,d)=>r(a+b-c-d,11)]
  ],
  distancias:[
    [1,14,53,a=>abs(a-3)],
    [2,12,210000,(a,b)=>abs(a-b)],
    [3,19,160,(a,b,c)=>hi(a,b,c)-lo(a,b,c)],
    [4,18,86,(a,b,c,d)=>abs(a-c)+abs(b-d)],
    [4,25,31,(a,b,c,d)=>hi(abs(a-b),abs(c-d))]
  ],
  compuertas:[
    [1,15,44,a=>a<0?2*a:a+2],
    [2,16,52,(a,b)=>a>b?1:0],
    [3,17,58,(a,b,c)=>a<0?b:c],
    [3,23,28,(a,b,c)=>a<b?c:-c],
    [4,26,36,(a,b,c,d)=>a<=b?c:d]
  ],
  bits:[
    [1,12,120,a=>a^(a>>1),'positivo'],
    [2,13,4080,(a,b)=>a^b,'positivo'],
    [3,22,252,(a,b,c)=>(a&b)|c,'positivo'],
    [4,20,64,(a,b,c,d)=>a^b^c^d,'positivo'],
    [4,23,111,(a,b,c,d)=>(a&b)^(c&d),'positivo']
  ],
  mezclas:[
    [1,23,89,a=>q(abs(a)/3)+r(a,2)],
    [2,25,55,(a,b)=>hi(0,abs(a-b)-4)],
    [3,28,30,(a,b,c)=>lo(a,b)*hi(b,c)],
    [4,27,49,(a,b,c,d)=>hi(a+b,c+d)-lo(a,c)],
    [4,34,39,(a,b,c,d)=>abs(a*d-b*c)+abs(a-c)]
  ],
  vinculadas:[
    [2,10,48,(a,b)=>b+2,'vinculo'],
    [2,14,200,(a,b)=>a*b,'vinculo'],
    [3,16,50,(a,b,c)=>a+b-c,'vinculo'],
    [4,15,62,(a,b,c,d)=>b+d,'vinculo'],
    [4,22,39,(a,b,c,d)=>a*d+b*c,'vinculo']
  ]
}
// Cada par da observaciones idénticas incluso en las cuatro consultas y discrepa en cada prueba.
export const controles=[
  [2,12,70, a=>a, (a,b)=>b],
  [3,16,92, (a,b,c)=>a+c, (a,b,c)=>b+c],
  [4,20,55, (a,b,c,d)=>a*c-d, (a,b,c,d)=>b*c-d]
]
