// Pool ripples and splash droplets share their impact position and phase.
export const rainImpactFunctions = /* glsl */ `
  const float RAIN_IMPACT_DENSITY = 1.6;
  float rainHash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  vec2 rainImpactCenter(vec2 tile) {
    return vec2(rainHash(tile + 41.0), rainHash(tile + 83.0));
  }
  float rainImpactAge(vec2 tile, float time) {
    return fract(time * 1.1 + rainHash(tile + 41.0) * 7.0);
  }
`;

export const rainVertex = /* glsl */ `
  attribute vec4 aRain;
  uniform float uTime;
  uniform vec2 uViewport;
  uniform float uTanHalfFov;
  uniform vec3 uOrigin;
  uniform vec3 uForward;
  uniform vec3 uRight;
  varying vec2 vUv;
  varying float vOpacity;

  void main() {
    vUv = uv;
    float depth = mix(2.5, 30.0, pow(aRain.z, 1.5));
    float speed = mix(5.5, 9.0, aRain.w);
    float top = 11.5 + aRain.w * 2.0;
    float lifetime = (top + 1.84) / speed;
    float life = fract(aRain.y + uTime / lifetime);
    float age = life * lifetime;
    // Integrate a shared, slowly changing breeze from this drop's spawn time.
    float wind = 0.7 + 0.28 * cos(uTime * 0.57) + 0.12 * cos(uTime * 1.13);
    float drift = 0.7 * age
      + 0.28 / 0.57 * (sin(uTime * 0.57) - sin((uTime - age) * 0.57))
      + 0.12 / 1.13 * (sin(uTime * 1.13) - sin((uTime - age) * 1.13));
    float span = 2.0 * depth * uTanHalfFov * uViewport.x / uViewport.y * 1.4 + 3.0;
    vec3 world = uOrigin + uForward * depth + uRight * ((aRain.x - 0.5) * span);
    world.y = top - speed * age;
    world.x += drift;
    world.z += 0.12 * age;

    // Project a world-space trajectory into a tapered motion-blur quad.
    // The rain remains in the valley as the camera moves; it is not lens-locked.
    vec3 velocity = vec3(wind, -speed, 0.12);
    float exposure = mix(0.012, 0.026, aRain.w);
    vec4 head = projectionMatrix * viewMatrix * vec4(world, 1.0);
    vec4 tail = projectionMatrix * viewMatrix * vec4(world - velocity * exposure, 1.0);
    vec2 direction = (head.xy / max(0.1, head.w) - tail.xy / max(0.1, tail.w)) * uViewport;
    direction /= max(length(direction), 0.0001);
    vec2 normal = vec2(-direction.y, direction.x);
    vec4 clip = mix(head, tail, uv.y);
    float width = mix(0.85, 1.8, aRain.w) * mix(1.0, 0.3, uv.y);
    clip.xy += normal * (uv.x - 0.5) * width * 2.0 / uViewport * clip.w;
    gl_Position = clip;
    float depthFade = 1.0 - smoothstep(10.0, 30.0, depth) * 0.55;
    vOpacity = mix(0.30, 0.70, aRain.w) * depthFade
      * smoothstep(0.0, 0.04, life) * (1.0 - smoothstep(0.98, 1.0, life));
  }
`;

export const rainFragment = /* glsl */ `
  uniform vec3 uColor;
  varying vec2 vUv;
  varying float vOpacity;
  void main() {
    float softEdge = exp(-pow((vUv.x - 0.5) * 3.5, 2.0));
    float tail = smoothstep(0.0, 0.045, vUv.y) * pow(1.0 - vUv.y, 0.75);
    float alpha = softEdge * tail * vOpacity;
    if (alpha < 0.012) discard;
    gl_FragColor = vec4(uColor, alpha);
    #include <colorspace_fragment>
  }
`;

export const splashVertex = /* glsl */ `
  attribute vec4 aSplash;
  attribute float aSurface;
  uniform float uTime;
  uniform vec2 uViewport;
  varying vec2 vUv;
  varying float vOpacity;
  ${rainImpactFunctions}
  void main() {
    vUv = uv;
    float age = rainImpactAge(aSplash.xy, uTime) / 1.1;
    float launch = mix(0.8, 1.3, aSplash.w);
    float life = launch / 3.5;
    vOpacity = smoothstep(0.0, 0.035, age) * (1.0 - smoothstep(life * 0.45, life, age)) * 0.65;
    if (age >= life) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
    vec2 center = (aSplash.xy + rainImpactCenter(aSplash.xy)) / RAIN_IMPACT_DENSITY;
    float angle = aSplash.z * 6.283185;
    float radius = mix(0.2, 0.5, aSplash.w) * age;
    vec3 world = vec3(center.x + cos(angle) * radius, aSurface + launch * age - 3.5 * age * age, center.y + sin(angle) * radius);
    vec4 view = viewMatrix * vec4(world, 1.0);
    vec4 clip = projectionMatrix * view;
    float diameter = clamp(24.0 / max(1.0, -view.z), 1.0, 3.2);
    clip.xy += (uv - 0.5) * diameter * 2.0 / uViewport * clip.w;
    gl_Position = clip;
  }
`;

export const splashFragment = /* glsl */ `
  uniform vec3 uColor;
  varying vec2 vUv;
  varying float vOpacity;
  void main() {
    float radius = length((vUv - 0.5) * vec2(1.15, 0.85));
    float alpha = (1.0 - smoothstep(0.05, 0.5, radius)) * vOpacity;
    if (alpha < 0.015) discard;
    gl_FragColor = vec4(uColor, alpha);
    #include <colorspace_fragment>
  }
`;
