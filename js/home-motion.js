// 3D dots on the homepage: a cherry blossom turns into a globe, then a landscape.
function bloom(cv){
  var gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});if(!gl)return null;
  var N=11000,A=[],B=[],C=[],R=[],K=[],rnd=Math.random,PI=Math.PI,i;
  for(i=0;i<N;i++){
    var q=rnd(),x,y,z,k;
    if(q<.93){ // five petals
      var p=i%5,u=Math.pow(rnd(),.6),v=rnd()*2-1,e=rnd();
      if(e<.24)v=v<0?-1:1;else if(e<.36)u=1;else if(e<.5)v=Math.round(v*4)/4;
      var w=.45*Math.pow(Math.sin(PI*.9*Math.pow(u*.99+.01,1.1)),.68),L=.08+u*(1-.17*Math.max(0,1-Math.abs(v)*1.7)*u*u*u-.13*Math.pow(Math.abs(v),3)*u*u*u);
      var a=p*2*PI/5+PI/2,yy=v*w;
      x=L*Math.cos(a)-yy*Math.sin(a);y=L*Math.sin(a)+yy*Math.cos(a);z=.3*u*u-.1+.13*v*v*u+(p%2)*.04;k=.15+.5*(1-u);
    }else{ // stamens
      var s=(i%24),sa=s/24*2*PI+.13,sl=.2+.14*((s*7)%5)/5,t=rnd()<.45?1:rnd();
      x=Math.cos(sa)*sl*t;y=Math.sin(sa)*sl*t;z=.42*t*(1.2-.4*t);
      if(t===1){x+=(rnd()-.5)*.035;y+=(rnd()-.5)*.035;z+=(rnd()-.5)*.035}k=1;
    }
    A.push(x*1.12,y*1.12,z*1.12);
    var f=(i+.5)/N,la=Math.acos(1-2*f),lo=PI*(1+Math.sqrt(5))*i; // globe
    if(i%3===0){lo=Math.round(lo/(PI/12))*(PI/12)}else if(i%3===1){la=Math.round(la/(PI/14))*(PI/14)}
    B.push(Math.sin(la)*Math.cos(lo)*.98,Math.cos(la)*.98,Math.sin(la)*Math.sin(lo)*.98);
    C.push(((i%110)/109-.5)*4.2,-.35,(Math.floor(i/110)/99-.5)*3.6); // terrain
    R.push(rnd());K.push(k);
  }
  var vs='attribute vec3 a,b,c;attribute float r,k;uniform float t,m,sx,dpr,tw;uniform vec2 p,o;uniform float sc;varying vec3 col;varying float al;'+
  'mat3 rx(float q){float c=cos(q),s=sin(q);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}mat3 ry(float q){float c=cos(q),s=sin(q);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}mat3 rz(float q){float c=cos(q),s=sin(q);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}'+
  'float st(float x){x=clamp(x,0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}'+
  'void main(){float s=mod(m,3.);float f=st((fract(s)-r*.35)/.65);float w=floor(s);'+
  'vec3 A=rx(-.52+.16*sin(t*.5))*ry(.22*sin(t*.37))*rz(t*.16)*a;'+
  'vec3 B=rx(.38)*ry(t*.28)*b;vec3 C=c;C.y+=.2*sin(c.x*2.1+t*.9)+.17*sin(c.z*2.7-t*.7+c.x)+.07*sin(c.x*6.-t*1.3);float hh=C.y;C.x*=tw;C=rx(.42)*C;'+
  'vec3 P,Q;float g1,g2;if(w<.5){P=A;Q=B;g1=0.;g2=1.;}else if(w<1.5){P=B;Q=C;g1=1.;g2=2.;}else{P=C;Q=A;g1=2.;g2=0.;}'+
  'float mid=sin(f*3.14159);float an=r*40.;vec3 X=mix(P,Q,f)+mid*.34*vec3(cos(an+t),sin(an*1.7+t),sin(an*.6));'+
  'X=ry(p.x*.35)*rx(p.y*.25)*X;float d=3.4-X.z;vec2 y=X.xy*sc*2.6/d;'+
  'gl_Position=vec4(y.x+o.x,y.y*sx+o.y,0.,1.);'+
  'float dep=clamp((X.z+1.2)/2.4,0.,1.);gl_PointSize=dpr*(1.35+2.1*dep+(k>.9&&w<.5?.5*(1.-f):0.));'+
  'vec3 pk=mix(vec3(1.,.80,.90),vec3(.94,.31,.56),k);vec3 bl=mix(vec3(.55,.62,1.),vec3(.95,.45,.75),b.y*.5+.5);vec3 te=mix(vec3(.42,.38,.95),vec3(1.,.55,.75),clamp(hh*1.3+.95,0.,1.));'+
  'vec3 c1=g1<.5?pk:(g1<1.5?bl:te),c2=g2<.5?pk:(g2<1.5?bl:te);col=mix(c1,c2,f);al=.3+.7*dep;}';
  var fs='precision mediump float;varying vec3 col;varying float al;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.2,d)*al;gl_FragColor=vec4(col*a,a);}';
  function sh(ty,s){var o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o}
  var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
  [['a',A,3],['b',B,3],['c',C,3],['r',R,1],['k',K,1]].forEach(function(x){var l=gl.getAttribLocation(pr,x[0]);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(x[1]),gl.STATIC_DRAW);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,x[2],gl.FLOAT,false,0,0)}});
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;
  var U={};['t','m','sx','dpr','tw','p','o','sc'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n)});
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,px=0,py=0,tx=0,ty=0,raf=0,dead=false,T=0,last=0;
  var HOLD=4.5,MOVE=2.6,stack=window.matchMedia('(max-width: 760px), (orientation: portrait)');
  function mv(e){var b=cv.getBoundingClientRect();tx=((e.clientX-b.left)/b.width-.5)*2;ty=((e.clientY-b.top)/b.height-.5)*2;tx=Math.max(-1.5,Math.min(1.5,tx));ty=Math.max(-1.5,Math.min(1.5,ty))}
  function draw(){
    var dpr=Math.min(window.devicePixelRatio||1,2),w=Math.round(cv.clientWidth*dpr),h=Math.round(cv.clientHeight*dpr);if(!w||!h)return;
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    var ch=cv.clientHeight,cw=cv.clientWidth,st=stack.matches,low=ch<760,off=st?.02:low?-.42:-.34;
    var rad=Math.min(.285*cw,(st?.265:low?.2:.228)*ch),scl=rad/(.3825*cw);
    var cyc=T/(HOLD+MOVE),n=Math.floor(cyc),fr=Math.max(0,((cyc-n)*(HOLD+MOVE)-HOLD)/MOVE);
    gl.uniform1f(U.t,T);gl.uniform1f(U.m,(n%3)+Math.min(fr,.9999));gl.uniform1f(U.sx,w/h);gl.uniform1f(U.dpr,dpr*Math.max(.8,Math.min(1.25,cw/620)));
    gl.uniform1f(U.tw,Math.max(1,.76/scl));gl.uniform2f(U.p,px,py);gl.uniform2f(U.o,0,off);gl.uniform1f(U.sc,scl);gl.drawArrays(gl.POINTS,0,N);
  }
  function loop(now){if(dead)return;raf=requestAnimationFrame(loop);var dt=Math.min(.05,(now-last)/1000||0);last=now;T+=dt;px+=(tx-px)*.05;py+=(ty-py)*.05;draw()}
  if(still){T=1;draw();window.addEventListener('resize',draw)}else{window.addEventListener('pointermove',mv);raf=requestAnimationFrame(loop)}
  return function(){dead=true;cancelAnimationFrame(raf);window.removeEventListener('pointermove',mv);window.removeEventListener('resize',draw)};
}
(function(){
  var cv=document.getElementById('dots');if(!cv)return;
  var ok=null;try{ok=bloom(cv)}catch(e){}
  if(!ok){var i=new Image();i.alt='';i.className='fill';i.src=matchMedia('(max-width: 760px), (orientation: portrait)').matches?'images/home/blossom-phone.jpg':'images/home/blossom.jpg';cv.replaceWith(i)}
})();
