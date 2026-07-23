import {
  Vector3,
  MeshPhysicalMaterial,
  InstancedMesh,
  Timer,
  AmbientLight,
  SphereGeometry,
  ShaderChunk,
  Scene,
  Color,
  Object3D,
  SRGBColorSpace,
  MathUtils,
  PMREMGenerator,
  Vector2,
  WebGLRenderer,
  PerspectiveCamera,
  PointLight,
  ACESFilmicToneMapping,
  Plane,
  Raycaster,
  HemisphereLight
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const { randFloat, randFloatSpread } = MathUtils

// ─── Custom SSS Material ───────────────────────────────────────
class SSMaterial extends MeshPhysicalMaterial {
  constructor(params) {
    super(params)
    this.uniforms = {
      thicknessDistortion: { value: 0.1 },
      thicknessAmbient: { value: 0 },
      thicknessAttenuation: { value: 0.1 },
      thicknessPower: { value: 2 },
      thicknessScale: { value: 10 }
    }
    this.defines.USE_UV = ''
    this.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms)
      shader.fragmentShader =
        `
        uniform float thicknessPower;
        uniform float thicknessScale;
        uniform float thicknessDistortion;
        uniform float thicknessAmbient;
        uniform float thicknessAttenuation;
      ` + shader.fragmentShader
      shader.fragmentShader = shader.fragmentShader.replace(
        'void main() {',
        `
        void RE_Direct_Scattering(const in IncidentLight directLight, const in vec2 uv, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, inout ReflectedLight reflectedLight) {
          vec3 scatteringHalf = normalize(directLight.direction + (geometryNormal * thicknessDistortion));
          float scatteringDot = pow(saturate(dot(geometryViewDir, -scatteringHalf)), thicknessPower) * thicknessScale;
          #ifdef USE_COLOR
            vec3 scatteringIllu = (scatteringDot + thicknessAmbient) * vColor;
          #else
            vec3 scatteringIllu = (scatteringDot + thicknessAmbient) * diffuse;
          #endif
          reflectedLight.directDiffuse += scatteringIllu * thicknessAttenuation * directLight.color;
        }

        void main() {
      `
      )
      const lightsBegin = ShaderChunk.lights_fragment_begin.replaceAll(
        'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );',
        `
          RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
          RE_Direct_Scattering(directLight, vUv, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, reflectedLight);
        `
      )
      shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_begin>', lightsBegin)
      if (this.onBeforeCompile2) this.onBeforeCompile2(shader)
    }
  }
}

// ─── Three Engine ──────────────────────────────────────────────
class ThreeEngine {
  constructor(options) {
    this.config = { ...options }
    this.camera = new PerspectiveCamera()
    this.cameraFov = this.camera.fov
    this.scene = new Scene()
    this.size = { width: 0, height: 0, wWidth: 0, wHeight: 0, ratio: 0, pixelRatio: 0 }
    this.render = this._defaultRender.bind(this)
    this.onBeforeRender = () => {}
    this.onAfterRender = () => {}
    this.onAfterResize = () => {}
    this._visible = false
    this._animating = false
    this.isDisposed = false
    this._resizeTimer = null
    this._resizeObserver = null
    this._intersectionObserver = null
    this._rafId = null
    this._postprocessing = null
    this._timer = new Timer()
    this._clock = { elapsed: 0, delta: 0 }

    this._initCanvas()
    this._initRenderer()
    this._bindEvents()
    this.resize()
  }

  _initCanvas() {
    if (this.config.canvas) {
      this.canvas = this.config.canvas
    } else if (this.config.id) {
      this.canvas = document.getElementById(this.config.id)
    } else {
      console.error('ThreeEngine: Missing canvas or id parameter')
    }
    if (this.canvas) {
      this.canvas.style.display = 'block'
    }
  }

  _initRenderer() {
    const opts = {
      canvas: this.canvas,
      powerPreference: 'high-performance',
      ...(this.config.rendererOptions ?? {})
    }
    this.renderer = new WebGLRenderer(opts)
    this.renderer.outputColorSpace = SRGBColorSpace
  }

  _bindEvents() {
    if (!(this.config.size instanceof Object)) {
      window.addEventListener('resize', this._onResize.bind(this))
      if (this.config.size === 'parent' && this.canvas && this.canvas.parentNode) {
        this._resizeObserver = new ResizeObserver(this._onResize.bind(this))
        this._resizeObserver.observe(this.canvas.parentNode)
      }
    }
    if (this.canvas) {
      this._intersectionObserver = new IntersectionObserver(this._onIntersect.bind(this), {
        root: null,
        rootMargin: '0px',
        threshold: 0
      })
      this._intersectionObserver.observe(this.canvas)
    }
    document.addEventListener('visibilitychange', this._onVisibility.bind(this))
  }

  _unbindEvents() {
    window.removeEventListener('resize', this._onResize.bind(this))
    this._resizeObserver?.disconnect()
    this._intersectionObserver?.disconnect()
    document.removeEventListener('visibilitychange', this._onVisibility.bind(this))
  }

  _onIntersect(entries) {
    this._visible = entries[0].isIntersecting
    this._visible ? this._startLoop() : this._stopLoop()
  }

  _onVisibility() {
    if (this._visible) {
      document.hidden ? this._stopLoop() : this._startLoop()
    }
  }

  _onResize() {
    if (this._resizeTimer) clearTimeout(this._resizeTimer)
    this._resizeTimer = setTimeout(this.resize.bind(this), 100)
  }

  resize() {
    let w, h
    if (this.config.size instanceof Object) {
      w = this.config.size.width
      h = this.config.size.height
    } else if (this.config.size === 'parent' && this.canvas && this.canvas.parentNode) {
      w = this.canvas.parentNode.offsetWidth
      h = this.canvas.parentNode.offsetHeight
    } else {
      w = window.innerWidth
      h = window.innerHeight
    }
    this.size.width = w
    this.size.height = h
    this.size.ratio = w / h
    this._updateCamera()
    this._updateRenderer()
    this.onAfterResize(this.size)
  }

  _updateCamera() {
    this.camera.aspect = this.size.width / this.size.height
    if (this.camera.isPerspectiveCamera && this.cameraFov) {
      if (this.cameraMinAspect && this.camera.aspect < this.cameraMinAspect) {
        this._adjustFov(this.cameraMinAspect)
      } else if (this.cameraMaxAspect && this.camera.aspect > this.cameraMaxAspect) {
        this._adjustFov(this.cameraMaxAspect)
      } else {
        this.camera.fov = this.cameraFov
      }
    }
    this.camera.updateProjectionMatrix()
    this._updateWorldSize()
  }

  _adjustFov(aspect) {
    const halfFovTan = Math.tan(MathUtils.degToRad(this.cameraFov / 2))
    const adjusted = halfFovTan / (this.camera.aspect / aspect)
    this.camera.fov = 2 * MathUtils.radToDeg(Math.atan(adjusted))
  }

  _updateWorldSize() {
    if (this.camera.isPerspectiveCamera) {
      const halfFov = (this.camera.fov * Math.PI) / 180
      this.size.wHeight = 2 * Math.tan(halfFov / 2) * this.camera.position.length()
      this.size.wWidth = this.size.wHeight * this.camera.aspect
    }
  }

  _updateRenderer() {
    this.renderer.setSize(this.size.width, this.size.height)
    this._postprocessing?.setSize(this.size.width, this.size.height)
    let pr = window.devicePixelRatio
    if (this.maxPixelRatio && pr > this.maxPixelRatio) pr = this.maxPixelRatio
    else if (this.minPixelRatio && pr < this.minPixelRatio) pr = this.minPixelRatio
    this.renderer.setPixelRatio(pr)
    this.size.pixelRatio = pr
  }

  get postprocessing() { return this._postprocessing }
  set postprocessing(v) {
    this._postprocessing = v
    this.render = v.render.bind(v)
  }

  _startLoop() {
    if (this._animating) return
    const animate = () => {
      this._rafId = requestAnimationFrame(animate)
      this._timer.update()
      this._clock.delta = this._timer.getDelta()
      this._clock.elapsed += this._clock.delta
      this.onBeforeRender(this._clock)
      this.render()
      this.onAfterRender(this._clock)
    }
    this._animating = true
    this._timer.reset()
    animate()
  }

  _stopLoop() {
    if (this._animating) {
      cancelAnimationFrame(this._rafId)
      this._animating = false
    }
  }

  _defaultRender() {
    this.renderer.render(this.scene, this.camera)
  }

  clear() {
    this.scene.traverse((obj) => {
      if (obj.isMesh && typeof obj.material === 'object' && obj.material !== null) {
        Object.keys(obj.material).forEach((key) => {
          const val = obj.material[key]
          if (val !== null && typeof val === 'object' && typeof val.dispose === 'function') {
            val.dispose()
          }
        })
        obj.material.dispose()
        obj.geometry.dispose()
      }
    })
    this.scene.clear()
  }

  dispose() {
    this._unbindEvents()
    this._stopLoop()
    this._timer.dispose()
    this.clear()
    this._postprocessing?.dispose()
    this.renderer.dispose()
    this.renderer.forceContextLoss()
    this.isDisposed = true
  }
}

// ─── Pointer System ────────────────────────────────────────────
const pointerMap = new Map()
const pointerPos = new Vector2()
let pointerInited = false

function createPointer(options) {
  const state = {
    position: new Vector2(),
    nPosition: new Vector2(),
    hover: false,
    touching: false,
    onEnter() {},
    onMove() {},
    onClick() {},
    onLeave() {},
    ...options
  }

  function init() {
    if (!pointerMap.has(state.domElement)) {
      pointerMap.set(state.domElement, state)
      if (!pointerInited) {
        document.body.addEventListener('pointermove', onPointerMove)
        document.body.addEventListener('pointerleave', onPointerLeave)
        document.body.addEventListener('click', onPointerClick)
        document.body.addEventListener('touchstart', onTouchStart, { passive: false })
        document.body.addEventListener('touchmove', onTouchMove, { passive: false })
        document.body.addEventListener('touchend', onTouchEnd, { passive: false })
        document.body.addEventListener('touchcancel', onTouchEnd, { passive: false })
        pointerInited = true
      }
    }
  }

  init()

  state.dispose = () => {
    pointerMap.delete(state.domElement)
    if (pointerMap.size === 0) {
      document.body.removeEventListener('pointermove', onPointerMove)
      document.body.removeEventListener('pointerleave', onPointerLeave)
      document.body.removeEventListener('click', onPointerClick)
      document.body.removeEventListener('touchstart', onTouchStart)
      document.body.removeEventListener('touchmove', onTouchMove)
      document.body.removeEventListener('touchend', onTouchEnd)
      document.body.removeEventListener('touchcancel', onTouchEnd)
      pointerInited = false
    }
  }

  return state
}

function onPointerMove(e) {
  pointerPos.x = e.clientX
  pointerPos.y = e.clientY
  processInteraction()
}

function processInteraction() {
  for (const [elem, state] of pointerMap) {
    const rect = elem.getBoundingClientRect()
    if (isInsideRect(rect)) {
      updatePointer(state, rect)
      if (!state.hover) {
        state.hover = true
        state.onEnter(state)
      }
      state.onMove(state)
    } else if (state.hover && !state.touching) {
      state.hover = false
      state.onLeave(state)
    }
  }
}

function onPointerClick(e) {
  pointerPos.x = e.clientX
  pointerPos.y = e.clientY
  for (const [elem, state] of pointerMap) {
    const rect = elem.getBoundingClientRect()
    updatePointer(state, rect)
    if (isInsideRect(rect)) state.onClick(state)
  }
}

function onPointerLeave() {
  for (const state of pointerMap.values()) {
    if (state.hover) {
      state.hover = false
      state.onLeave(state)
    }
  }
}

function onTouchStart(e) {
  if (e.touches.length > 0) {
    e.preventDefault()
    pointerPos.x = e.touches[0].clientX
    pointerPos.y = e.touches[0].clientY
    for (const [elem, state] of pointerMap) {
      const rect = elem.getBoundingClientRect()
      if (isInsideRect(rect)) {
        state.touching = true
        updatePointer(state, rect)
        if (!state.hover) {
          state.hover = true
          state.onEnter(state)
        }
        state.onMove(state)
      }
    }
  }
}

function onTouchMove(e) {
  if (e.touches.length > 0) {
    e.preventDefault()
    pointerPos.x = e.touches[0].clientX
    pointerPos.y = e.touches[0].clientY
    for (const [elem, state] of pointerMap) {
      const rect = elem.getBoundingClientRect()
      updatePointer(state, rect)
      if (isInsideRect(rect)) {
        if (!state.hover) {
          state.hover = true
          state.touching = true
          state.onEnter(state)
        }
        state.onMove(state)
      } else if (state.hover && state.touching) {
        state.onMove(state)
      }
    }
  }
}

function onTouchEnd() {
  for (const state of pointerMap.values()) {
    if (state.touching) {
      state.touching = false
      if (state.hover) {
        state.hover = false
        state.onLeave(state)
      }
    }
  }
}

function updatePointer(state, rect) {
  state.position.x = pointerPos.x - rect.left
  state.position.y = pointerPos.y - rect.top
  state.nPosition.x = (state.position.x / rect.width) * 2 - 1
  state.nPosition.y = (-state.position.y / rect.height) * 2 + 1
}

function isInsideRect(rect) {
  const { x, y, left, top, width, height } = rect
  return pointerPos.x >= left && pointerPos.x <= left + width &&
         pointerPos.y >= top && pointerPos.y <= top + height
}

// ─── Physics ────────────────────────────────────────────────────
const _v3A = new Vector3()
const _v3B = new Vector3()
const _v3C = new Vector3()
const _v3D = new Vector3()
const _v3E = new Vector3()
const _v3F = new Vector3()
const _v3G = new Vector3()
const _v3H = new Vector3()
const _v3I = new Vector3()
const _v3J = new Vector3()

class Physics {
  constructor(config) {
    this.config = config
    this.positionData = new Float32Array(3 * config.count).fill(0)
    this.velocityData = new Float32Array(3 * config.count).fill(0)
    this.sizeData = new Float32Array(config.count).fill(1)
    this.center = new Vector3()
    this._initPositions()
    this.setSizes()
  }

  _initPositions() {
    const { config, positionData: pd, velocityData: vd } = this
    this.center.toArray(pd, 0)
    for (let i = 1; i < config.count; i++) {
      const base = 3 * i
      pd[base] = randFloatSpread(2 * config.maxX)
      // Spread balls from top to bottom range
      pd[base + 1] = randFloat(-config.maxY, config.maxY + 4)
      pd[base + 2] = randFloatSpread(2 * config.maxZ)
      // Small random initial velocity
      vd[base] = randFloatSpread(0.04)
      vd[base + 1] = randFloat(-0.06, 0.02)
      vd[base + 2] = randFloatSpread(0.04)
    }
  }

  setSizes() {
    const { config, sizeData: sd } = this
    sd[0] = config.size0
    for (let i = 1; i < config.count; i++) {
      sd[i] = randFloat(config.minSize, config.maxSize)
    }
  }

  update(dt) {
    const { config, center, positionData: pd, sizeData: sd, velocityData: vd } = this
    let startIdx = 0

    // Ball 0 follows cursor
    if (config.controlSphere0) {
      startIdx = 1
      _v3A.fromArray(pd, 0)
      _v3A.lerp(center, 0.1).toArray(pd, 0)
      _v3D.set(0, 0, 0).toArray(vd, 0)
    }

    // Apply gravity + friction
    for (let i = startIdx; i < config.count; i++) {
      const base = 3 * i
      _v3B.fromArray(pd, base)
      _v3E.fromArray(vd, base)
      _v3E.y -= dt.delta * config.gravity * sd[i]
      _v3E.multiplyScalar(config.friction)
      _v3E.clampLength(0, config.maxVelocity)
      _v3B.add(_v3E)
      _v3B.toArray(pd, base)
      _v3E.toArray(vd, base)
    }

    // Collision resolution
    for (let i = startIdx; i < config.count; i++) {
      const base = 3 * i
      _v3B.fromArray(pd, base)
      _v3E.fromArray(vd, base)
      const radius = sd[i]

      // Ball-ball collisions
      for (let j = i + 1; j < config.count; j++) {
        const otherBase = 3 * j
        _v3C.fromArray(pd, otherBase)
        _v3F.fromArray(vd, otherBase)
        const otherRadius = sd[j]
        _v3G.copy(_v3C).sub(_v3B)
        const dist = _v3G.length()
        const sumRadius = radius + otherRadius
        if (dist < sumRadius) {
          const overlap = sumRadius - dist
          _v3J.copy(_v3G).normalize().multiplyScalar(0.5 * overlap)
          _v3H.copy(_v3J).multiplyScalar(Math.max(_v3E.length(), 1))
          _v3I.copy(_v3J).multiplyScalar(Math.max(_v3F.length(), 1))
          _v3B.sub(_v3J)
          _v3E.sub(_v3H)
          _v3B.toArray(pd, base)
          _v3E.toArray(vd, base)
          _v3C.add(_v3J)
          _v3F.add(_v3I)
          _v3C.toArray(pd, otherBase)
          _v3F.toArray(vd, otherBase)
        }
      }

      // Ball 0 collision with other balls
      if (config.controlSphere0) {
        _v3G.copy(_v3A).sub(_v3B)
        const dist = _v3G.length()
        const sumRadius0 = radius + sd[0]
        if (dist < sumRadius0) {
          const diff = sumRadius0 - dist
          _v3J.copy(_v3G.normalize()).multiplyScalar(diff)
          _v3H.copy(_v3J).multiplyScalar(Math.max(_v3E.length(), 2))
          _v3B.sub(_v3J)
          _v3E.sub(_v3H)
        }
      }

      // Wall boundaries
      if (Math.abs(_v3B.x) + radius > config.maxX) {
        _v3B.x = Math.sign(_v3B.x) * (config.maxX - radius)
        _v3E.x = -_v3E.x * config.wallBounce
      }
      if (config.gravity === 0) {
        if (Math.abs(_v3B.y) + radius > config.maxY) {
          _v3B.y = Math.sign(_v3B.y) * (config.maxY - radius)
          _v3E.y = -_v3E.y * config.wallBounce
        }
      } else if (_v3B.y - radius < -config.maxY) {
        // Respawn at top
        _v3B.y = config.maxY + radius + randFloat(1, 5)
        _v3B.x = randFloatSpread(2 * config.maxX)
        _v3B.z = randFloatSpread(2 * config.maxZ)
        _v3E.y = -randFloat(0.005, 0.02)
        _v3E.x = randFloatSpread(0.02)
        _v3E.z = randFloatSpread(0.02)
      }
      const maxBoundary = Math.max(config.maxZ, config.maxSize)
      if (Math.abs(_v3B.z) + radius > maxBoundary) {
        _v3B.z = Math.sign(_v3B.z) * (config.maxZ - radius)
        _v3E.z = -_v3E.z * config.wallBounce
      }

      _v3B.toArray(pd, base)
      _v3E.toArray(vd, base)
    }
  }
}

// ─── Spheres Instanced Mesh ─────────────────────────────────────
const DEFAULT_CONFIG = {
  count: 200,
  colors: [0x0a84ff, 0x6366f1, 0x8b5cf6],
  ambientColor: 0xffffff,
  ambientIntensity: 1.2,
  lightIntensity: 80,
  minSize: 0.5,
  maxSize: 1,
  size0: 1,
  gravity: 0.5,
  friction: 0.9975,
  wallBounce: 0.95,
  maxVelocity: 0.15,
  maxX: 5,
  maxY: 5,
  maxZ: 2,
  controlSphere0: false,
  followCursor: true
}

const _dummy = new Object3D()

class Spheres extends InstancedMesh {
  constructor(renderer, config = {}) {
    const cfg = { ...DEFAULT_CONFIG, ...config }

    // Generate environment map for realistic reflections
    const roomEnv = new RoomEnvironment()
    const pmremGen = new PMREMGenerator(renderer)
    const envMap = pmremGen.fromScene(roomEnv, 0.04).texture
    roomEnv.dispose()
    pmremGen.dispose()

    const geo = new SphereGeometry(0.9, 48, 48)
    const mat = new MeshPhysicalMaterial({
      envMap,
      metalness: 0,
      roughness: 0.3,
      clearcoat: 0.8,
      clearcoatRoughness: 0.15,
      sheen: 0.5,
      sheenRoughness: 0.4,
      sheenColor: new Color(0xffffff),
      color: cfg.colors[0]
    })
    mat.envMapRotation.x = -Math.PI / 2

    super(geo, mat, cfg.count)
    this.config = cfg
    this.physics = new Physics(cfg)

    // Hemisphere light for natural ambient + ground bounce
    const hemiLight = new HemisphereLight(0x6366f1, 0x0a0a20, 0.8)
    this.add(hemiLight)
    this.ambientLight = new AmbientLight(cfg.ambientColor, cfg.ambientIntensity)
    this.add(this.ambientLight)
    this.light = new PointLight(cfg.colors[0], cfg.lightIntensity, 0, 0)
    this.add(this.light)

    this.setColors(cfg.colors)
  }

  setColors(colors) {
    if (Array.isArray(colors) && colors.length >= 1) {
      const colorObjects = colors.map(c => new Color(c))
      const getColorAt = (ratio) => {
        const scaled = Math.max(0, Math.min(1, ratio)) * (colors.length - 1)
        const idx = Math.floor(scaled)
        const start = colorObjects[idx]
        if (idx >= colors.length - 1) return start.clone()
        const alpha = scaled - idx
        const end = colorObjects[idx + 1]
        return new Color(
          start.r + alpha * (end.r - start.r),
          start.g + alpha * (end.g - start.g),
          start.b + alpha * (end.b - start.b)
        )
      }
      for (let i = 0; i < this.count; i++) {
        this.setColorAt(i, getColorAt(i / this.count))
        if (i === 0) this.light.color.copy(getColorAt(i / this.count))
      }
      this.instanceColor.needsUpdate = true
    }
  }

  update(dt) {
    this.physics.update(dt)
    const { maxY } = this.config
    const fadeStart = -maxY * 0.6  // bottom 40% of visible area
    const fadeEnd = -maxY

    for (let i = 0; i < this.count; i++) {
      const y = this.physics.positionData[3 * i + 1]
      let scale = this.physics.sizeData[i]

      // Fade out near bottom
      if (y < fadeStart) {
        const fade = 1 - Math.min(1, (fadeStart - y) / (fadeStart - fadeEnd))
        scale *= fade
      }

      _dummy.position.fromArray(this.physics.positionData, 3 * i)
      if (i === 0 && this.config.followCursor === false) {
        _dummy.scale.setScalar(0)
      } else {
        _dummy.scale.setScalar(scale)
      }
      _dummy.updateMatrix()
      this.setMatrixAt(i, _dummy.matrix)
      if (i === 0) this.light.position.copy(_dummy.position)
    }
    this.instanceMatrix.needsUpdate = true
  }
}

// ─── Create Ballpit ─────────────────────────────────────────────
export function createBallpit(canvas, config = {}) {
  const engine = new ThreeEngine({
    canvas,
    size: 'parent',
    rendererOptions: { antialias: true, alpha: true }
  })

  engine.renderer.toneMapping = ACESFilmicToneMapping
  engine.renderer.toneMappingExposure = 0.7
  engine.camera.position.set(0, 1, 16)
  engine.camera.lookAt(0, 0, 0)
  engine.cameraMaxAspect = 1.5
  engine.resize()

  let spheres
  let paused = false

  // Styling for the canvas
  if (canvas) {
    canvas.style.touchAction = 'none'
    canvas.style.userSelect = 'none'
    canvas.style.webkitUserSelect = 'none'
  }

  function init(cfg) {
    if (spheres) {
      engine.clear()
      engine.scene.remove(spheres)
    }
    spheres = new Spheres(engine.renderer, cfg)
    engine.scene.add(spheres)
  }

  init(config)

  const raycaster = new Raycaster()
  const plane = new Plane(new Vector3(0, 0, 1), 0)
  const hitPoint = new Vector3()

  const pointer = createPointer({
    domElement: canvas,
    onMove() {
      raycaster.setFromCamera(pointer.nPosition, engine.camera)
      engine.camera.getWorldDirection(plane.normal)
      raycaster.ray.intersectPlane(plane, hitPoint)
      spheres.physics.center.copy(hitPoint)
      spheres.config.controlSphere0 = true
    },
    onLeave() {
      spheres.config.controlSphere0 = false
    }
  })

  engine.onBeforeRender = (dt) => {
    if (!paused) spheres.update(dt)
  }

  engine.onAfterResize = (size) => {
    spheres.config.maxX = Math.min(size.wWidth / 2, 8)
    spheres.config.maxY = Math.min(size.wHeight / 2, 6)
  }

  return {
    engine,
    get spheres() { return spheres },
    setCount(count) {
      init({ ...spheres.config, count })
    },
    togglePause() {
      paused = !paused
    },
    dispose() {
      pointer.dispose()
      engine.dispose()
    }
  }
}
