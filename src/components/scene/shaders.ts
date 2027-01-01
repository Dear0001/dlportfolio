/** Noise and the sky itself. Shared, because the sea reflects the same sky. */
const sky = /* glsl */ `
  uniform vec3 uZenith, uHorizon, uCloud, uSun, uSunDir;
  uniform float uFalloff, uSharpness, uCloudAmount, uSunAmount, uStars, uTime;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3;
      a *= 0.5;
    }
    return v;
  }

  vec3 skyBase(vec3 d) {
    float e = max(d.y, 0.0);
    vec3 c = mix(uHorizon, uZenith, 1.0 - exp(-pow(e * uFalloff, uSharpness)));
    float s = max(dot(d, uSunDir), 0.0);
    c += uSun * uSunAmount * (pow(s, 24.0) * 0.16 + pow(s, 420.0) * 0.38);
    return c;
  }

  // Breaks up 8-bit banding in the long gradients.
  vec3 dither(vec3 c) {
    return c + (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 160.0;
  }
`;

export const skyVertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const skyFragment = /* glsl */ `
  varying vec3 vDir;
  ${sky}
  void main() {
    vec3 d = normalize(vDir);
    float e = max(d.y, 0.0);
    vec3 c = skyBase(d);

    // Long, flat cloud banks that thin out towards the horizon.
    vec2 p = vec2(d.x * 3.2, e * 11.0 + d.x * 0.9);
    float n = fbm(p + vec2(uTime * 0.006, 0.0) + fbm(p * 0.7) * 0.9);
    float bank = smoothstep(0.42, 0.86, n) * smoothstep(0.0, 0.07, e);
    c = mix(c, uCloud, bank * uCloudAmount);

    // The sun's disc, drawn over thin cloud.
    float s = dot(d, uSunDir);
    c = mix(c, min(uSun * 1.15, vec3(1.0)), smoothstep(0.99972, 0.99982, s) * uSunAmount * (1.0 - bank * 0.6));

    if (uStars > 0.01) {
      vec2 g = vec2(d.x, d.y) * 190.0;
      vec2 cell = floor(g);
      float r = hash(cell);
      float dotSize = length(fract(g) - 0.5 - (vec2(hash(cell + 3.1), hash(cell + 8.7)) - 0.5) * 0.6);
      float star = step(0.975, r) * smoothstep(0.16, 0.0, dotSize) * hash(cell + 1.7);
      c += star * uStars * smoothstep(0.03, 0.2, e) * (1.0 - bank);
    }
    gl_FragColor = vec4(dither(c), 1.0);
  }
`;

export const worldVertex = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormalW;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

export const seaFragment = /* glsl */ `
  varying vec3 vWorld;
  uniform vec3 uSea;
  uniform float uReflect;
  ${sky}

  // Slope of the surface: six wave trains, bent by noise so none repeats.
  vec2 slope(vec2 p) {
    vec2 g = vec2(0.0);
    vec2 dir = vec2(0.28, 0.96);
    float f = 0.22, a = 0.34;
    for (int i = 0; i < 6; i++) {
      float phase = dot(dir, p) * f + uTime * sqrt(f) * 1.25 + noise(p * f * 0.45) * 5.0;
      g += dir * cos(phase) * a;
      dir = mat2(0.62, 0.78, -0.78, 0.62) * dir;
      f *= 1.83;
      a *= 0.74;
    }
    return g;
  }

  void main() {
    vec3 toEye = cameraPosition - vWorld;
    float dist = length(toEye);
    vec3 v = toEye / dist;

    vec2 g = slope(vWorld.xz) * 0.3 / (1.0 + dist * 0.012);
    vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
    vec3 r = reflect(-v, n);
    r.y = abs(r.y);

    float facing = max(dot(n, v), 0.0);
    float fresnel = 0.03 + 0.97 * pow(1.0 - facing, 4.0);
    vec3 c = mix(uSea, skyBase(r), fresnel * uReflect);

    // The path of light towards the sun.
    c += uSun * uSunAmount * pow(max(dot(r, uSunDir), 0.0), 380.0) * 0.55;

    // Air between here and there, kept just darker than the sky so the line reads.
    float haze = 1.0 - exp(-dist / 1500.0);
    c = mix(c, mix(uHorizon, uSea, 0.24), haze);
    gl_FragColor = vec4(dither(c), 1.0);
  }
`;

export const landFragment = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormalW;
  uniform vec3 uLand;
  ${sky}
  void main() {
    float light = max(dot(normalize(vNormalW), normalize(uSunDir + vec3(0.0, 0.5, 0.3))), 0.0);
    vec3 c = uLand * (0.82 + 0.3 * light);
    // Further islands take on more of the sky; mist sits at the waterline.
    float air = 1.0 - exp(-distance(cameraPosition, vWorld) / 1900.0);
    float mist = exp(-max(vWorld.y, 0.0) / 9.0) * 0.3;
    c = mix(c, uHorizon, clamp(air + mist, 0.0, 0.88));
    gl_FragColor = vec4(dither(c), 1.0);
  }
`;
