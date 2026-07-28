import * as THREE from 'three'

// ─── Helpers ────────────────────────────────────────────────────
const random = (base) =>
  Array.isArray(base) ? Math.random() * (base[1] - base[0]) + base[0] : Math.random() * base

const pickRandom = (arr) =>
  Array.isArray(arr) ? arr[Math.floor(Math.random() * arr.length)] : arr

function lerp(current, target, speed = 0.1, limit = 0.001) {
  let change = (target - current) * speed
  if (Math.abs(change) < limit) change = target - current
  return change
}

const nsin = (val) => Math.sin(val) * 0.5 + 0.5

// ─── Distortion Presets ─────────────────────────────────────────
const mountainUniforms = {
  uFreq: { value: new THREE.Vector3(3, 6, 10) },
  uAmp: { value: new THREE.Vector3(30, 30, 20) }
}
const xyUniforms = {
  uFreq: { value: new THREE.Vector2(5, 2) },
  uAmp: { value: new THREE.Vector2(25, 15) }
}
const LongRaceUniforms = {
  uFreq: { value: new THREE.Vector2(2, 3) },
  uAmp: { value: new THREE.Vector2(35, 10) }
}
const turbulentUniforms = {
  uFreq: { value: new THREE.Vector4(4, 8, 8, 1) },
  uAmp: { value: new THREE.Vector4(25, 5, 10, 10) }
}
const deepUniforms = {
  uFreq: { value: new THREE.Vector2(4, 8) },
  uAmp: { value: new THREE.Vector2(10, 20) },
  uPowY: { value: new THREE.Vector2(20, 2) }
}

const distortions = {
  mountainDistortion: {
    uniforms: mountainUniforms,
    getDistortion: `
      uniform vec3 uAmp;
      uniform vec3 uFreq;
      #define PI 3.14159265358979
      float nsin(float val){ return sin(val) * 0.5 + 0.5; }
      vec3 getDistortion(float progress){
        float movementProgressFix = 0.02;
        return vec3(
          cos(progress * PI * uFreq.x + uTime) * uAmp.x - cos(movementProgressFix * PI * uFreq.x + uTime) * uAmp.x,
          nsin(progress * PI * uFreq.y + uTime) * uAmp.y - nsin(movementProgressFix * PI * uFreq.y + uTime) * uAmp.y,
          nsin(progress * PI * uFreq.z + uTime) * uAmp.z - nsin(movementProgressFix * PI * uFreq.z + uTime) * uAmp.z
        );
      }
    `,
    getJS: (progress, time) => {
      let { uFreq, uAmp } = mountainUniforms
      let d = new THREE.Vector3(
        Math.cos(progress * Math.PI * uFreq.value.x + time) * uAmp.value.x - Math.cos(0.02 * Math.PI * uFreq.value.x + time) * uAmp.value.x,
        nsin(progress * Math.PI * uFreq.value.y + time) * uAmp.value.y - nsin(0.02 * Math.PI * uFreq.value.y + time) * uAmp.value.y,
        nsin(progress * Math.PI * uFreq.value.z + time) * uAmp.value.z - nsin(0.02 * Math.PI * uFreq.value.z + time) * uAmp.value.z
      )
      return d.multiply(new THREE.Vector3(2, 2, 2)).add(new THREE.Vector3(0, 0, -5))
    }
  },
  xyDistortion: {
    uniforms: xyUniforms,
    getDistortion: `
      uniform vec2 uFreq;
      uniform vec2 uAmp;
      #define PI 3.14159265358979
      vec3 getDistortion(float progress){
        float movementProgressFix = 0.02;
        return vec3(
          cos(progress * PI * uFreq.x + uTime) * uAmp.x - cos(movementProgressFix * PI * uFreq.x + uTime) * uAmp.x,
          sin(progress * PI * uFreq.y + PI/2. + uTime) * uAmp.y - sin(movementProgressFix * PI * uFreq.y + PI/2. + uTime) * uAmp.y,
          0.
        );
      }
    `,
    getJS: (progress, time) => {
      let { uFreq, uAmp } = xyUniforms
      let d = new THREE.Vector3(
        Math.cos(progress * Math.PI * uFreq.value.x + time) * uAmp.value.x - Math.cos(0.02 * Math.PI * uFreq.value.x + time) * uAmp.value.x,
        Math.sin(progress * Math.PI * uFreq.value.y + time + Math.PI / 2) * uAmp.value.y - Math.sin(0.02 * Math.PI * uFreq.value.y + time + Math.PI / 2) * uAmp.value.y,
        0
      )
      return d.multiply(new THREE.Vector3(2, 0.4, 1)).add(new THREE.Vector3(0, 0, -3))
    }
  },
  LongRaceDistortion: {
    uniforms: LongRaceUniforms,
    getDistortion: `
      uniform vec2 uFreq;
      uniform vec2 uAmp;
      #define PI 3.14159265358979
      vec3 getDistortion(float progress){
        float camProgress = 0.0125;
        return vec3(
          sin(progress * PI * uFreq.x + uTime) * uAmp.x - sin(camProgress * PI * uFreq.x + uTime) * uAmp.x,
          sin(progress * PI * uFreq.y + uTime) * uAmp.y - sin(camProgress * PI * uFreq.y + uTime) * uAmp.y,
          0.
        );
      }
    `,
    getJS: (progress, time) => {
      let { uFreq, uAmp } = LongRaceUniforms
      let d = new THREE.Vector3(
        Math.sin(progress * Math.PI * uFreq.value.x + time) * uAmp.value.x - Math.sin(0.0125 * Math.PI * uFreq.value.x + time) * uAmp.value.x,
        Math.sin(progress * Math.PI * uFreq.value.y + time) * uAmp.value.y - Math.sin(0.0125 * Math.PI * uFreq.value.y + time) * uAmp.value.y,
        0
      )
      return d.multiply(new THREE.Vector3(1, 1, 0)).add(new THREE.Vector3(0, 0, -5))
    }
  },
  turbulentDistortion: {
    uniforms: turbulentUniforms,
    getDistortion: `
      uniform vec4 uFreq;
      uniform vec4 uAmp;
      float nsin(float val){ return sin(val) * 0.5 + 0.5; }
      #define PI 3.14159265358979
      float getDistortionX(float progress){
        return (cos(PI * progress * uFreq.r + uTime) * uAmp.r + pow(cos(PI * progress * uFreq.g + uTime * (uFreq.g / uFreq.r)), 2.) * uAmp.g);
      }
      float getDistortionY(float progress){
        return (-nsin(PI * progress * uFreq.b + uTime) * uAmp.b + -pow(nsin(PI * progress * uFreq.a + uTime / (uFreq.b / uFreq.a)), 5.) * uAmp.a);
      }
      vec3 getDistortion(float progress){
        return vec3(getDistortionX(progress) - getDistortionX(0.0125), getDistortionY(progress) - getDistortionY(0.0125), 0.);
      }
    `,
    getJS: (progress, time) => {
      const { uFreq, uAmp } = turbulentUniforms
      const getX = p => Math.cos(Math.PI * p * uFreq.value.x + time) * uAmp.value.x + Math.pow(Math.cos(Math.PI * p * uFreq.value.y + time * (uFreq.value.y / uFreq.value.x)), 2) * uAmp.value.y
      const getY = p => -nsin(Math.PI * p * uFreq.value.z + time) * uAmp.value.z - Math.pow(nsin(Math.PI * p * uFreq.value.w + time / (uFreq.value.z / uFreq.value.w)), 5) * uAmp.value.w
      let d = new THREE.Vector3(getX(progress) - getX(progress + 0.007), getY(progress) - getY(progress + 0.007), 0)
      return d.multiply(new THREE.Vector3(-2, -5, 0)).add(new THREE.Vector3(0, 0, -10))
    }
  },
  deepDistortion: {
    uniforms: deepUniforms,
    getDistortion: `
      uniform vec4 uFreq;
      uniform vec4 uAmp;
      uniform vec2 uPowY;
      float nsin(float val){ return sin(val) * 0.5 + 0.5; }
      #define PI 3.14159265358979
      float getDistortionX(float progress){ return sin(progress * PI * uFreq.x + uTime) * uAmp.x; }
      float getDistortionY(float progress){ return pow(abs(progress * uPowY.x), uPowY.y) + sin(progress * PI * uFreq.y + uTime) * uAmp.y; }
      vec3 getDistortion(float progress){
        return vec3(getDistortionX(progress) - getDistortionX(0.02), getDistortionY(progress) - getDistortionY(0.02), 0.);
      }
    `,
    getJS: (progress, time) => {
      const { uFreq, uAmp, uPowY } = deepUniforms
      const getX = p => Math.sin(p * Math.PI * uFreq.value.x + time) * uAmp.value.x
      const getY = p => Math.pow(p * uPowY.value.x, uPowY.value.y) + Math.sin(p * Math.PI * uFreq.value.y + time) * uAmp.value.y
      let d = new THREE.Vector3(getX(progress) - getX(progress + 0.01), getY(progress) - getY(progress + 0.01), 0)
      return d.multiply(new THREE.Vector3(-2, -4, 0)).add(new THREE.Vector3(0, 0, -10))
    }
  }
}

// ─── Shaders ────────────────────────────────────────────────────
const carLightsFragment = `
  #define USE_FOG;
  ${THREE.ShaderChunk['fog_pars_fragment']}
  varying vec3 vColor;
  varying vec2 vUv;
  uniform vec2 uFade;
  void main() {
    vec3 color = vec3(vColor);
    float alpha = smoothstep(uFade.x, uFade.y, vUv.x);
    gl_FragColor = vec4(color, alpha);
    if (gl_FragColor.a < 0.0001) discard;
    ${THREE.ShaderChunk['fog_fragment']}
  }
`

const carLightsVertex = `
  #define USE_FOG;
  ${THREE.ShaderChunk['fog_pars_vertex']}
  attribute vec3 aOffset;
  attribute vec3 aMetrics;
  attribute vec3 aColor;
  uniform float uTravelLength;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vColor;
  #include <getDistortion_vertex>
  void main() {
    vec3 transformed = position.xyz;
    float radius = aMetrics.r;
    float myLength = aMetrics.g;
    float speed = aMetrics.b;
    transformed.xy *= radius;
    transformed.z *= myLength;
    transformed.z += myLength - mod(uTime * speed + aOffset.z, uTravelLength);
    transformed.xy += aOffset.xy;
    float progress = abs(transformed.z / uTravelLength);
    transformed.xyz += getDistortion(progress);
    vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.);
    gl_Position = projectionMatrix * mvPosition;
    vUv = uv;
    vColor = aColor;
    ${THREE.ShaderChunk['fog_vertex']}
  }
`

const sideSticksVertex = `
  #define USE_FOG;
  ${THREE.ShaderChunk['fog_pars_vertex']}
  attribute float aOffset;
  attribute vec3 aColor;
  attribute vec2 aMetrics;
  uniform float uTravelLength;
  uniform float uTime;
  varying vec3 vColor;
  mat4 rotationY( in float angle ) {
    return mat4(cos(angle), 0, sin(angle), 0, 0, 1.0, 0, 0, -sin(angle), 0, cos(angle), 0, 0, 0, 0, 1);
  }
  #include <getDistortion_vertex>
  void main(){
    vec3 transformed = position.xyz;
    float width = aMetrics.x;
    float height = aMetrics.y;
    transformed.xy *= vec2(width, height);
    float time = mod(uTime * 60. * 2. + aOffset, uTravelLength);
    transformed = (rotationY(3.14/2.) * vec4(transformed,1.)).xyz;
    transformed.z += -uTravelLength + time;
    float progress = abs(transformed.z / uTravelLength);
    transformed.xyz += getDistortion(progress);
    transformed.y += height / 2.;
    transformed.x += -width / 2.;
    vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.);
    gl_Position = projectionMatrix * mvPosition;
    vColor = aColor;
    ${THREE.ShaderChunk['fog_vertex']}
  }
`

const sideSticksFragment = `
  #define USE_FOG;
  ${THREE.ShaderChunk['fog_pars_fragment']}
  varying vec3 vColor;
  void main(){
    vec3 color = vec3(vColor);
    gl_FragColor = vec4(color,1.);
    ${THREE.ShaderChunk['fog_fragment']}
  }
`

const roadBaseFragment = `
  #define USE_FOG;
  varying vec2 vUv;
  uniform vec3 uColor;
  uniform float uTime;
  #include <roadMarkings_vars>
  ${THREE.ShaderChunk['fog_pars_fragment']}
  void main() {
    vec2 uv = vUv;
    vec3 color = vec3(uColor);
    #include <roadMarkings_fragment>
    gl_FragColor = vec4(color, 1.);
    ${THREE.ShaderChunk['fog_fragment']}
  }
`

const roadMarkingsVars = `
  uniform float uLanes;
  uniform vec3 uBrokenLinesColor;
  uniform vec3 uShoulderLinesColor;
  uniform float uShoulderLinesWidthPercentage;
  uniform float uBrokenLinesWidthPercentage;
  uniform float uBrokenLinesLengthPercentage;
  highp float random(vec2 co) {
    highp float a = 12.9898;
    highp float b = 78.233;
    highp float c = 43758.5453;
    highp float dt = dot(co.xy, vec2(a, b));
    highp float sn = mod(dt, 3.14);
    return fract(sin(sn) * c);
  }
`

const roadMarkingsFragment = `
  uv.y = mod(uv.y + uTime * 0.05, 1.);
  float laneWidth = 1.0 / uLanes;
  float brokenLineWidth = laneWidth * uBrokenLinesWidthPercentage;
  float laneEmptySpace = 1. - uBrokenLinesLengthPercentage;
  float brokenLines = step(1.0 - brokenLineWidth, fract(uv.x * 2.0)) * step(laneEmptySpace, fract(uv.y * 10.0));
  float sideLines = step(1.0 - brokenLineWidth, fract((uv.x - laneWidth * (uLanes - 1.0)) * 2.0)) + step(brokenLineWidth, uv.x);
  brokenLines = mix(brokenLines, sideLines, uv.x);
  // Apply colors
  color = mix(color, uBrokenLinesColor, brokenLines);
  float shoulderLines = step(1.0 - uShoulderLinesWidthPercentage, uv.x) + step(uv.x, uShoulderLinesWidthPercentage);
  color = mix(color, uShoulderLinesColor, shoulderLines);
`

const islandFragment = roadBaseFragment
  .replace('#include <roadMarkings_fragment>', '')
  .replace('#include <roadMarkings_vars>', '')

const roadFragment = roadBaseFragment
  .replace('#include <roadMarkings_fragment>', roadMarkingsFragment)
  .replace('#include <roadMarkings_vars>', roadMarkingsVars)

const roadVertex = `
  #define USE_FOG;
  uniform float uTime;
  ${THREE.ShaderChunk['fog_pars_vertex']}
  uniform float uTravelLength;
  varying vec2 vUv;
  #include <getDistortion_vertex>
  void main() {
    vec3 transformed = position.xyz;
    vec3 distortion = getDistortion((transformed.y + uTravelLength / 2.) / uTravelLength);
    transformed.x += distortion.x;
    transformed.z += distortion.y;
    transformed.y += -1. * distortion.z;
    vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.);
    gl_Position = projectionMatrix * mvPosition;
    vUv = uv;
    ${THREE.ShaderChunk['fog_vertex']}
  }
`

// ─── CarLights class ────────────────────────────────────────────
class CarLights {
  constructor(app, options, colors, speed, fade) {
    this.app = app
    this.options = options
    this.colors = colors
    this.speed = speed
    this.fade = fade
  }

  init() {
    const options = this.options
    const curve = new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1))
    const geometry = new THREE.TubeGeometry(curve, 40, 1, 8, false)

    const instanced = new THREE.InstancedBufferGeometry().copy(geometry)
    instanced.instanceCount = options.lightPairsPerRoadWay * 2

    const laneWidth = options.roadWidth / options.lanesPerRoad

    const aOffset = []
    const aMetrics = []
    const aColor = []

    let colors = this.colors
    if (Array.isArray(colors)) {
      colors = colors.map(c => new THREE.Color(c))
    } else {
      colors = new THREE.Color(colors)
    }

    for (let i = 0; i < options.lightPairsPerRoadWay; i++) {
      const radius = random(options.carLightsRadius)
      const length = random(options.carLightsLength)
      const speed = random(this.speed)

      const carLane = i % options.lanesPerRoad
      let laneX = carLane * laneWidth - options.roadWidth / 2 + laneWidth / 2

      const carWidth = random(options.carWidthPercentage) * laneWidth
      const carShiftX = random(options.carShiftX) * laneWidth
      laneX += carShiftX

      const offsetY = random(options.carFloorSeparation) + radius * 1.3
      const offsetZ = -random(options.length)

      aOffset.push(laneX - carWidth / 2, offsetY, offsetZ)
      aOffset.push(laneX + carWidth / 2, offsetY, offsetZ)

      aMetrics.push(radius, length, speed)
      aMetrics.push(radius, length, speed)

      const color = pickRandom(colors)
      aColor.push(color.r, color.g, color.b)
      aColor.push(color.r, color.g, color.b)
    }

    instanced.setAttribute('aOffset', new THREE.InstancedBufferAttribute(new Float32Array(aOffset), 3, false))
    instanced.setAttribute('aMetrics', new THREE.InstancedBufferAttribute(new Float32Array(aMetrics), 3, false))
    instanced.setAttribute('aColor', new THREE.InstancedBufferAttribute(new Float32Array(aColor), 3, false))

    const material = new THREE.ShaderMaterial({
      fragmentShader: carLightsFragment,
      vertexShader: carLightsVertex,
      transparent: true,
      uniforms: Object.assign(
        { uTime: { value: 0 }, uTravelLength: { value: options.length }, uFade: { value: this.fade } },
        this.app.fogUniforms,
        options.distortion.uniforms
      )
    })

    material.onBeforeCompile = shader => {
      shader.vertexShader = shader.vertexShader.replace('#include <getDistortion_vertex>', options.distortion.getDistortion)
    }

    const mesh = new THREE.Mesh(instanced, material)
    mesh.frustumCulled = false
    this.app.scene.add(mesh)
    this.mesh = mesh
  }

  update(time) {
    this.mesh.material.uniforms.uTime.value = time
  }
}

// ─── LightsSticks class ─────────────────────────────────────────
class LightsSticks {
  constructor(app, options) {
    this.app = app
    this.options = options
  }

  init() {
    const options = this.options
    const geometry = new THREE.PlaneGeometry(1, 1)
    const instanced = new THREE.InstancedBufferGeometry().copy(geometry)
    const totalSticks = options.totalSideLightSticks
    instanced.instanceCount = totalSticks

    const stickoffset = options.length / (totalSticks - 1)
    const aOffset = []
    const aColor = []
    const aMetrics = []

    let colors = options.colors.sticks
    if (Array.isArray(colors)) {
      colors = colors.map(c => new THREE.Color(c))
    } else {
      colors = new THREE.Color(colors)
    }

    for (let i = 0; i < totalSticks; i++) {
      const width = random(options.lightStickWidth)
      const height = random(options.lightStickHeight)
      aOffset.push((i - 1) * stickoffset * 2 + stickoffset * Math.random())

      const color = pickRandom(colors)
      aColor.push(color.r, color.g, color.b)
      aMetrics.push(width, height)
    }

    instanced.setAttribute('aOffset', new THREE.InstancedBufferAttribute(new Float32Array(aOffset), 1, false))
    instanced.setAttribute('aColor', new THREE.InstancedBufferAttribute(new Float32Array(aColor), 3, false))
    instanced.setAttribute('aMetrics', new THREE.InstancedBufferAttribute(new Float32Array(aMetrics), 2, false))

    const material = new THREE.ShaderMaterial({
      fragmentShader: sideSticksFragment,
      vertexShader: sideSticksVertex,
      side: THREE.DoubleSide,
      uniforms: Object.assign(
        { uTravelLength: { value: options.length }, uTime: { value: 0 } },
        this.app.fogUniforms,
        options.distortion.uniforms
      )
    })

    material.onBeforeCompile = shader => {
      shader.vertexShader = shader.vertexShader.replace('#include <getDistortion_vertex>', options.distortion.getDistortion)
    }

    const mesh = new THREE.Mesh(instanced, material)
    mesh.frustumCulled = false
    this.app.scene.add(mesh)
    this.mesh = mesh
  }

  update(time) {
    this.mesh.material.uniforms.uTime.value = time
  }
}

// ─── Road class ─────────────────────────────────────────────────
class Road {
  constructor(app, options) {
    this.app = app
    this.options = options
    this.uTime = { value: 0 }
  }

  createPlane(side, width, isRoad) {
    const options = this.options
    const geometry = new THREE.PlaneGeometry(
      isRoad ? options.roadWidth : options.islandWidth,
      options.length,
      20,
      100
    )
    let uniforms = {
      uTravelLength: { value: options.length },
      uColor: { value: new THREE.Color(isRoad ? options.colors.roadColor : options.colors.islandColor) },
      uTime: this.uTime
    }

    if (isRoad) {
      uniforms = Object.assign(uniforms, {
        uLanes: { value: options.lanesPerRoad },
        uBrokenLinesColor: { value: new THREE.Color(options.colors.brokenLines) },
        uShoulderLinesColor: { value: new THREE.Color(options.colors.shoulderLines) },
        uShoulderLinesWidthPercentage: { value: options.shoulderLinesWidthPercentage },
        uBrokenLinesLengthPercentage: { value: options.brokenLinesLengthPercentage },
        uBrokenLinesWidthPercentage: { value: options.brokenLinesWidthPercentage }
      })
    }

    const material = new THREE.ShaderMaterial({
      fragmentShader: isRoad ? roadFragment : islandFragment,
      vertexShader: roadVertex,
      side: THREE.DoubleSide,
      uniforms: Object.assign(uniforms, this.app.fogUniforms, options.distortion.uniforms)
    })

    material.onBeforeCompile = shader => {
      shader.vertexShader = shader.vertexShader.replace('#include <getDistortion_vertex>', options.distortion.getDistortion)
    }

    const mesh = new THREE.Mesh(geometry, material)
    mesh.rotation.x = -Math.PI / 2
    mesh.position.z = -options.length / 2
    mesh.position.x += (this.options.islandWidth / 2 + options.roadWidth / 2) * side
    this.app.scene.add(mesh)

    return mesh
  }

  init() {
    this.leftRoadWay = this.createPlane(-1, this.options.roadWidth, true)
    this.rightRoadWay = this.createPlane(1, this.options.roadWidth, true)
    this.island = this.createPlane(0, this.options.islandWidth, false)
  }

  update(time) {
    this.uTime.value = time
  }
}

// ─── App class ──────────────────────────────────────────────────
class HyperspeedApp {
  constructor(container, options = {}) {
    this.options = options
    this.container = container
    this.hasValidSize = false

    const initW = Math.max(1, container.offsetWidth)
    const initH = Math.max(1, container.offsetHeight)

    this.renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true })
    this.renderer.setSize(initW, initH, false)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    container.appendChild(this.renderer.domElement)

    this.camera = new THREE.PerspectiveCamera(options.fov, initW / initH, 0.1, 10000)
    this.camera.position.set(0, 8, -5)

    this.scene = new THREE.Scene()
    this.scene.background = null

    const fog = new THREE.Fog(options.colors.background, options.length * 0.2, options.length * 500)
    this.scene.fog = fog
    this.fogUniforms = {
      fogColor: { value: fog.color },
      fogNear: { value: fog.near },
      fogFar: { value: fog.far }
    }

    this.clock = new THREE.Clock()
    this.disposed = false

    this.road = new Road(this, options)
    this.leftCarLights = new CarLights(this, options, options.colors.leftCars, options.movingAwaySpeed, new THREE.Vector2(0, 1 - options.carLightsFade))
    this.rightCarLights = new CarLights(this, options, options.colors.rightCars, options.movingCloserSpeed, new THREE.Vector2(1, 0 + options.carLightsFade))
    this.leftSticks = new LightsSticks(this, options)

    this.fovTarget = options.fov
    this.speedUpTarget = 0
    this.speedUp = 0
    this.timeOffset = 0

    this._onResize = this._onResize.bind(this)
    this._onMouseDown = this._onMouseDown.bind(this)
    this._onMouseUp = this._onMouseUp.bind(this)
    this._onTouchStart = this._onTouchStart.bind(this)
    this._onTouchEnd = this._onTouchEnd.bind(this)
    this._onContextMenu = this._onContextMenu.bind(this)
    this._tick = this._tick.bind(this)

    window.addEventListener('resize', this._onResize)

    if (container.offsetWidth > 0 && container.offsetHeight > 0) {
      this.hasValidSize = true
    }
  }

  _onResize() {
    const w = this.container.offsetWidth
    const h = this.container.offsetHeight
    if (w <= 0 || h <= 0) { this.hasValidSize = false; return }
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.hasValidSize = true
  }

  init() {
    const options = this.options
    this.road.init()
    this.leftCarLights.init()
    this.leftCarLights.mesh.position.setX(-options.roadWidth / 2 - options.islandWidth / 2)
    this.rightCarLights.init()
    this.rightCarLights.mesh.position.setX(options.roadWidth / 2 + options.islandWidth / 2)
    this.leftSticks.init()
    this.leftSticks.mesh.position.setX(-(options.roadWidth + options.islandWidth / 2))

    this.container.addEventListener('mousedown', this._onMouseDown)
    this.container.addEventListener('mouseup', this._onMouseUp)
    this.container.addEventListener('mouseout', this._onMouseUp)
    this.container.addEventListener('touchstart', this._onTouchStart, { passive: true })
    this.container.addEventListener('touchend', this._onTouchEnd, { passive: true })
    this.container.addEventListener('touchcancel', this._onTouchEnd, { passive: true })
    this.container.addEventListener('contextmenu', this._onContextMenu)

    this._tick()
  }

  _onMouseDown() {
    this.fovTarget = this.options.fovSpeedUp
    this.speedUpTarget = this.options.speedUp
  }
  _onMouseUp() {
    this.fovTarget = this.options.fov
    this.speedUpTarget = 0
  }
  _onTouchStart() {
    this.fovTarget = this.options.fovSpeedUp
    this.speedUpTarget = this.options.speedUp
  }
  _onTouchEnd() {
    this.fovTarget = this.options.fov
    this.speedUpTarget = 0
  }
  _onContextMenu(ev) { ev.preventDefault() }

  _update(delta) {
    const lerpPct = Math.exp(-(-60 * Math.log2(1 - 0.1)) * delta)
    this.speedUp += lerp(this.speedUp, this.speedUpTarget, lerpPct, 0.00001)
    this.timeOffset += this.speedUp * delta
    const time = this.clock.elapsedTime + this.timeOffset

    this.rightCarLights.update(time)
    this.leftCarLights.update(time)
    this.leftSticks.update(time)
    this.road.update(time)

    let updateCamera = false
    const fovChange = lerp(this.camera.fov, this.fovTarget, lerpPct)
    if (fovChange !== 0) {
      this.camera.fov += fovChange * delta * 6
      updateCamera = true
    }

    if (this.options.distortion.getJS) {
      const distortion = this.options.distortion.getJS(0.025, time)
      this.camera.lookAt(new THREE.Vector3(
        this.camera.position.x + distortion.x,
        this.camera.position.y + distortion.y,
        this.camera.position.z + distortion.z
      ))
      updateCamera = true
    }
    if (updateCamera) this.camera.updateProjectionMatrix()
  }

  _tick() {
    if (this.disposed) return

    if (!this.hasValidSize) {
      const w = this.container.offsetWidth
      const h = this.container.offsetHeight
      if (w > 0 && h > 0) {
        this.renderer.setSize(w, h, false)
        this.camera.aspect = w / h
        this.camera.updateProjectionMatrix()
        this.hasValidSize = true
      } else {
        requestAnimationFrame(this._tick)
        return
      }
    }

    const canvas = this.renderer.domElement
    if (canvas.width !== canvas.clientWidth || canvas.height !== canvas.clientHeight) {
      if (this.hasValidSize) {
        this.renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
        this.camera.aspect = canvas.clientWidth / canvas.clientHeight
        this.camera.updateProjectionMatrix()
      }
    }

    if (this.hasValidSize) {
      const delta = this.clock.getDelta()
      this.renderer.render(this.scene, this.camera)
      this._update(delta)
    }

    requestAnimationFrame(this._tick)
  }

  dispose() {
    this.disposed = true
    if (this.scene) {
      this.scene.traverse(obj => {
        if (!obj.isMesh) return
        obj.geometry?.dispose()
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach(m => {
              if (m.uniforms) Object.values(m.uniforms).forEach(u => u.value?.dispose?.())
              m.dispose()
            })
          } else {
            if (obj.material.uniforms) Object.values(obj.material.uniforms).forEach(u => u.value?.dispose?.())
            obj.material.dispose()
          }
        }
      })
      this.scene.clear()
    }
    if (this.renderer) {
      this.renderer.dispose()
      this.renderer.forceContextLoss()
      if (this.renderer.domElement?.parentNode) {
        this.renderer.domElement.parentNode.removeChild(this.renderer.domElement)
      }
    }
    window.removeEventListener('resize', this._onResize)
  }
}

// ─── Default config ─────────────────────────────────────────────
const DEFAULT_OPTIONS = {
  distortion: 'turbulentDistortion',
  length: 400,
  roadWidth: 10,
  islandWidth: 2,
  lanesPerRoad: 3,
  fov: 90,
  fovSpeedUp: 150,
  speedUp: 2,
  carLightsFade: 0.4,
  totalSideLightSticks: 20,
  lightPairsPerRoadWay: 40,
  shoulderLinesWidthPercentage: 0.05,
  brokenLinesWidthPercentage: 0.1,
  brokenLinesLengthPercentage: 0.5,
  lightStickWidth: [0.12, 0.5],
  lightStickHeight: [1.3, 1.7],
  movingAwaySpeed: [60, 80],
  movingCloserSpeed: [-120, -160],
  carLightsLength: [400 * 0.03, 400 * 0.2],
  carLightsRadius: [0.05, 0.14],
  carWidthPercentage: [0.3, 0.5],
  carShiftX: [-0.8, 0.8],
  carFloorSeparation: [0, 5],
  colors: {
    roadColor: 0x080808,
    islandColor: 0x0a0a0a,
    background: 0x000000,
    shoulderLines: 0xffffff,
    brokenLines: 0xffffff,
    leftCars: [0xd856bf, 0x6750a2, 0xc247ac],
    rightCars: [0x03b3c3, 0x0e5ea5, 0x324555],
    sticks: 0x03b3c3
  }
}

// ─── Factory ────────────────────────────────────────────────────
export function createHyperspeed(container, effectOptions = {}) {
  const options = {
    ...DEFAULT_OPTIONS,
    ...effectOptions,
    colors: { ...DEFAULT_OPTIONS.colors, ...(effectOptions.colors || {}) }
  }
  options.distortion = distortions[options.distortion]

  const app = new HyperspeedApp(container, options)
  return app
}
