import * as THREE from "three";

export type ImmersiveMode = "immersive-vr" | "immersive-ar";

const STICK_DEAD_ZONE = 0.18;
const ROTATION_SPEED = Math.PI / 2;
// Touch controllers place A/X and B/Y after the four standard inputs.
const MOTION_BUTTON = 4;
const EXIT_BUTTON = 5;

export class XrPresentation {
  public readonly camera = new THREE.PerspectiveCamera(20, 1, 0.05, 30);

  private session?: XRSession;
  private starting = false;
  private ending = false;
  private readonly squeezed = new Set<XRInputSource>();
  private dragSource?: XRInputSource;
  private readonly dragStart = new THREE.Vector3();
  private readonly groupStart = new THREE.Vector3();
  private exitPressed = false;
  private leftMotionPressed = false;
  private rightMotionPressed = false;
  private onPlayMotion?: () => void;

  constructor(
    private readonly renderer: THREE.WebGLRenderer,
    private readonly scene: THREE.Scene,
    private readonly playerGroup: THREE.Group,
    private readonly modelPivot: THREE.Group
  ) {
    renderer.xr.enabled = true;
    renderer.xr.setReferenceSpaceType("local");
    for (let index = 0; index < 2; index++) {
      const grip = renderer.xr.getControllerGrip(index);
      grip.add(this.createController());
      scene.add(grip);
    }
  }

  public get active() {
    return this.session !== undefined;
  }

  public async start(
    mode: ImmersiveMode,
    focusHeight: number,
    onEnd: () => void,
    onPlayMotion: () => void
  ) {
    const system = navigator.xr;
    if (!system || this.starting || this.session) throw new Error("XR unavailable");

    this.starting = true;
    try {
      const session = await system.requestSession(mode);
      this.session = session;
      this.onPlayMotion = onPlayMotion;
      const desktopPosition = this.playerGroup.position.clone();
      const desktopRotation = this.modelPivot.quaternion.clone();
      const desktopBackground = this.scene.background;
      this.playerGroup.position.set(0, -focusHeight, -1.65);
      this.scene.background = mode === "immersive-vr" ? new THREE.Color(0x152635) : null;

      const squeezeStart = (event: XRInputSourceEvent) => this.squeezed.add(event.inputSource);
      const squeezeEnd = (event: XRInputSourceEvent) => this.squeezed.delete(event.inputSource);
      session.addEventListener("squeezestart", squeezeStart);
      session.addEventListener("squeezeend", squeezeEnd);
      const restore = () => {
        session.removeEventListener("squeezestart", squeezeStart);
        session.removeEventListener("squeezeend", squeezeEnd);
        session.removeEventListener("end", restore);
        if (this.session !== session) return;
        this.session = undefined;
        this.ending = false;
        this.exitPressed = false;
        this.leftMotionPressed = false;
        this.rightMotionPressed = false;
        this.onPlayMotion = undefined;
        this.dragSource = undefined;
        this.squeezed.clear();
        this.playerGroup.position.copy(desktopPosition);
        this.modelPivot.quaternion.copy(desktopRotation);
        this.scene.background = desktopBackground;
        onEnd();
      };

      // Register restoration after Three.js so it runs after framebuffer cleanup.
      const attach = this.renderer.xr.setSession(session);
      session.addEventListener("end", restore);
      try {
        await attach;
      } catch (error) {
        await session.end().catch(restore);
        throw error;
      }
    } finally {
      this.starting = false;
    }
  }

  public update(frame: XRFrame, delta: number) {
    const session = this.session;
    const space = this.renderer.xr.getReferenceSpace();
    if (!session || !space || this.ending) return;

    const sources = Array.from(session.inputSources);
    const faceButtons = (hand: "left" | "right") => sources.find(
      ({ handedness, gamepad }) => handedness === hand && gamepad?.mapping === "xr-standard"
    )?.gamepad?.buttons;
    const leftButtons = faceButtons("left");
    const rightButtons = faceButtons("right");
    const exitPressed = Boolean(leftButtons?.[EXIT_BUTTON]?.pressed || rightButtons?.[EXIT_BUTTON]?.pressed);
    if (exitPressed && !this.exitPressed) {
      this.exitPressed = true;
      this.ending = true;
      void session.end().catch(() => { this.ending = false; });
      return;
    }
    this.exitPressed = exitPressed;
    const leftMotionPressed = Boolean(leftButtons?.[MOTION_BUTTON]?.pressed);
    const rightMotionPressed = Boolean(rightButtons?.[MOTION_BUTTON]?.pressed);
    const playMotion = (leftMotionPressed && !this.leftMotionPressed) ||
      (rightMotionPressed && !this.rightMotionPressed);
    this.leftMotionPressed = leftMotionPressed;
    this.rightMotionPressed = rightMotionPressed;
    if (playMotion) this.onPlayMotion?.();
    this.rotateModel(sources, delta);

    const held = sources.filter((source) => {
      if (!source.gripSpace || (source.handedness !== "left" && source.handedness !== "right")) {
        return false;
      }
      return this.squeezed.has(source) ||
        (source.gamepad?.mapping === "xr-standard" && source.gamepad.buttons[1]?.pressed);
    });

    const source = this.dragSource && held.includes(this.dragSource) ? this.dragSource : held[0];
    const pose = source?.gripSpace ? frame.getPose(source.gripSpace, space) : null;
    if (!source || !pose) {
      this.dragSource = undefined;
      return;
    }

    const { x, y, z } = pose.transform.position;
    if (source !== this.dragSource) {
      this.dragSource = source;
      this.dragStart.set(x, y, z);
      this.groupStart.copy(this.playerGroup.position);
    }
    this.playerGroup.position.set(
      this.groupStart.x + (x - this.dragStart.x),
      this.groupStart.y + (y - this.dragStart.y),
      this.groupStart.z + (z - this.dragStart.z)
    );
  }

  private rotateModel(sources: XRInputSource[], delta: number) {
    let x = 0;
    let y = 0;
    for (const { handedness, gamepad } of sources) {
      if ((handedness !== "left" && handedness !== "right") ||
          gamepad?.mapping !== "xr-standard") continue;
      const stickX = gamepad.axes[2] ?? 0;
      const stickY = gamepad.axes[3] ?? 0;
      // Prefer the stronger stick when both hands are in use.
      if (Math.hypot(stickX, stickY) > Math.hypot(x, y)) {
        x = stickX;
        y = stickY;
      }
    }

    const speed = Math.min(delta, 0.05) * ROTATION_SPEED;
    const axis = (value: number) => Math.sign(value) *
      Math.max(0, Math.abs(value) - STICK_DEAD_ZONE) / (1 - STICK_DEAD_ZONE);
    this.modelPivot.rotation.y += axis(x) * speed;
    this.modelPivot.rotation.x += axis(y) * speed;
  }

  private createController() {
    const controller = new THREE.Group();
    const handle = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.017, 0.062, 4, 10),
      new THREE.MeshStandardMaterial({ color: 0x253447, roughness: 0.7 })
    );
    handle.rotation.x = Math.PI / 2;
    const face = new THREE.Mesh(
      new THREE.SphereGeometry(0.027, 12, 8),
      new THREE.MeshStandardMaterial({ color: 0x9fddff, roughness: 0.5 })
    );
    face.position.z = -0.043;
    face.scale.set(1, 0.65, 1);
    controller.add(handle, face);
    return controller;
  }
}
