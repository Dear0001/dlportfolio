/** Noise, the sky and the light. Shared, because everything sits in the same air. */
const air = /* glsl */ `
  uniform vec3 uZenith, uHorizon, uCloud, uSun, uSunDir, uLamp;
  uniform float uFalloff, uSharpness, uCloudAmount, uSunAmount, uStars, uTime, uLampPower;
  uniform sampler2D uNoise;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  // One texture read instead of four hashes; eased so the grid never shows.
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    return texture2D(uNoise, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 256.0).r;
  }

  float fbm(vec2 p, int octaves) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < octaves; i++) {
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
    c += uSun * uSunAmount * (pow(s, 24.0) * 0.14 + pow(s, 420.0) * 0.34);
    return c;
  }

  // Lantern light, falling off quickly with distance.
  float lamplight(vec3 p) {
    vec3 d = uLamp - p;
    return uLampPower / (1.0 + dot(d, d) * 0.09);
  }

  // Film grain, which also breaks up banding in the long gradients.
  vec3 grain(vec3 c) {
    return c + (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * 0.02;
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
  ${air}
  void main() {
    vec3 d = normalize(vDir);
    float e = max(d.y, 0.0);
    vec3 c = skyBase(d);
    float s = max(dot(d, uSunDir), 0.0);

    // Long, flat cloud banks that thin out towards the horizon.
    vec2 p = vec2(d.x * 3.2, e * 11.0 + d.x * 0.9);
    vec2 warp = p + vec2(uTime * 0.006, 0.0) + fbm(p * 0.7, 3) * 0.9;
    float n = fbm(warp, 5);
    float bank = smoothstep(0.42, 0.86, n) * smoothstep(0.0, 0.07, e);
    // Thinner towards the sun means that edge is catching its light.
    float lit = clamp((n - fbm(warp + vec2((uSunDir.x - d.x) * 0.5, -0.32), 4)) * 3.2, 0.0, 1.0);
    vec3 cloud = uCloud * 0.8 + uSun * uSunAmount * lit * (0.12 + 0.5 * pow(s, 6.0));
    c = mix(c, cloud, bank * uCloudAmount);

    // Shafts of light fanning up from behind the horizon.
    vec2 away = d.xy - uSunDir.xy;
    float angle = atan(away.x, abs(away.y) + 0.02);
    float fan = noise(vec2(angle * 6.0, uTime * 0.03)) * 0.6 + noise(vec2(angle * 15.0 + 9.0, uTime * 0.05)) * 0.4;
    float low = 1.0 - smoothstep(0.03, 0.12, uSunDir.y);
    c += uSun * uSunAmount * low * smoothstep(0.35, 0.95, fan) * pow(s, 18.0) * smoothstep(0.0, 0.1, e) * 0.09;

    // The sun's disc, drawn over thin cloud.
    c = mix(c, min(uSun * 1.15, vec3(1.0)), smoothstep(0.99972, 0.99982, s) * uSunAmount * uSunAmount * (1.0 - bank * 0.6));

    if (uStars > 0.01) {
      vec2 g = d.xy * 190.0;
      vec2 cell = floor(g);
      float r = hash(cell);
      float dotSize = length(fract(g) - 0.5 - (vec2(hash(cell + 3.1), hash(cell + 8.7)) - 0.5) * 0.6);
      float star = step(0.975, r) * smoothstep(0.16, 0.0, dotSize) * hash(cell + 1.7);
      c += star * uStars * smoothstep(0.08, 0.3, e) * (1.0 - bank);
    }
    gl_FragColor = vec4(grain(c), 1.0);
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
  uniform sampler2D uMirror;
  uniform mat4 uMirrorMatrix;
  ${air}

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

    // What stands in the water, mirrored and smeared by the waves.
    vec4 m = uMirrorMatrix * vec4(vWorld, 1.0);
    vec2 uv = m.xy / m.w;
    vec2 ripple = g * vec2(0.1, 0.3);
    vec4 mirrored = (
      texture2D(uMirror, uv + ripple * 0.4) +
      texture2D(uMirror, uv + ripple) +
      texture2D(uMirror, uv + ripple * 1.8)
    ) / 3.0;

    vec3 sky = skyBase(r) + uSun * uSunAmount * pow(max(dot(r, uSunDir), 0.0), 380.0) * 0.6;
    vec3 c = mix(uSea, sky * (1.0 - mirrored.a) + mirrored.rgb, fresnel * uReflect);
    c += vec3(1.0, 0.62, 0.3) * lamplight(vWorld) * (0.1 + max(g.y, 0.0) * 2.2);

    // Air between here and there, kept just darker than the sky so the line reads.
    float haze = 1.0 - exp(-dist / 1500.0);
    c = mix(c, mix(uHorizon, uSea, 0.24), haze);
    gl_FragColor = vec4(grain(c), 1.0);
  }
`;

/** Far islands: shape and distance only. */
export const landFragment = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormalW;
  uniform vec3 uLand;
  ${air}
  void main() {
    if (vWorld.y < 0.0) discard;
    float light = max(dot(normalize(vNormalW), normalize(uSunDir + vec3(0.0, 0.5, 0.3))), 0.0);
    vec3 c = uLand * (0.82 + 0.3 * light);
    // Further islands take on more of the sky; mist sits at the waterline.
    float far = 1.0 - exp(-distance(cameraPosition, vWorld) / 1900.0);
    float mist = exp(-max(vWorld.y, 0.0) / 9.0) * 0.3;
    c = mix(c, uHorizon, clamp(far + mist, 0.0, 0.88));
    gl_FragColor = vec4(grain(c), 1.0);
  }
`;

/** Anything near enough to have a surface: letters, rock, tower, boat. */
export const solidFragment = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormalW;
  uniform vec3 uLand;
  uniform float uTint, uRough, uSheen, uGrowth;
  ${air}
  void main() {
    if (vWorld.y < 0.0) discard;
    vec3 n = normalize(vNormalW) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 toEye = cameraPosition - vWorld;
    float dist = length(toEye);
    vec3 v = toEye / dist;

    vec2 face = abs(n.x) > abs(n.z) ? vWorld.zy : vWorld.xy;
    // Detail finer than a pixel would only sparkle.
    float grit = (fbm(face * vec2(0.7, 0.34), 4) - 0.47) / (1.0 + dist * 0.004);
    n = normalize(n + vec3(grit, grit * 0.6, -grit) * uRough);

    vec3 base = uLand * uTint * (1.0 + grit * (0.5 + uRough));
    // Scrub holds on wherever the rock is flat enough.
    float scrub = uGrowth * smoothstep(0.25, 0.6, n.y + grit * 1.5) * smoothstep(4.0, 9.0, vWorld.y);
    base = mix(base, uLand * vec3(0.42, 0.52, 0.4), scrub);
    float key = max(dot(n, normalize(uSunDir + vec3(0.0, 0.1, 0.0))), 0.0);
    vec3 c = base * (0.6 + 0.25 * n.y) + base * uZenith * 0.35;
    c += (base + 0.06) * uSun * uSunAmount * key * 2.1;

    // Edges pick up the sky behind them.
    float edge = pow(1.0 - max(dot(n, v), 0.0), 3.0);
    c += skyBase(reflect(-v, n)) * edge * uSheen;

    vec3 toLamp = normalize(uLamp - vWorld);
    c += vec3(1.0, 0.6, 0.28) * lamplight(vWorld) * (0.15 + max(dot(n, toLamp), 0.0)) * 0.9;

    // Wet and dark where the waves reach.
    c *= mix(0.55, 1.0, smoothstep(0.1, 1.1, vWorld.y + grit));

    float far = 1.0 - exp(-max(dist - 60.0, 0.0) / 900.0);
    float mist = exp(-vWorld.y / 1.6) * 0.3 * smoothstep(15.0, 90.0, dist);
    c = mix(c, uHorizon, clamp(far + mist, 0.0, 0.9));
    gl_FragColor = vec4(grain(c), 1.0);
  }
`;

/** A low bank of mist lying on the water. */
export const mistFragment = /* glsl */ `
  varying vec3 vWorld;
  uniform float uAmount;
  ${air}
  void main() {
    float y = vWorld.y;
    float body = smoothstep(0.0, 1.6, y) * exp(-y / 3.2);
    float drift = fbm(vec2(vWorld.x * 0.035 + uTime * 0.03 + vWorld.z, y * 0.22 - uTime * 0.01), 4);
    float near = smoothstep(12.0, 55.0, distance(cameraPosition, vWorld));
    float a = body * smoothstep(0.3, 0.75, drift) * near * uAmount;
    vec3 d = normalize(vWorld - cameraPosition);
    gl_FragColor = vec4(mix(uHorizon, skyBase(d), 0.6), a);
  }
`;

export const glowVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv * 2.0 - 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/** A lamp seen through damp air: a small hot core in a wide soft halo. */
export const glowFragment = /* glsl */ `
  varying vec2 vUv;
  uniform float uPower;
  void main() {
    float d = length(vUv);
    float fade = smoothstep(1.0, 0.0, d);
    float light = smoothstep(0.075, 0.035, d) + 0.34 * exp(-d * 9.0) + 0.12 * fade * fade;
    gl_FragColor = vec4(mix(vec3(1.0, 0.52, 0.2), vec3(1.0, 0.9, 0.7), smoothstep(0.15, 0.0, d)) * light * uPower * fade, 0.0);
  }
`;
