// Draws the logo's brackets as lit steel bars. Shapes are in logo units, measured from the corner each bracket holds.
// Edited by hand. site.js decides where the brackets go and when to redraw them.
const steel = (() => {
  const A = [73, 0], B = [0, 62], C = [0, 155], RADIUS = 16.5, BEVEL = 7.5, HALF = 7;
  const BOX = [-66, -62, 205, 283];
  const shadows = new Map();
  const canvas = document.createElement("canvas");
  const api = { BOX, draw() {}, changed() {} };
  let gl, program, count;
  const U = {};

  // Without WebGL: the same bar as a few painted strokes.
  function flat(target, side) {
    const c = target.getContext("2d"), scale = target.width / BOX[2], box = side > 0 ? BOX : [-BOX[0] - BOX[2], -BOX[1] - BOX[3]];
    c.clearRect(0, 0, target.width, target.height);
    c.drawImage(shadow(target.width, target.height, scale, side), 0, 0);
    c.lineCap = c.lineJoin = "round";
    for (const [width, color, dx, dy] of [[33, "#4d5558", 0, 0], [30, "#8d9699", -0.6, -0.8], [21, "#aeb6b9", -1, -1.4], [9, "#dfe5e7", -2.4, -3]]) {
      c.lineWidth = width * scale; c.strokeStyle = color; c.beginPath();
      for (const [x, y] of [A, B, C]) c.lineTo((x * side - box[0] + dx) * scale, (y * side - box[1] + dy) * scale);
      c.stroke();
    }
  }

  // Builds the bar out of triangles. The outline is walked once around: position on the inner edge, outward normal,
  // the point on the spine it belongs to, bar direction.
  function shape() {
    const unit = ([x, y]) => { const l = Math.hypot(x, y); return [x / l, y / l]; };
    const d0 = unit([B[0] - A[0], B[1] - A[1]]), d1 = unit([C[0] - B[0], C[1] - B[1]]);
    const left = ([x, y]) => [y, -x];
    const n0 = left(d0), n1 = left(d1), r = RADIUS - BEVEL;
    const ring = [];
    const put = (spine, normal, dir, at) => ring.push({ spine, normal, dir, at: at ?? [spine[0] + normal[0] * r, spine[1] + normal[1] * r] });
    const arc = (spine, from, to, dir, steps) => { for (let i = 0; i <= steps; i++) { const a = from + ((to - from) * i) / steps; put(spine, [Math.cos(a), Math.sin(a)], dir); } };
    const angle = ([x, y]) => Math.atan2(y, x);
    const flip = ([x, y]) => [-x, -y];
    const turn = (from, to, sign) => { while ((to - from) * sign < 0) to += sign * Math.PI * 2; return to; };
    // which side of the bend is outside
    const outside = d0[0] * d1[1] - d0[1] * d1[0] < 0 ? -1 : 1;
    const o0 = outside > 0 ? n0 : flip(n0), o1 = outside > 0 ? n1 : flip(n1), i0 = flip(o0), i1 = flip(o1);
    const sign = Math.sign(Math.sin(angle(o1) - angle(o0)));
    arc(A, angle(i0), turn(angle(i0), angle(o0), sign), d0, 14);
    arc(B, angle(o0), turn(angle(o0), angle(o1), sign), d1, 8);
    arc(C, angle(o1), turn(angle(o1), angle(i1), sign), d1, 14);
    const k = 1 + i0[0] * i1[0] + i0[1] * i1[1], miter = [B[0] + ((i0[0] + i1[0]) / k) * r, B[1] + ((i0[1] + i1[1]) / k) * r];
    put(B, i1, d1, miter);
    put(B, i0, d0, miter);

    const data = [];
    const push = (p, n, d, across) => data.push(...p, ...n, ...d, across);
    const PROFILE = [];
    for (let i = 0; i <= 7; i++) { const a = (Math.PI / 2) * (1 - i / 7); PROFILE.push([Math.cos(a), Math.sin(a), 1]); }
    for (let i = 0; i <= 7; i++) { const a = (-Math.PI / 2) * (i / 7); PROFILE.push([Math.cos(a), Math.sin(a), -1]); }
    const CROWN = 0.2;
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length];
      const point = (e, [out, up, side]) => [e.at[0] + e.normal[0] * BEVEL * out, e.at[1] + e.normal[1] * BEVEL * out, side * HALF + BEVEL * up];
      const normal = (e, [out, up]) => { const o = out + CROWN * Math.max(0, up); const l = Math.hypot(o, up); return [(e.normal[0] * o) / l, (e.normal[1] * o) / l, up / l]; };
      for (let j = 0; j + 1 < PROFILE.length; j++) {
        const q = [[a, PROFILE[j]], [b, PROFILE[j]], [b, PROFILE[j + 1]], [a, PROFILE[j]], [b, PROFILE[j + 1]], [a, PROFILE[j + 1]]];
        for (const [e, p] of q) push(point(e, p), normal(e, p), e.dir, r + BEVEL * p[0]);
      }
      const top = HALF + BEVEL, edge = (e) => { const l = Math.hypot(CROWN, 1); return [(e.normal[0] * CROWN) / l, (e.normal[1] * CROWN) / l, 1 / l]; };
      push([...a.spine, top], [0, 0, 1], a.dir, 0); push([...a.at, top], edge(a), a.dir, r); push([...b.at, top], edge(b), b.dir, r);
      push([...a.spine, top], [0, 0, 1], a.dir, 0); push([...b.at, top], edge(b), b.dir, r); push([...b.spine, top], [0, 0, 1], b.dir, 0);
    });
    return new Float32Array(data);
  }

  const VERTEX = `attribute vec3 p,n;attribute vec2 d;attribute float a;uniform mat3 R;uniform vec4 box;uniform float s;varying vec3 N;varying vec2 D;varying float W;varying vec2 P;
  void main(){vec2 c=vec2(26.,70.)*s;vec3 q=R*vec3(p.xy*s-c,p.z);float k=760./(760.-q.z);vec2 x=q.xy*k+c;N=R*vec3(n.xy*s,n.z);D=(R*vec3(d*s,0.)).xy;W=a*sign(dot(n.xy,vec2(-d.y,d.x))+.0001);P=p.xy;
  gl_Position=vec4((x.x-box.x)/box.z*2.-1.,1.-(x.y-box.y)/box.w*2.,-q.z/300.,1.);}`;
  const FRAGMENT = `precision highp float;varying vec3 N;varying vec2 D;varying float W;varying vec2 P;uniform vec3 one,two;uniform vec2 lamp;
  float h(float x){return fract(sin(x*91.17)*4373.13);}
  float noise(float x){float i=floor(x),f=fract(x);return mix(h(i),h(i+1.),f*f*(3.-2.*f));}
  vec3 room(vec3 r){float up=-r.y;
    vec3 c=mix(vec3(.10,.115,.12),vec3(.50,.535,.55),smoothstep(-.75,.55,up));
    c+=vec3(1.,1.,.98)*1.05*smoothstep(.30,.62,up+lamp.y*.25)*smoothstep(-.1,.45,r.z)*smoothstep(1.02,.80,up);
    c+=vec3(.92,.97,1.)*.95*smoothstep(.17,.03,abs(r.x-lamp.x))*smoothstep(-.2,.4,r.z);
    c+=vec3(1.,.97,.9)*.35*smoothstep(.12,.0,abs(r.x+.72+lamp.x*.4))*smoothstep(-.3,.3,r.z);
    float side=smoothstep(.42,-.35,r.z);
    return mix(c,mix(one,two,smoothstep(-.30,.30,r.x))*1.05,side*.9);}
  void main(){vec3 n=normalize(N);vec2 d=normalize(D);vec2 across=vec2(-d.y,d.x);
    float grain=noise(W*5.3+dot(P,vec2(.021,.013)))*.55+noise(W*17.+3.)*.45;
    n=normalize(n+vec3(across*(grain-.5)*.085,0.));
    vec3 r=reflect(vec3(0.,0.,-1.),n),c=vec3(0.);
    for(int i=0;i<7;i++){float t=(float(i)-3.)/3.;c+=room(normalize(r+vec3(across*t*.20,0.)));}
    c/=7.;float f=pow(1.-clamp(n.z,0.,1.),4.);
    c*=mix(vec3(.86,.885,.90),vec3(1.),f);c*=.95+.10*grain;
    gl_FragColor=vec4(pow(c,vec3(.92)),1.);}`;

  function setUp() {
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return flat;
    gl.useProgram(program);
    [["p", 3, 0], ["n", 3, 12], ["d", 2, 24], ["a", 1, 32]].forEach(([name, size, offset]) => {
      const at = gl.getAttribLocation(program, name);
      if (at < 0) return;
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, size, gl.FLOAT, false, 36, offset);
    });
    for (const name of ["R", "box", "s", "one", "two", "lamp"]) U[name] = gl.getUniformLocation(program, name);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    return draw;
  }

  // Waking up the graphics card takes a moment, so the page is painted first.
  api.ready = new Promise((done) => {
    const use = (how) => { api.draw = how; done(); api.changed(); };
    requestAnimationFrame(() => setTimeout(() => {
      gl = canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
      if (!gl) return use(flat);
      canvas.addEventListener("webglcontextlost", () => use(flat));
      program = gl.createProgram();
      for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      const bar = shape();
      count = bar.length / 9;
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, bar, gl.STATIC_DRAW);
      // The card prepares the program in the background. Asking too early would freeze the page.
      const parallel = gl.getExtension("KHR_parallel_shader_compile");
      const check = () => {
        if (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) return setTimeout(check, 40);
        use(setUp());
      };
      setTimeout(check, 40);
    }));
  });

  function shadow(w, h, scale, side) {
    const key = [w, h, side].join();
    if (shadows.has(key)) return shadows.get(key);
    const pad = document.createElement("canvas"); pad.width = w; pad.height = h;
    const c = pad.getContext("2d"), box = side > 0 ? BOX : [-BOX[0] - BOX[2], -BOX[1] - BOX[3]];
    c.lineWidth = RADIUS * 2 * scale; c.lineCap = c.lineJoin = "round"; c.strokeStyle = "#000";
    for (const [blur, dx, dy, alpha] of [[26, 9, 17, 0.34], [7, 3, 5, 0.3]]) {
      c.save(); c.shadowColor = `rgba(9,20,12,${alpha})`; c.shadowBlur = blur * scale; c.shadowOffsetX = dx * scale + 9999; c.shadowOffsetY = dy * scale;
      c.translate(-9999, 0); c.beginPath();
      for (const [x, y] of [A, B, C]) c.lineTo((x * side - box[0]) * scale, (y * side - box[1]) * scale);
      c.stroke(); c.restore();
    }
    shadows.set(key, pad);
    return pad;
  }

  // side 1 holds a top left corner, side -1 a bottom right corner. Angles are in radians.
  function draw(target, side, { rx = 0, ry = 0, lamp = [0.34, 0], one = [0.12, 0.36, 0.21], two = [0.98, 0.92, 0.6] } = {}) {
    const w = target.width, h = target.height;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry);
    gl.uniformMatrix3fv(U.R, false, [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]);
    gl.uniform4f(U.box, side > 0 ? BOX[0] : -BOX[0] - BOX[2], side > 0 ? BOX[1] : -BOX[1] - BOX[3], BOX[2], BOX[3]);
    gl.uniform1f(U.s, side); gl.uniform3fv(U.one, one); gl.uniform3fv(U.two, two); gl.uniform2fv(U.lamp, lamp);
    gl.drawArrays(gl.TRIANGLES, 0, count);
    const c = target.getContext("2d");
    c.clearRect(0, 0, w, h);
    c.drawImage(shadow(w, h, w / BOX[2], side), 0, 0);
    c.drawImage(canvas, 0, 0);
  }
  return api;
})();
