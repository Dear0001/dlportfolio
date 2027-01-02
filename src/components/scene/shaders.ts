/** Noise, the sky and the light. Shared, because everything sits in the same air. */
const air = /* glsl */ `
  uniform vec3 uZenith, uHorizon, uCloud, uSun, uSunDir, uLamp;
  uniform float uFalloff, uSharpness, uCloudAmount, uSunAmount, uStars, uTime, uLampPower;
  uniform sampler2D uNoise;
  uniform vec3 uMouth;
  uniform float uFog;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  // One texture read instead of four hashes; eased so the grid never shows.
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    // The level is given because this runs in loops and after early returns, where
    // the GPU cannot work one out. The texture only has the one.
    return textureLod(uNoise, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 256.0, 0.0).r;
  }

  float fbm(vec2 p, int octaves) {
    #ifdef LITE
      octaves = min(octaves, 3);
    #endif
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

  // Mist that thickens with distance until only the horizon's colour is left.
  vec3 mist(vec3 c, float dist) {
    return mix(c, uHorizon, 1.0 - exp(-dist * uFog));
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
    // The same mist thins out overhead.
    c = mix(c, uHorizon, (1.0 - exp(-900.0 * uFog)) * exp(-e * 1.6 / (1.0 + max(uFog - 0.01, 0.0) * 400.0)));
    gl_FragColor = vec4(grain(c), 1.0);
  }
`;

export const worldVertex = /* glsl */ `
  #ifdef WOOD
    varying vec3 vLocal;
    varying vec2 vPlank;
  #endif
  varying vec3 vWorld;
  varying vec3 vNormalW;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    #ifdef WOOD
      vLocal = position;
      vPlank = uv;
    #endif
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

export const seaFragment = /* glsl */ `
  varying vec3 vWorld;
  uniform vec3 uSea;
  uniform float uReflect;
  uniform vec2 uShelter;
  uniform sampler2D uMirror;
  uniform mat4 uMirrorMatrix;
  ${air}

  // Slope of the surface: six wave trains, bent by noise so none repeats.
  vec2 slope(vec2 p) {
    vec2 g = vec2(0.0);
    vec2 dir = vec2(0.28, 0.96);
    float f = 0.22, a = 0.34;
    #ifdef LITE
      const int trains = 4;
    #else
      const int trains = 6;
    #endif
    for (int i = 0; i < trains; i++) {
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

    // Indoors the water is nearly still.
    float outside = 1.0 - smoothstep(uMouth.z - 8.0, uMouth.z + 30.0, vWorld.z);
    if (uShelter.x < 0.0) {
      outside *= 1.0 - 0.75 * (1.0 - smoothstep(uShelter.x - 15.0, uShelter.x + 15.0, vWorld.z)) * smoothstep(uShelter.y - 15.0, uShelter.y + 15.0, vWorld.z);
    }
    vec2 g = slope(vWorld.xz) * mix(0.1, 0.3, outside) / (1.0 + dist * 0.012);
    vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
    vec3 r = reflect(-v, n);
    r.y = abs(r.y);

    float facing = max(dot(n, v), 0.0);
    float fresnel = 0.03 + 0.97 * pow(1.0 - facing, 4.0);

    // What stands in the water, mirrored and smeared by the waves.
    vec4 m = uMirrorMatrix * vec4(vWorld, 1.0);
    vec2 uv = m.xy / m.w;
    vec2 ripple = g * vec2(0.1, 0.3);
    #ifdef LITE
      vec4 mirrored = (texture2D(uMirror, uv + ripple * 0.5) + texture2D(uMirror, uv + ripple * 1.5)) / 2.0;
    #else
      vec4 mirrored = (
        texture2D(uMirror, uv + ripple * 0.4) +
        texture2D(uMirror, uv + ripple) +
        texture2D(uMirror, uv + ripple * 1.8)
      ) / 3.0;
    #endif

    vec3 sky = skyBase(r) + uSun * uSunAmount * pow(max(dot(r, uSunDir), 0.0), 380.0) * 0.6;
    vec3 c = mix(uSea, sky * (1.0 - mirrored.a) + mirrored.rgb, fresnel * uReflect);
    c += vec3(1.0, 0.62, 0.3) * lamplight(vWorld) * (0.1 + max(g.y, 0.0) * 2.2);

    // Air between here and there, kept just darker than the sky so the line reads.
    float haze = 1.0 - exp(-dist / 1500.0);
    c = mix(c, mix(uHorizon, uSea, 0.24), haze);
    gl_FragColor = vec4(grain(mist(c, dist)), 1.0);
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
    float low = exp(-max(vWorld.y, 0.0) / 9.0) * 0.3;
    c = mix(c, uHorizon, clamp(far + low, 0.0, 0.88));
    gl_FragColor = vec4(grain(mist(c, distance(cameraPosition, vWorld))), 1.0);
  }
`;

/** Anything near enough to have a surface: letters, rock, tower, boat. */
export const solidFragment = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormalW;
  uniform vec3 uLand;
  uniform float uTint, uRough, uSheen, uGrowth, uPale;
  #ifdef WOOD
    varying vec3 vLocal;
    varying vec2 vPlank;
  #endif
  ${air}
  void main() {
    if (vWorld.y < 0.0) discard;
    vec3 n = normalize(vNormalW) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 toEye = cameraPosition - vWorld;
    float dist = length(toEye);
    vec3 v = toEye / dist;

    vec2 face = abs(n.x) > abs(n.z) ? vWorld.zy : vWorld.xy;
    // Detail finer than a pixel would only sparkle.
    // On a mountain the same detail has to be larger.
    float size = 1.0 + max(uGrowth - 1.0, 0.0) * 18.0;
    float grit = (fbm(face * vec2(0.7, 0.34) / size, 5) - 0.47) / (1.0 + dist * 0.004 / size);
    n = normalize(n + vec3(grit, grit * 0.6, -grit) * uRough);

    // Cut stone keeps its own pale colour whatever the land around it.
    vec3 land = mix(uLand, dot(uLand, vec3(0.34)) * vec3(1.12, 1.05, 0.94), uPale);
    vec3 base = land * uTint * (1.0 + grit * (0.5 + uRough));
    #ifdef WOOD
      // Grain and planks, for when the boat is seen from close by.
      float close = 1.0 - smoothstep(8.0, 30.0, dist);
      float fibre = noise(vec2(vLocal.z * 2.2, (vLocal.x + vLocal.y * 1.3) * 46.0)) + noise(vec2(vLocal.z * 7.0, (vLocal.x - vLocal.y) * 110.0)) - 1.0;
      float seam = smoothstep(0.42, 0.48, abs(fract(vPlank.y) - 0.5)) * step(0.01, vPlank.y);
      float board = hash(vec2(floor(vPlank.y), 3.0)) - 0.5;
      // Its own warm brown, whatever colour the land is.
      vec3 timber = dot(base, vec3(0.34)) * vec3(1.62, 1.16, 0.8);
      base = mix(base, timber * (1.0 + fibre * 0.3 + board * 0.25) * (1.0 - seam * 0.5), close);
    #endif
    // Scrub holds on wherever the rock is flat enough.
    float scrub = min(uGrowth, 1.0) * smoothstep(0.25, 0.6, n.y + grit * 1.5 + (uGrowth - 1.0) * 0.55) * smoothstep(4.0, 9.0, vWorld.y);
    base = mix(base, uLand * vec3(0.5, 0.66, 0.42), scrub);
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
    float low = exp(-vWorld.y / 1.6) * 0.3 * smoothstep(15.0, 90.0, dist);
    c = mix(c, uHorizon, clamp(far + low, 0.0, 0.9));
    gl_FragColor = vec4(grain(mist(c, dist)), 1.0);
  }
`;

/** The entrance hall: dark stone, lit by its own opening and by lamps at the waterline. */
export const hallFragment = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormalW;
  ${air}
  void main() {
    if (vWorld.y < 0.0) discard;
    vec3 n = normalize(vNormalW);
    vec3 toEye = cameraPosition - vWorld;
    float dist = length(toEye);

    // Large cut blocks with a little grain in them.
    vec2 face = abs(n.x) > 0.5 ? vWorld.zy : (abs(n.y) > 0.5 ? vWorld.xz : vWorld.xy);
    float grain1 = fbm(face * vec2(1.3, 2.4), 4) - 0.47;
    vec2 course = vec2(face.x / 6.0 + step(1.0, mod(face.y / 3.2, 2.0)) * 0.5, face.y / 3.2);
    vec2 joint = abs(fract(course) - 0.5);
    float seam = max(smoothstep(0.488, 0.498, joint.x), smoothstep(0.475, 0.495, joint.y)) / (1.0 + dist * 0.01);
    vec3 stone = vec3(0.2, 0.186, 0.172) * (1.0 + grain1 * 0.55) * (1.0 - seam * 0.5);

    // Daylight coming in, strongest on the edges nearest the sea.
    vec3 toMouth = uMouth - vWorld;
    float reach = length(toMouth);
    float face1 = max(dot(n, toMouth / reach) + 0.12, 0.0);
    vec3 c = stone * vec3(0.13, 0.16, 0.21);
    c += stone * uHorizon * face1 * 4.4 / (1.0 + reach * reach / 900.0);

    // Warm wash climbing the frames from the lamps.
    c += stone * vec3(1.0, 0.58, 0.28) * exp(-vWorld.y / 7.0) * 1.1 * (1.0 - abs(n.y));
    c += vec3(1.0, 0.6, 0.28) * lamplight(vWorld) * 0.25;
    c *= mix(0.45, 1.0, smoothstep(0.05, 1.3, vWorld.y + grain1));

    // Lit air between here and the opening.
    vec3 ray = -toEye / dist;
    float into = pow(max(dot(ray, normalize(uMouth - cameraPosition)), 0.0), 7.0);
    float dust = 0.75 + 0.5 * noise(ray.xy * 9.0 + uTime * 0.04);
    c += uHorizon * into * dust * (1.0 - exp(-dist / 260.0)) * 0.55;
    gl_FragColor = vec4(grain(c), 1.0);
  }
`;

/** The engineering chamber: blue-black stone, lit by its own lines and wall lamps. */
export const chamberFragment = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormalW;
  ${air}
  void main() {
    if (vWorld.y < 0.0) discard;
    vec3 n = normalize(vNormalW);
    float dist = distance(cameraPosition, vWorld);
    vec2 face = abs(n.x) > 0.5 ? vWorld.zy : (abs(n.y) > 0.5 ? vWorld.xz : vWorld.xy);
    float grit = (fbm(face * vec2(0.9, 1.6), 4) - 0.47) / (1.0 + dist * 0.006);
    vec2 joint = abs(fract(face / vec2(8.75, 5.0)) - 0.5);
    float seam = max(smoothstep(0.492, 0.498, joint.x), smoothstep(0.486, 0.496, joint.y)) / (1.0 + dist * 0.012);
    vec3 stone = vec3(0.115, 0.145, 0.18) * (1.0 + grit * 0.6) * (1.0 - seam * 0.45);
    vec3 blue = vec3(0.45, 0.72, 1.0);

    vec3 c = stone * (0.42 + 0.5 * max(n.y, 0.0) + 0.34 * max(n.z, 0.0));
    // Wall lamps, one to a bay.
    float wall = smoothstep(42.0, 45.0, abs(vWorld.x)) * step(vWorld.z, -640.0);
    float along = abs(fract((vWorld.z + 640.0) / 35.0) - 0.5) * 35.0;
    c += stone * blue * wall * exp(-along / 5.0) * exp(-abs(vWorld.y - 14.0) / 13.0) * 3.0;
    // The sides of everything else catch them too, and the lines on the water.
    c += stone * blue * abs(n.x) * (1.0 - wall) * 1.1 * exp(-vWorld.y / 26.0);
    c += stone * blue * exp(-vWorld.y / 4.5) * 0.9;
    c += vec3(1.0, 0.6, 0.28) * lamplight(vWorld) * 0.25;
    c *= mix(0.5, 1.0, smoothstep(0.05, 1.2, vWorld.y + grit));
    gl_FragColor = vec4(grain(mist(c, dist)), 1.0);
  }
`;

export const galleryVertex = /* glsl */ `
  attribute vec3 tint;
  varying vec3 vWorld;
  varying vec3 vNormalW;
  varying vec3 vTint;
  void main() {
    #ifdef USE_INSTANCING
      vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
    #else
      vec4 w = modelMatrix * vec4(position, 1.0);
    #endif
    vWorld = w.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vTint = tint;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

/** The exhibition hall. Each room has one large light, over its stage, in its own colour. */
export const galleryFragment = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormalW;
  varying vec3 vTint;
  uniform vec3 uRooms[7];
  ${air}
  void main() {
    if (vWorld.y < 0.0) discard;
    float dist = distance(cameraPosition, vWorld);
    float room = floor((-1270.0 - vWorld.z) / 120.0);
    float inside = step(0.0, room);
    room = clamp(room, 0.0, 6.0);
    vec3 tone = uRooms[int(room)];
    if (vTint.r > 1.5) {
      gl_FragColor = vec4(mist(tone * 0.62 + 0.36, dist), 1.0);
      return;
    }

    vec3 n = normalize(vNormalW);
    vec2 face = abs(n.x) > 0.5 ? vWorld.zy : (abs(n.y) > 0.5 ? vWorld.xz : vWorld.xy);
    float grit = (fbm(face * vec2(0.8, 1.1), 3) - 0.44) / (1.0 + dist * 0.01);
    vec3 stone = vTint * (1.0 + grit * 0.4);

    float side = mod(room, 2.0) < 0.5 ? 1.0 : -1.0;
    vec3 lamp = mix(vec3(0.0, 12.0, -1246.0), vec3(side * 14.0, 25.0, -1355.0 - 120.0 * room), inside);
    tone = mix(vec3(1.0, 0.78, 0.6), tone, inside);
    vec3 to = lamp - vWorld;
    float away = dot(to, to);
    vec3 c = stone * (0.27 + 0.2 * max(n.y, 0.0) + 0.12 * max(n.z, 0.0));
    c += stone * tone * max(dot(n, to / sqrt(away)) * 0.8 + 0.2, 0.0) * 2.1 / (1.0 + away / 620.0);
    c += stone * tone * exp(-vWorld.y / 5.0) * 0.4;
    c += vec3(1.0, 0.6, 0.28) * lamplight(vWorld) * 0.25;
    c *= mix(0.5, 1.0, smoothstep(0.05, 1.1, vWorld.y + grit));
    gl_FragColor = vec4(grain(mist(c, dist)), 1.0);
  }
`;

/** The terrace: pale stone with the sunrise behind it and the whole sky above. */
export const terraceFragment = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormalW;
  varying vec3 vTint;
  ${air}
  void main() {
    if (vWorld.y < 0.0) discard;
    vec3 n = normalize(vNormalW);
    vec3 toEye = cameraPosition - vWorld;
    float dist = length(toEye);
    vec2 face = abs(n.x) > 0.5 ? vWorld.zy : (abs(n.y) > 0.5 ? vWorld.xz : vWorld.xy);
    float grit = (fbm(face * vec2(0.9, 1.5), 4) - 0.47) / (1.0 + dist * 0.01);
    float drum = smoothstep(0.478, 0.494, abs(fract(vWorld.y / 5.2) - 0.5)) * (1.0 - abs(n.y)) / (1.0 + dist * 0.02);
    vec3 stone = vTint * (1.0 + grit * 0.3) * (1.0 - drum * 0.3);

    vec3 c = stone * (uHorizon * 0.34 + uZenith * (0.44 + 0.2 * max(n.y, 0.0)));
    // Light coming in past the edges, and back up off the floor and water.
    c += stone * uSun * uSunAmount * max(dot(n, normalize(uSunDir + vec3(0.0, 0.12, 0.0))), 0.0) * 0.6;
    c += stone * uHorizon * abs(n.x) * 0.2;
    c += stone * uHorizon * exp(-vWorld.y / 6.0) * 0.14;
    c += vec3(1.0, 0.6, 0.28) * lamplight(vWorld) * 0.15;
    c *= mix(0.62, 1.0, smoothstep(0.05, 0.9, vWorld.y + grit));

    // The sun bleeds round whatever stands in front of it.
    float s = max(dot(-toEye / dist, uSunDir), 0.0);
    c += uSun * uSunAmount * pow(s, 14.0) * 0.16;
    gl_FragColor = vec4(grain(mist(c, dist * 1.6)), 1.0);
  }
`;

/** Nothing but depth, above the water. */
export const depthFragment = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    if (vWorld.y < 0.0) discard;
    gl_FragColor = vec4(1.0);
  }
`;

/** A line of light. */
export const lineFragment = /* glsl */ `
  varying vec3 vWorld;
  uniform float uPower;
  ${air}
  void main() {
    if (vWorld.y < 0.0) discard;
    vec3 c = vec3(0.5, 0.76, 1.0) * uPower;
    gl_FragColor = vec4(mist(c, distance(cameraPosition, vWorld)), 1.0);
  }
`;

/** Lettering on the chamber's stone. */
export const labelFragment = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;
  uniform sampler2D uMap;
  ${air}
  void main() {
    float ink = texture2D(uMap, vUv).a;
    gl_FragColor = vec4(mist(vec3(0.88, 0.94, 1.0), distance(cameraPosition, vWorld)), ink);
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

export const pictureVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;
  void main() {
    vUv = uv;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

/** A picture under the same light as whatever it stands in. */
export const pictureFragment = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;
  uniform sampler2D uMap;
  uniform vec3 uPaper;
  uniform vec2 uSize;
  uniform float uLoaded, uHover, uDaylight, uStood;
  ${air}
  void main() {
    if (vWorld.y < 0.0) discard;
    // Leans in a little when pointed at.
    vec2 uv = (vUv - 0.5) * (1.0 - 0.035 * uHover) + 0.5;
    vec3 c = mix(uPaper, texture2D(uMap, vec2(uv.x, 1.0 - uv.y)).rgb, uLoaded) * 0.97;
    c *= mix(vec3(1.0), uHorizon, uDaylight);

    if (uStood > 0.5) {
      // The surround throws a shadow in from the top and the side away from the sun.
      vec2 in1 = vUv * uSize;
      vec2 in2 = (1.0 - vUv) * uSize;
      float shade = exp(-in2.y * 1.5) * 0.5 + exp(-in1.x * 1.8) * 0.34 + exp(-in2.x * 3.0) * 0.16 + exp(-in1.y * 3.0) * 0.16;
      c *= 1.0 - min(shade, 0.62);
      // Bay light: warmer on the lit side, the colour of the sky on the other.
      c *= mix(vec3(0.9, 0.95, 0.98), vec3(1.05, 1.02, 0.96), clamp(1.0 - vUv.x + (vUv.y - 0.5) * 0.4, 0.0, 1.0));
      // Light thrown up off the moving water.
      vec2 p = vWorld.xy * vec2(0.5, 0.9);
      float wave = noise(p + vec2(uTime * 0.35, -uTime * 0.2)) + noise(p * 1.7 - vec2(uTime * 0.28, uTime * 0.16));
      c += uHorizon * smoothstep(0.3, 0.0, abs(wave - 1.0)) * exp(-in1.y / 1.6) * 0.09;
      // Mist lying on the water reaches its foot.
      c = mix(c, uHorizon, exp(-in1.y / 1.3) * 0.3);
    }
    gl_FragColor = vec4(mist(c, distance(cameraPosition, vWorld) * mix(0.5, 0.8, uStood)), 1.0);
  }
`;

export const glowVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv * 2.0 - 1.0;
    vec4 p = vec4(position, 1.0);
    #ifdef USE_INSTANCING
      p = instanceMatrix * p;
    #endif
    gl_Position = projectionMatrix * modelViewMatrix * p;
  }
`;

/** A lamp seen through damp air: a small hot core in a wide soft halo. */
export const glowFragment = /* glsl */ `
  varying vec2 vUv;
  uniform float uPower, uCool;
  void main() {
    float d = length(vUv);
    float fade = smoothstep(1.0, 0.0, d);
    float light = smoothstep(0.075, 0.035, d) + 0.34 * exp(-d * 9.0) + 0.12 * fade * fade;
    vec3 halo = mix(vec3(1.0, 0.52, 0.2), vec3(0.28, 0.58, 0.9), uCool);
    vec3 core = mix(vec3(1.0, 0.9, 0.7), vec3(0.85, 0.95, 1.0), uCool);
    gl_FragColor = vec4(mix(halo, core, smoothstep(0.15, 0.0, d)) * light * uPower * fade, 0.0);
  }
`;

/** A paper lantern in the air: a lit body with a soft halo round it. */
export const lanternFragment = /* glsl */ `
  varying vec2 vUv;
  void main() {
    // Wider at the top than at the open end, where the flame is.
    vec2 p = vUv * vec2(3.6, 3.0);
    float half1 = 0.62 + 0.12 * p.y;
    float body = smoothstep(half1, half1 - 0.12, abs(p.x)) * smoothstep(0.95, 0.82, abs(p.y));
    float flame = exp(-length(p - vec2(0.0, -0.6)) * 1.3);
    vec3 paper = mix(vec3(0.9, 0.4, 0.16), vec3(1.0, 0.9, 0.62), flame);
    float d = length(vUv);
    vec3 halo = vec3(1.0, 0.56, 0.24) * exp(-d * 5.0) * smoothstep(1.0, 0.3, d) * 0.5;
    gl_FragColor = vec4(mix(halo, paper, body), body);
  }
`;

/** Birds: a shape against the light, and nothing else. */
export const birdFragment = /* glsl */ `
  uniform vec3 uZenith;
  void main() {
    gl_FragColor = vec4(uZenith * 0.42, 1.0);
  }
`;

/**
 * The traveller in the boat: a drawing on a sheet, 910 by 760. Places in it are
 * given in its own pixels, from the top left.
 */
export const travellerVertex = /* glsl */ `
  uniform float uTime, uScale;
  varying vec2 vUv;
  varying vec3 vWorld;
  void main() {
    vUv = uv;
    vec2 p = vec2(uv.x * 910.0, (1.0 - uv.y) * 760.0);
    vec2 move = vec2(0.0);

    // The chest fills, and lifts everything above the waist a little.
    float breath = sin(uTime * 1.6);
    vec2 chest = (p - vec2(545.0, 350.0)) / vec2(130.0, 110.0);
    move += (p - vec2(545.0, 350.0)) * 0.012 * breath * exp(-dot(chest, chest));
    move.y -= 1.8 * breath * smoothstep(520.0, 330.0, p.y);

    // The head tips about the neck, and the hair moves most at its ends.
    float head = smoothstep(285.0, 205.0, p.y) * (1.0 - smoothstep(690.0, 750.0, p.x));
    float tip = (sin(uTime * 0.62) * 0.7 + sin(uTime * 1.13) * 0.3) * 0.035;
    vec2 arm = p - vec2(565.0, 262.0);
    move += vec2(-arm.y, arm.x) * tip * head;
    move.x += sin(uTime * 2.4 + p.x * 0.03) * 2.6 * smoothstep(110.0, 20.0, p.y);

    // One hand works the rope, which swings below it; the other leans on the oar.
    float rope = smoothstep(690.0, 790.0, p.x);
    move.y += sin(uTime * 1.1) * 5.0 * rope;
    move.x += sin(uTime * 1.5 - p.y * 0.008) * 0.05 * max(p.y - 250.0, 0.0) * smoothstep(745.0, 785.0, p.x);
    move.y += sin(uTime * 0.9) * 7.0 * smoothstep(400.0, 0.0, p.x);

    vec4 w = modelMatrix * vec4(position + vec3(move.x, -move.y, 0.0) * uScale, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

export const travellerFragment = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;
  uniform sampler2D uPicture;
  uniform float uBlink;
  ${air}
  void main() {
    vec4 art = texture2D(uPicture, vUv);
    if (art.a < 0.02 || vWorld.y < 0.0) discard;
    vec2 p = vec2(vUv.x * 910.0, (1.0 - vUv.y) * 760.0);

    // Closed lids, drawn over each eye from the top down.
    for (int i = 0; i < 2; i++) {
      vec2 e = (p - (i == 0 ? vec2(566.0, 154.0) : vec2(621.0, 154.0))) / (i == 0 ? vec2(15.0, 15.0) : vec2(13.0, 15.0));
      float within = 1.0 - smoothstep(0.85, 1.05, length(e));
      float edge = mix(-1.1, 0.55, uBlink);
      float lid = within * (1.0 - smoothstep(edge - 0.08, edge + 0.08, e.y)) * step(0.02, uBlink);
      float lash = within * (1.0 - smoothstep(0.1, 0.22, abs(e.y - edge + 0.25 * e.x * e.x))) * step(0.3, uBlink);
      art.rgb = mix(mix(art.rgb, vec3(0.93, 0.72, 0.52), lid), vec3(0.12, 0.08, 0.07), lash);
    }

    // The drawing was made in daylight. Here it takes on the light of the hour.
    vec3 light = mix(uHorizon, uZenith, 0.35);
    light = mix(vec3(dot(light, vec3(0.33))), light, 0.6) * 0.72 + 0.34;
    vec3 c = art.rgb * min(light, vec3(1.04));
    c += art.rgb * vec3(1.0, 0.6, 0.28) * lamplight(vWorld) * 0.4;
    // The sun catches the edge that is turned to it.
    float inside = texture2D(uPicture, vUv + vec2(-0.0015, 0.004)).a;
    c += uSun * uSunAmount * (1.0 - inside) * 0.28;
    gl_FragColor = vec4(grain(mist(c, distance(cameraPosition, vWorld))), art.a);
  }
`;

/** A soft shadow under something resting on a surface. */
export const contactFragment = /* glsl */ `
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    gl_FragColor = vec4(0.0, 0.0, 0.0, 0.6 * smoothstep(1.0, 0.15, d));
  }
`;

export const contactVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
