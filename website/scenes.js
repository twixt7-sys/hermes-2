// The two moving backgrounds. "bath" is the dark liquid behind the first screen and the text about him: the pointer stirs it.
// "nest" comes behind him while you scroll, and is behind the contact form: the flat brackets of the logo open into smaller ones, for as long as you look.
// The graphics card draws them. They stop when nobody sees them, and stand still when the visitor wants a calm page.
const scenes = (() => {
  const FLAT = "attribute vec2 at;void main(){gl_Position=vec4(at,0.,1.);}";
  // Nearly black pictures show steps between their grays. A dot of chance, smaller than one step, hides them.
  const SHARED = `precision highp float;uniform vec2 size,mid,hand;uniform float time,unit,stir;uniform vec3 page,glow;
  float dice(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))))-.5;}
  void show(float light){gl_FragColor=vec4(mix(page,glow,clamp(light,0.,1.))+dice(gl_FragCoord.xy)/255.,1.);}`;

  // The height of the liquid at a place. Slow swells, bent by slower ones, so no crest is ever straight.
  const BATH = `${SHARED}
  float high(vec2 p){float t=time*.55;
    p+=.34*vec2(sin(1.2*p.y+.23*t),cos(1.05*p.x-.19*t));p+=.20*vec2(sin(2.2*p.y-.17*t+1.7),cos(2.5*p.x+.21*t+.6));
    return sin(1.5*p.x+.9*p.y+.16*t)+.46*sin(2.7*p.x-2.3*p.y-.22*t)+.20*sin(4.9*p.y+3.1*p.x+.31*t);}
  void main(){vec2 p=(gl_FragCoord.xy-mid)/unit;float a=high(p),e=.012;
    vec2 lean=vec2(high(p+vec2(e,0.))-a,high(p+vec2(0.,e))-a)/e;
    vec2 d=p-hand;float far=length(d)+.0001;lean+=d/far*stir*cos(far*13.-time*6.)*exp(-far*2.4)*2.6;
    // Two lamps above the tray, a wide one and a narrow one, and where the surface throws them back.
    float one=.5+.5*sin(dot(lean,vec2(.36,.93))*1.25+p.x*.35+.4),two=.5+.5*sin(dot(lean,vec2(-.62,.78))*1.9+1.3);
    show(.50*pow(one,5.)+.65*pow(two,22.)*(.35+.65*one));}`;

  // The brackets of the Theria mark as flat shapes, each pair .66 as big as the one around it.
  const NEST = `${SHARED}
  float bar(vec2 p,vec2 a,vec2 b){vec2 q=p-a,l=b-a;return length(q-l*clamp(dot(q,l)/dot(l,l),0.,1.));}
  float mark(vec2 p){if(p.y<p.x)p=-p;return min(bar(p,vec2(-33.5,128.),vec2(-106.5,66.)),bar(p,vec2(-106.5,66.),vec2(-106.5,-27.)))-16.5;}
  void main(){vec2 p=(gl_FragCoord.xy-mid)/unit;float along=fract(time*.085),light=0.;
    for(int i=0;i<10;i++){float s=pow(.66,float(i)-along-2.),edge=clamp(.5-mark(p/s)*s*unit,0.,1.);
      light=mix(light,smoothstep(.02,.95,s)*(1.-smoothstep(1.7,3.4,s)),edge);}
    show(light);}`;
  // "fine" is how many dots it draws for one of the page, "pause" how long it rests between two pictures. The liquid is slow enough for 20 in a second.
  const KINDS = { bath: { source: BATH, fine: 0.5, pause: 40 }, nest: { source: NEST, fine: 1, pause: 24 } };

  const color = (text) => { const c = document.createElement("canvas").getContext("2d"); c.fillStyle = text; return [1, 3, 5].map((i) => parseInt(c.fillStyle.slice(i, i + 2), 16) / 255); };

  // Compiles the small programs that run on the graphics card.
  async function prepare(gl, sources) {
    const programs = sources.map(([vertex, fragment, inputs, from]) => {
      const p = gl.createProgram();
      for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
        const s = gl.createShader(type);
        gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(p, s);
      }
      inputs.forEach((name, i) => gl.bindAttribLocation(p, from + i, name));
      gl.linkProgram(p);
      return p;
    });
    // The graphics card prepares them in the background. Every question makes the page wait for an answer, so it is asked late and rarely.
    const parallel = gl.getExtension("KHR_parallel_shader_compile");
    let pause = 60;
    gl.flush();
    do await new Promise((done) => setTimeout(done, (pause *= 1.4))); while (parallel && !gl.isContextLost() && !programs.every((p) => gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR)));
    if (!programs.every((p) => gl.getProgramParameter(p, gl.LINK_STATUS))) return null;
    return programs.map((p) => { const places = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const { name } = gl.getActiveUniform(p, i); places[name] = gl.getUniformLocation(p, name); } return [p, places]; });
  }

  // Fills "place" with a scene. "still" says whether it may move right now. "middle" gives the point everything turns around, in page pixels.
  async function start(place, { still, middle }) {
    const canvas = document.createElement("canvas"), { source, fine, pause } = KINDS[place.dataset.scene];
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
    const made = gl && (await prepare(gl, [[FLAT, source, ["at"], 0]]));
    if (!made) return null;
    const [[program, at]] = made, pointer = { x: 0, y: 0, stir: 0 };
    let time = 40, last = 0, near = false, timer = 0, asked = 0, rush = 0, w = 0, h = 0, paint = {};
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const colors = () => { const css = getComputedStyle(place); paint = { page: color(css.getPropertyValue("--page").trim()), glow: color(css.getPropertyValue("--glow").trim()) }; };
    const draw = () => {
      const dots = Math.min(devicePixelRatio || 1, 1.5) * fine, [x, y, unit] = middle(w, h);
      const size = [Math.max(1, Math.round(w * dots)), Math.max(1, Math.round(h * dots))];
      if (canvas.width !== size[0]) canvas.width = size[0];
      if (canvas.height !== size[1]) canvas.height = size[1];
      gl.viewport(0, 0, ...size);
      gl.uniform2f(at.size, ...size); gl.uniform2f(at.mid, x * dots, (h - y) * dots); gl.uniform1f(at.unit, unit * dots); gl.uniform1f(at.time, time);
      gl.uniform3f(at.page, ...paint.page); gl.uniform3f(at.glow, ...paint.glow);
      if (at.hand) { gl.uniform2f(at.hand, (pointer.x - x) / unit, (y - pointer.y) / unit); gl.uniform1f(at.stir, pointer.stir); }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const frame = (now) => {
      asked = 0;
      if (!near || still()) return;
      const since = Math.min(0.1, (now - last) / 1000);
      last = now;
      time += since * (1 + rush);
      rush *= Math.exp(-since * 3); pointer.stir *= Math.exp(-since * 1.4);
      draw();
      // While somebody stirs it, or scrolls, it moves as smoothly as the window can.
      timer = setTimeout(ask, rush + pointer.stir > 0.05 ? 0 : pause);
    };
    const ask = () => { clearTimeout(timer); asked ||= requestAnimationFrame(frame); };
    const again = () => { colors(); if (w) draw(); ask(); };
    colors();
    new ResizeObserver(([{ contentRect }]) => { w = contentRect.width; h = contentRect.height; if (w) draw(); }).observe(place);
    new IntersectionObserver((seen) => { near = seen.at(-1).isIntersecting; ask(); }).observe(place);
    new MutationObserver(again).observe(document.documentElement, { attributeFilter: ["data-theme", "class"] });
    // The first screen has two. Only the one that can be seen moves.
    new MutationObserver(ask).observe(place.closest("section"), { attributeFilter: ["data-flood"] });
    canvas.addEventListener("webglcontextlost", () => { near = false; canvas.remove(); });
    place.append(canvas);
    return {
      stir(x, y, much) { Object.assign(pointer, { x, y, stir: Math.min(1, pointer.stir + much) }); },
      hurry(much) { rush = Math.max(rush, much); },
    };
  }

  return { start };
})();
