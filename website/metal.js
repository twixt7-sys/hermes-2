// The two silver brackets and the white T, as lit 3D shapes. site.js decides where they go and when to redraw.
// Sizes: "arm" is how far the slanted part reaches sideways, "bar" is half the thickness, both in page pixels.
const metal = (() => {
  // One bracket in logo units, measured from its corner: end of the slanted part, corner, end of the straight part.
  const REACH = 73, RISE = 62, DROP = 93;
  // The T, in the same units, measured from the middle of the logo.
  const LETTER = [[82, 91], [210, 91], [195, 122], [153, 122], [153, 228], [123, 242], [123, 122], [67, 122]].map(([x, y]) => [x - 137.5, y - 155]);

  const unit = ([x, y]) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const angle = ([x, y]) => Math.atan2(y, x);

  // Every corner: 3 numbers for which end it belongs to, 2 for the push outward, 3 for a fixed position, 3 for the way it faces, 1 for how far it is from the middle of the bar.
  function band(out, ring, rows) {
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length];
      for (let j = 0; j + 1 < rows.length; j++) {
        const [o0, z0] = rows[j], [o1, z1] = rows[j + 1], slope = Math.hypot(o1 - o0, z1 - z0) || 1, side = (z0 - z1) / slope, up = (o1 - o0) / slope;
        const corner = (e, o, z) => out.push(...e.end, ...e.push(o), ...e.fixed(o), z, e.face[0] * side, e.face[1] * side, up, Math.max(0, o));
        corner(a, o0, z0); corner(b, o0, z0); corner(b, o1, z1);
        corner(a, o0, z0); corner(b, o1, z1); corner(a, o1, z1);
      }
    });
  }

  // A bar with a ridge down the middle, like an ingot, and round ends.
  function barShape() {
    const d0 = unit([-REACH, RISE]), o0 = [-d0[1], d0[0]].map((n) => -n * Math.sign(-d0[1])), o1 = [-1, 0], i0 = o0.map((n) => -n), i1 = [1, 0];
    const ends = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], ring = [];
    const put = (end, push, face) => ring.push({ end: ends[end], push: (o) => [push[0] * o, push[1] * o], fixed: () => [0, 0], face });
    const arc = (end, from, to, steps) => {
      let a = angle(from), b = angle(to);
      while (b - a > Math.PI + 0.001) b -= Math.PI * 2;
      while (b - a < -Math.PI - 0.001) b += Math.PI * 2;
      for (let i = 0; i <= steps; i++) { const t = a + ((b - a) * i) / steps, n = [Math.cos(t), Math.sin(t)]; put(end, n, n); }
    };
    const tip = d0.map((n) => -n), k = 1 + i0[0] * i1[0] + i0[1] * i1[1], miter = [(i0[0] + i1[0]) / k, (i0[1] + i1[1]) / k];
    arc(0, i0, tip, 28); arc(0, tip, o0, 28);
    arc(1, o0, o1, 20);
    arc(2, o1, [0, 1], 28); arc(2, [0, 1], i1, 28);
    put(1, miter, i1); put(1, miter, i0);
    const out = [];
    band(out, ring, [[0, 0.62], [0.045, 0.612], [0.86, 0.2], [0.965, 0.1], [1, -0.02], [1, -0.9]]);
    return out;
  }

  function letterShape() {
    const n = LETTER.length, ring = [];
    LETTER.forEach((v, i) => {
      const a = LETTER[(i + n - 1) % n], b = LETTER[(i + 1) % n], e0 = unit([v[0] - a[0], v[1] - a[1]]), e1 = unit([b[0] - v[0], b[1] - v[1]]);
      const n0 = [e0[1], -e0[0]], n1 = [e1[1], -e1[0]], k = 1 + n0[0] * n1[0] + n0[1] * n1[1], miter = [(n0[0] + n1[0]) / k, (n0[1] + n1[1]) / k];
      const put = (face) => ring.push({ end: [0, 0, 0], push: () => [0, 0], face, fixed: (o) => (o > 0 && e0[0] * e1[1] - e0[1] * e1[0] > 0 ? [v[0] + face[0] * o, v[1] + face[1] * o] : [v[0] + miter[0] * o, v[1] + miter[1] * o]) });
      if (e0[0] * e1[1] - e0[1] * e1[0] > 0) {
        const from = angle(n0); let to = angle(n1); while (to < from) to += Math.PI * 2;
        for (let s = 0; s <= 6; s++) { const t = from + ((to - from) * s) / 6; put([Math.cos(t), Math.sin(t)]); }
      } else { put(n0); put(n1); }
    });
    const out = [], IN = -4.2, TOP = 0.5;
    band(out, ring, [[IN, TOP], [1.2, 0.36], [3.5, 0.2], [3.5, -0.62]]);
    // the flat front: the bar, then the stem
    const inset = LETTER.map((v, i) => ring.find((e) => { const f = e.fixed(0); return f[0] === v[0] && f[1] === v[1]; }).fixed(IN));
    const flat = (...ids) => ids.forEach((i) => out.push(0, 0, 0, 0, 0, inset[i][0], inset[i][1], TOP, 0, 0, 1, 0));
    flat(0, 1, 2, 0, 2, 7); flat(6, 3, 4, 6, 4, 5);
    return out;
  }

  const VERTEX = `attribute vec3 end;attribute vec2 push;attribute vec3 fixedAt;attribute vec3 face;attribute float across;
  uniform vec2 A,B,C,pivot,seen,view;uniform vec4 box;uniform float bar,unit,side,deep;uniform mat3 turn;
  varying vec3 N,Q;varying float T;varying vec2 F;
  void main(){vec2 p=(end.x*A+end.y*B+end.z*C)+push*bar+fixedAt.xy*unit;
    vec3 q=turn*vec3((p-pivot)*side,fixedAt.z*deep);float k=1500./(1500.-q.z);
    vec2 at=q.xy*k+pivot*side;N=turn*vec3(face.xy*side,face.z);T=across;F=face.xy*side;Q=vec3(at+seen,q.z);
    gl_Position=vec4((at.x-box.x)/box.z*2.-1.,1.-(at.y-box.y)/box.w*2.,-q.z/900.,1.);}`;

  // The studio the metal mirrors: a big tilted window up left that fades downward, a tall strip on the right, a low strip, and dark between them.
  const FRAGMENT = `precision highp float;varying vec3 N,Q;varying float T;varying vec2 F;
  uniform vec2 lamp,view;uniform vec3 screen;uniform float enamel,flash,side;
  float pane(vec2 p,vec2 c,vec2 h,float s){vec2 d=abs(p-c)-h;return smoothstep(s,-s,max(d.x,d.y));}
  float studio(vec3 r){vec2 p=r.xy/(1.+max(r.z,-.6))*1.55-lamp;vec2 q=vec2(p.x*.93-p.y*.37,p.x*.37+p.y*.93);
    float c=pane(q,vec2(-.80,-1.02),vec2(1.25,.78),.03)*(.55+.45*smoothstep(-.2,-1.3,q.y+q.x*.35));
    c=max(c,.80*pane(q,vec2(-.62,.10),vec2(.62,.035),.012));
    c=max(c,.92*pane(q,vec2(.98,.10),vec2(.12,.42),.02));
    c=max(c,.50*pane(q,vec2(.66,.02),vec2(.025,.60),.01));
    c=max(c,.60*pane(q,vec2(.30,1.00),vec2(.70,.10),.03));
    return c;}
  void main(){vec3 n=normalize(N),v=normalize(vec3((view*.5-Q.xy)*.5,1300.-Q.z));
    vec2 run=normalize(vec2(-n.y,n.x)+1e-5),drift=(Q.xy-view*.5)/view.y;
    float metal=1.-enamel;
    vec3 m=normalize(n+vec3(run*dot(drift,run)*.62+drift*.08+normalize(F+1e-5)*(T-.45)*.17*metal,0.)*(1.-enamel*.7));
    vec3 r=reflect(-v,m);float s=0.;
    for(int i=0;i<4;i++){float t=(float(i)-1.5)*.007;s+=studio(normalize(r+vec3(t,-t,0.)));}s*=.25;
    float lit=dot(n.xy,vec2(-.62,-.78)),edge=pow(1.-clamp(dot(n,v),0.,1.),3.);
    vec3 col;
    if(enamel<.5){
      float body=clamp(.55+.72*lit,.18,.98);
      float c=body*(.52+.20*s)+.26*s*smoothstep(-.6,.45,lit)+.08*s;
      c+=edge*.10+flash*.35*s;
      col=vec3(c)*vec3(.985,.992,1.);
      float inward=smoothstep(-.05,.45,dot(n.xy*side,vec2(.62,.78)));
      col+=screen*(.20+.80*inward)*(1.-s*.7);
    }else{
      float body=.985+.30*lit;
      col=vec3(min(body,1.));col=mix(col,vec3(.76+.24*s),.06+.35*edge);col*=smoothstep(-1.1,.05,n.z)*.55+.45;
    }
    gl_FragColor=vec4(clamp(col,0.,1.),1.);}`;

  // A soft shadow on whatever lies under a bar.
  const PLANE = `attribute vec2 at;uniform vec4 box;varying vec2 P;void main(){P=box.xy+(at*.5+.5)*box.zw;gl_Position=vec4(at.x,-at.y,.99,1.);}`;
  const SHADE = `precision highp float;varying vec2 P;uniform vec2 A,B,C;uniform float bar,side,dark;
  float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
  void main(){vec2 p=(P-vec2(bar*.35,bar*.75))*side;float d=min(seg(p,A,B),seg(p,B,C))-bar;float s=bar*1.5;
    float a=dark*(.62*smoothstep(s,-s*.5,d)+.38*smoothstep(bar*.4,-bar*.2,d));gl_FragColor=vec4(0.,0.,0.,a);}`;

  const LAYOUT = [["end", 3], ["push", 2], ["fixedAt", 3], ["face", 3], ["across", 1]];

  // One piece of metal with its own canvas, so nothing is ever copied. Gives the function that draws it, or null when this computer cannot.
  async function forge(canvas, shape) {
    // Without a graphics card this would freeze the page. Then there is no metal, and the drawn brackets stay.
    const gl = canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
    if (!gl) return null;
    const program = (vertex, fragment, inputs, from) => {
      const p = gl.createProgram();
      for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
        const s = gl.createShader(type);
        gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(p, s);
      }
      inputs.forEach((name, i) => gl.bindAttribLocation(p, from + i, name));
      gl.linkProgram(p);
      return p;
    };
    const lit = program(VERTEX, FRAGMENT, LAYOUT.map(([name]) => name), 0), soft = program(PLANE, SHADE, ["at"], LAYOUT.length), both = [lit, soft];
    // The graphics card prepares the programs in the background. Asking for them too early would freeze the page.
    const parallel = gl.getExtension("KHR_parallel_shader_compile");
    do await new Promise((done) => setTimeout(done, 20)); while (parallel && !gl.isContextLost() && !both.every((p) => gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR)));
    if (!both.every((p) => gl.getProgramParameter(p, gl.LINK_STATUS))) return null;
    const names = (p) => { const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const { name } = gl.getActiveUniform(p, i); u[name] = gl.getUniformLocation(p, name); } return u; };
    const U = names(lit), W = names(soft);
    const feed = (numbers) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(numbers), gl.STATIC_DRAW); };
    feed(shape);
    LAYOUT.reduce((offset, [, size], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, size, gl.FLOAT, false, 48, offset); return offset + size * 4; }, 0);
    feed([-1, -1, 1, -1, -1, 1, 1, 1]);
    gl.enableVertexAttribArray(LAYOUT.length); gl.vertexAttribPointer(LAYOUT.length, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL); gl.clearColor(0, 0, 0, 0);

    // side 1 holds the top left corner, side -1 the bottom right one. No arm means the T.
    return ({ side = 1, arm = 0, bar = 0, unit: size = 0, seen, view, pivot = [0, 0], tilt, lamp, screen = [0, 0, 0], shadow = 0, flash = 0, box, sharp }) => {
      const w = Math.round(box[2] * sharp), h = Math.round(box[3] * sharp);
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const s = arm / REACH, A = [arm, -RISE * s], C = [0, DROP * s];
      if (shadow && arm) {
        gl.disable(gl.DEPTH_TEST); gl.useProgram(soft);
        gl.uniform4fv(W.box, box); gl.uniform2fv(W.A, A); gl.uniform2f(W.B, 0, 0); gl.uniform2fv(W.C, C);
        gl.uniform1f(W.bar, bar); gl.uniform1f(W.side, side); gl.uniform1f(W.dark, shadow);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.enable(gl.DEPTH_TEST); gl.useProgram(lit);
      gl.uniformMatrix3fv(U.turn, false, spin(tilt));
      gl.uniform2fv(U.A, A); gl.uniform2f(U.B, 0, 0); gl.uniform2fv(U.C, C); gl.uniform2fv(U.pivot, pivot); gl.uniform2fv(U.seen, seen); gl.uniform2fv(U.view, view);
      gl.uniform4fv(U.box, box); gl.uniform1f(U.bar, bar); gl.uniform1f(U.unit, size); gl.uniform1f(U.side, side); gl.uniform1f(U.deep, arm ? bar : size * 26);
      gl.uniform2fv(U.lamp, lamp); gl.uniform3fv(U.screen, screen); gl.uniform1f(U.enamel, arm ? 0 : 1); gl.uniform1f(U.flash, flash);
      gl.drawArrays(gl.TRIANGLES, 0, shape.length / 12);
    };
  }

  // Prepares the pieces one after the other, because the second and third go faster. Two brackets, then the T if there is one.
  async function start(canvases) {
    const bar = barShape(), draw = [];
    for (const [i, canvas] of canvases.entries()) draw.push(await forge(canvas, i < 2 ? bar : letterShape()));
    return draw.every(Boolean) ? draw : null;
  }

  // Turns a point the way the shader does, and returns where it lands on the page, measured from the bracket's corner.
  const spin = ([rx, ry]) => { const [cx, sx, cy, sy] = [Math.cos(ry), Math.sin(ry), Math.cos(rx), Math.sin(rx)]; return [cx, sx * sy, -sx * cy, 0, cy, sy, sx, -cx * sy, cx * cy]; };

  // The box one bracket needs around its corner, in page pixels: left, top, width, height.
  function room({ side, arm, bar, tilt, pivot }) {
    const s = arm / REACH, m = spin(tilt), low = [1e9, 1e9], high = [-1e9, -1e9], pad = bar * 2.3 + 6;
    for (const [x, y] of [[arm, -RISE * s], [0, 0], [0, DROP * s]]) {
      const px = (x - pivot[0]) * side, py = (y - pivot[1]) * side, k = 1500 / (1500 - (m[2] * px + m[5] * py));
      [(m[0] * px + m[3] * py) * k + pivot[0] * side, (m[1] * px + m[4] * py) * k + pivot[1] * side].forEach((v, i) => { low[i] = Math.min(low[i], v - pad * k); high[i] = Math.max(high[i], v + pad * k); });
    }
    return [low[0], low[1], high[0] - low[0], high[1] - low[1]];
  }

  // Whether this computer cannot keep up: most of the last 48 frames took over 60 milliseconds.
  const tooSlow = (gaps) => gaps.length === 48 && [...gaps].sort((a, b) => a - b)[24] > 60;
  return { start, room, tooSlow };
})();
