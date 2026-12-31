// The keeper's face, close up. The pictures hold its colors, slopes, height, shade and shine, and this lights them. `makeFace(canvas, {color, slopes, deep})` answers with
// a function that draws it: `draw({ x, y, zoom, beam, glow, moon, shut, low, look, pupil, brow, drop, dots })`.
const VERTEX = "attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }";
const FRAGMENT = `precision highp float;
uniform sampler2D color, slopes, deep;
uniform vec2 size, middle, look, shut, low; uniform vec3 beam, drop; uniform float zoom, glow, moon, pupil, brow, dots, time;
const vec2 HALF = vec2(1.6, 1.3);
vec2 uv(vec2 p) { return clamp((p + HALF) / (2. * HALF), .001, .999); }
float third(vec2 t, float i) { return texture2D(deep, vec2(t.x, (clamp(t.y, .002, .998) + i) / 3.)).r; }
float tall(vec2 p) { return third(uv(p), 0.) * 1.6 - 1.; }
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float bell(vec2 d, vec2 s) { d /= s; return exp(-dot(d, d)); }

// The same curves as in sculpt.py: middle, half its width, up, down and tilt.
void eyeOf(float side, out vec2 c, out vec4 e) { if (side < 0.) { c = vec2(-.365, -.225); e = vec4(.205, .128, .112, -.028); } else { c = vec2(.365, -.235); e = vec4(.198, .112, .118, .036); } }
const float RIM = .05, ROOM = .045, BAG = .16;

/** Where on the picture this bit of skin comes from, with the lids and brows moved. z is 1 inside the open eye, and w how far below the lid. */
vec4 skinAt(vec2 p, out float side) {
  side = p.x < 0. ? -1. : 1.;
  p.y -= brow * (.052 * bell(p - vec2(side * .17, -.46), vec2(.21, .16)) - .030 * bell(p - vec2(side * .56, -.44), vec2(.18, .15)) + .012 * bell(p - vec2(0., -.42), vec2(.13, .2)));
  p.x -= side * brow * .018 * bell(p - vec2(side * .13, -.42), vec2(.13, .16));
  p.y += brow * .012 * bell(p - vec2(side * .33, .62), vec2(.2, .18));
  vec2 c; vec4 e; eyeOf(side, c, e);
  float u = (p.x - c.x) / e.x, near = smoothstep(1.35, .9, abs(u)), m = max(0., 1. - u * u), v = clamp(u, -1., 1.);
  float top = c.y - e.y * pow(m, .62) + e.w * v, end = c.y + e.z * pow(m, .78) + e.w * v, gap = end - top, i = side < 0. ? 0. : 1.;
  float close = mix(shut.x, shut.y, i); close += (1. - close) * brow * (.30 * smoothstep(-.5, .95, -u * side) - .06); float rise = mix(low.x, low.y, i), meet = top + gap * .80, newTop = mix(top, meet, close), newEnd = mix(end, meet + .004, rise);
  float inside = step(abs(u), 1.) * step(newTop, p.y) * step(p.y, newEnd);
  if (inside > .5) return vec4(p, 1., p.y - newTop);
  // The upper lid slides down: its edge and lashes keep their size, the smooth skin above them stretches, and the fold over it stays where it is.
  if (p.y <= newTop + .0001) { float d = (newTop - top) * near, back = newTop - p.y, on = 0.; if (back < RIM) p.y = top - back; else if (back < RIM + ROOM + d) { on = clamp(d * 8., 0., 1.); p.y = top - RIM - (back - RIM) * ROOM / (ROOM + d); } return vec4(p, 0., on); }
  else if (p.y >= newEnd) { float d = (end - newEnd) * near, back = p.y - newEnd; if (back < BAG + d) p.y = end + back * BAG / (BAG + d); }
  return vec4(p, 0., 0.);
}

float shadow(vec2 p, float h, vec3 l, float soft) {
  float lit = 1.; vec2 way = l.xy / max(l.z, .12);
  for (int i = 1; i <= 26; i++) { float t = (float(i) - .8 * hash(gl_FragCoord.xy)) / 26.; t = t * t * .62; vec2 q = p + way * t; lit = min(lit, 1. - clamp((tall(q) - h - t - .014) / (soft * (.02 + t)), 0., 1.)); }
  return lit;
}
float shine(vec3 n, vec3 l, vec3 v, float rough) { vec3 h = normalize(l + v); float nh = max(dot(n, h), 0.), a = rough * rough, d = nh * nh * (a * a - 1.) + 1.; return a * a / (3.14 * d * d) * (.04 + .96 * pow(1. - max(dot(h, v), 0.), 5.)) * max(dot(n, l), 0.); }

vec3 eyeball(vec2 p, float side, float under, vec3 white, vec3 toBeam, float lit, out vec3 n) {
  vec2 c; vec4 e; eyeOf(side, c, e); vec2 d = (p - c) / .265; n = normalize(vec3(d * .9, sqrt(max(.12, 1. - dot(d, d) * .8))));
  vec2 at = c + look * vec2(.062, .05) + vec2(side * -.012, -.006); vec2 q = (p - at) * vec2(1., 1.04); float r = length(q) / .072, a = atan(q.y, q.x);
  // An old, pale iris: threads from the pupil out, some thicker, gaps between them, rust around the pupil and a dark rim.
  float hole = pupil * (side < 0. ? 1. : .84), wave = a + .10 * sin(r * 9. + a * 5.) + side;
  float threads = .5 + .5 * sin(wave * 61. + 2.5 * sin(wave * 13.)), thick = .5 + .5 * sin(wave * 23. + 3. * sin(wave * 5. + r * 3.)), gaps = smoothstep(.72, .98, sin(wave * 9. + 4. * sin(wave * 3.)) * sin(r * 11. + wave * 2.));
  vec3 iris = mix(vec3(.17, .27, .31), vec3(.66, .77, .74), .18 + .5 * threads * thick + .32 * thick * smoothstep(1., .5, r)); iris *= 1. - .6 * gaps;
  iris = mix(iris, vec3(.55, .36, .13) * (.5 + .7 * threads), smoothstep(hole + .26, hole + .03, r) * .85); iris = mix(iris, vec3(.72, .78, .74), .30 * smoothstep(.72, .86, r)); iris *= mix(1., .07, smoothstep(.84, 1.03, r)); iris = mix(vec3(.006, .005, .009), iris, smoothstep(hole - .03, hole + .03, r));
  vec3 base = mix(iris, white, smoothstep(.97, 1.07, r)); base = mix(base, base * vec3(.80, .74, .70), smoothstep(1.5, 1.0, r) * step(1., r));
  base *= mix(.22, 1., smoothstep(-.005, .075, under)); // the lid's own shade
  vec3 v = vec3(0., 0., 1.), k = normalize(vec3(q / .072 * .34, 1.)), bump = r < 1.05 ? normalize(n + vec3(k.xy * .9, 0.)) : n;
  vec3 o = base * (vec3(.055, .085, .12) * moon + vec3(1.35, 1.12, .80) * glow * lit * max(0., dot(n, toBeam) * .75 + .25));
  o += vec3(1., .93, .74) * glow * lit * shine(bump, toBeam, v, .16) * 1.4 + vec3(.55, .75, 1.) * moon * shine(bump, normalize(vec3(.45, -.62, .75)), v, .13) * .55;
  // The sea out there: a line where the sky ends, in the wet of the eye.
  if (r < .98) { float line = (q.y - .012 + q.x * q.x * 3.) / .072; o += moon * vec3(.045, .08, .11) * smoothstep(.0, -.5, line) * smoothstep(.98, .7, r) * .7; }
  return o;
}

void main() {
  vec2 f = gl_FragCoord.xy; if (dots > 0.) f = (floor(f / dots) + .5) * dots;
  vec2 p = middle + (f - size * .5) * vec2(1., -1.) / zoom;
  float side; vec4 s = skinAt(p, side); vec2 q = s.xy, t = uv(q);
  vec3 n = vec3(texture2D(slopes, vec2(t.x, t.y * .5)).r, texture2D(slopes, vec2(t.x, t.y * .5 + .5)).r, 0.) * 2. - 1.; n.z = 0.; n.z = sqrt(max(.02, 1. - dot(n.xy, n.xy)));
  if (s.z < .5 && s.w > 0.) { vec2 c; vec4 e; eyeOf(side, c, e); vec2 d = (p - c) / vec2(.29, .22); n = normalize(mix(n, normalize(vec3(d, .75)), .55 * s.w)); }
  vec3 base = pow(texture2D(color, t).rgb, vec3(2.1)); float h = tall(q), ao = third(t, 1.), wet = third(t, 2.);
  // A drop on its way down.
  vec2 w = (p - drop.xy) / vec2(.024, .034); float bead = drop.z * smoothstep(1., .8, length(vec2(w.x * (1. + .35 * step(w.y, 0.) * -w.y), w.y)));
  float trail = drop.z * smoothstep(.015, .006, abs(p.x - drop.x - .006 * sin(p.y * 31.))) * step(p.y, drop.y) * smoothstep(drop.y - .5, drop.y, p.y);
  if (bead > 0. && s.z < .5) { n = normalize(vec3(w * .85, .55)); wet = 1.; base = mix(base, base * mix(.45, 1.9, clamp(w.y * .5 + .5, 0., 1.)) + .04, bead); } else if (trail > 0. && s.z < .5) wet = max(wet, .95 * trail);
  vec3 at = vec3(p, h), toBeam = beam - at; float far = length(toBeam); toBeam /= far;
  float lit = glow > .002 ? shadow(q, h, toBeam, .5) : 0., fall = 5.2 / (1. + far * far); vec3 v = vec3(0., 0., 1.), o;
  if (s.z < .5 && s.w > 0.) { lit = mix(lit, .35 + .5 * lit, s.w); wet *= 1. - .6 * s.w; }
  if (s.z > .5) { vec3 en; o = eyeball(p, side, s.w, base, toBeam, lit * fall * .55 + .06 * glow, en); o *= mix(.55, 1., ao); }
  else {
    // Red light goes farther under the skin, so what's turning away from it glows a little.
    vec3 wrap = vec3(.34, .13, .07), nl = vec3(dot(n, toBeam)); vec3 dif = clamp((nl + wrap) / (1. + wrap), 0., 1.); dif *= mix(vec3(lit), vec3(pow(lit, .55), lit, lit), .7);
    vec3 moonAt = normalize(vec3(.55, -.62, .52)), under = normalize(vec3(-.35, .95, .30));
    o = base * vec3(1.30, 1.03, .68) * glow * fall * dif * mix(.55, 1., ao);
    o += base * moon * (vec3(.20, .34, .50) * pow(max(0., dot(n, moonAt) * .8 + .2), 1.4) * 1.15 + vec3(.05, .11, .17) * pow(max(0., dot(n, under)), 1.5) * 1.3 + vec3(.030, .040, .062)) * ao * ao;
    float rough = mix(.62, .24, wet);
    o += (vec3(1., .90, .66) * glow * fall * lit * shine(n, toBeam, v, rough) * 1.25 + vec3(.50, .74, 1.) * moon * shine(n, moonAt, v, rough) * .75 + vec3(.25, .55, .75) * moon * shine(n, under, v, rough) * .30) * mix(.35, 1.25, wet) * ao;
  }
  o *= 1. - .62 * pow(clamp(length((f / size - .5) * vec2(1.05, 1.)) * 1.32, 0., 1.), 3.); // darker at the edges
  o = (o * (2.51 * o + .03)) / (o * (2.43 * o + .59) + .14); o = pow(clamp(o, 0., 1.), vec3(1. / 2.1));
  if (dots > 0.) { vec2 g = mod(floor(gl_FragCoord.xy / dots), 2.); float d = (g.x + 2. * abs(g.x - g.y)) / 4. - .375; o = floor(o * 11. + d + .5) / 11.; } else o += (hash(f + time) - .5) * .022;
  gl_FragColor = vec4(o, 1.);
}`;

export function makeFace(canvas, pictures) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, preserveDrawingBuffer: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(gl.getAttribLocation(program, "a"));
  gl.vertexAttribPointer(gl.getAttribLocation(program, "a"), 2, gl.FLOAT, false, 0, 0);
  ["color", "slopes", "deep"].forEach((name, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, pictures[name]);
    for (const [what, how] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, what, how);
    gl.uniform1i(gl.getUniformLocation(program, name), i);
  });
  const at = {}, set = (name, ...v) => gl[`uniform${v.length}f`](at[name] ??= gl.getUniformLocation(program, name), ...v);
  return (s) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    set("size", canvas.width, canvas.height);
    set("middle", s.x, s.y);
    for (const one of ["zoom", "glow", "moon", "pupil", "brow", "dots", "time"]) set(one, s[one] ?? 0);
    for (const one of ["look", "shut", "low", "beam", "drop"]) set(one, ...s[one]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
