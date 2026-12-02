import { ImmersiveMode, XrPresentation } from "./xrPresentation";
import * as THREE from "three";
import getConfig from "next/config";
import { Model } from "./model";
import { loadVRMAnimation } from "@/lib/VRMAnimation/loadVRMAnimation";
import { buildUrl } from "@/utils/buildUrl";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import type { LocalActionId } from "@/features/localActions/dictionary";
import { IDLE_MOTION_PATH, localActionMotionPath } from "@/features/localActions/presentation";

const PREVIEW_FRAME_INTERVAL = 1000 / 30;
const PREVIEW_PIXEL_BUDGET = 640 * 480;

/**
 * three.jsを使った3Dビューワー
 *
 * setup()でcanvasを渡してから使う
 */
export class Viewer {
  public isReady: boolean;
  public model?: Model;

  private _renderer?: THREE.WebGLRenderer;
  private _clock: THREE.Clock;
  private _useLightweightPreview = false;
  private _nextPreviewFrame = 0;
  private _scene: THREE.Scene;
  private readonly _playerGroup = new THREE.Group();
  private readonly _modelPivot = new THREE.Group();
  private readonly _modelContent = new THREE.Group();
  private _xr?: XrPresentation;
  private _camera?: THREE.PerspectiveCamera;
  private _cameraControls?: OrbitControls;
  private _modelReady?: Promise<void>;
  private _motionRequest = 0;
  private readonly _animations = new Map<string, ReturnType<typeof loadVRMAnimation>>();

  constructor() {
    this.isReady = false;

    // scene
    const scene = new THREE.Scene();
    this._scene = scene;
    scene.add(this._playerGroup);
    this._playerGroup.add(this._modelPivot);
    this._modelPivot.add(this._modelContent);
    this._modelPivot.rotation.order = "YXZ";

    // light
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6);
    directionalLight.position.set(1.0, 1.0, 1.0).normalize();
    scene.add(directionalLight);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    // animate
    this._clock = new THREE.Clock();
    this._clock.start();
  }

  public loadVrm(url: string) {
    if (this.model?.vrm) {
      this.unloadVRM();
    }

    // gltf and vrm
    const model = new Model(this._camera || new THREE.Object3D());
    this.model = model;
    this._modelReady = model.loadVRM(url).then(async () => {
      if (!model.vrm) return;
      if (this.model !== model) {
        model.unLoadVrm();
        return;
      }

      // Disable frustum culling
      model.vrm.scene.traverse((obj) => {
        obj.frustumCulled = false;
      });

      this._modelContent.add(model.vrm.scene);
      const hips = model.vrm.humanoid.getNormalizedBoneNode("hips");
      const head = model.vrm.humanoid.getNormalizedBoneNode("head");
      const center = new THREE.Vector3(0, 0.95, 0);
      if (hips) {
        this._modelContent.worldToLocal(hips.getWorldPosition(center));
        if (head) {
          const headPosition = this._modelContent.worldToLocal(
            head.getWorldPosition(new THREE.Vector3())
          );
          center.y += (headPosition.y - center.y) * 0.15;
        }
      }
      this._modelPivot.position.copy(center);
      this._modelContent.position.copy(center).negate();

      const vrma = await this.loadMotion(IDLE_MOTION_PATH);
      if (this.model !== model || !model.vrm) return;
      if (vrma) model.setIdleAnimation(vrma);

      // HACK: アニメーションの原点がずれているので再生後にカメラ位置を調整する
      requestAnimationFrame(() => {
        if (this.model === model) this.resetCamera();
      });
    });
    void this._modelReady.catch((error) => console.error("Could not load the avatar or its idle motion", error));
  }

  public playLocalAction(action: LocalActionId): Promise<void> {
    return this.playMotionOnce(localActionMotionPath(action));
  }

  private async playMotionOnce(path: string, canPlay?: () => boolean): Promise<void> {
    const model = this.model;
    if (!model) return;

    const request = ++this._motionRequest;
    await this._modelReady;
    if (this.model !== model || request !== this._motionRequest || !model.vrm) return;
    const animation = await this.loadMotion(path);
    if (animation && this.model === model && request === this._motionRequest && model.vrm && canPlay?.() !== false) {
      model.playAnimationOnce(animation);
    }
  }

  private loadMotion(path: string): ReturnType<typeof loadVRMAnimation> {
    const existing = this._animations.get(path);
    if (existing) return existing;
    const load = loadVRMAnimation(buildUrl(path)).catch((error) => {
      this._animations.delete(path);
      throw error;
    });
    this._animations.set(path, load);
    return load;
  }

  public unloadVRM(): void {
    if (this.model?.vrm) {
      this._modelContent.remove(this.model.vrm.scene);
      this.model?.unLoadVrm();
    }
  }

  /**
   * Reactで管理しているCanvasを後から設定する
   */
  public setup(canvas: HTMLCanvasElement) {
    if (this._renderer?.domElement === canvas) return;
    const parentElement = canvas.parentElement;
    const width = parentElement?.clientWidth || canvas.width;
    const height = parentElement?.clientHeight || canvas.height;
    // renderer
    this._renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
    });
    this._renderer.outputEncoding = THREE.sRGBEncoding;
    this._useLightweightPreview =
      /Android|PicoBrowser|OculusBrowser|r800zzbrowser/i.test(navigator.userAgent);
    this.resizePreview(width, height);

    // camera
    this._camera = new THREE.PerspectiveCamera(20.0, width / height, 0.1, 20.0);
    this._camera.position.set(0, 1.3, 1.5);
    // camera controls
    this._cameraControls = new OrbitControls(
      this._camera,
      this._renderer.domElement
    );
    this._cameraControls.target.set(0, 1.3, 0);
    this._cameraControls.screenSpacePanning = true;
    this._cameraControls.update();

    window.addEventListener("resize", () => {
      this.resize();
    });
    this._xr = new XrPresentation(
      this._renderer, this._scene, this._playerGroup, this._modelPivot
    );
    this.isReady = true;
    this._renderer.setAnimationLoop(this.update);
  }

  /**
   * canvasの親要素を参照してサイズを変更する
   */
  public resize() {
    if (!this._renderer || this._xr?.active) return;

    const parentElement = this._renderer.domElement.parentElement;
    if (!parentElement?.clientWidth || !parentElement.clientHeight) return;

    this.resizePreview(parentElement.clientWidth, parentElement.clientHeight);

    if (!this._camera) return;
    this._camera.aspect =
      parentElement.clientWidth / parentElement.clientHeight;
    this._camera.updateProjectionMatrix();
  }

  /**
   * VRMのheadノードを参照してカメラ位置を調整する
   */
  public resetCamera() {
    if (this._xr?.active) return;
    const headNode = this.model?.vrm?.humanoid.getNormalizedBoneNode("head");

    if (headNode) {
      const headWPos = headNode.getWorldPosition(new THREE.Vector3());
      this._camera?.position.set(
        this._camera.position.x,
        headWPos.y,
        this._camera.position.z
      );
      this._cameraControls?.target.set(headWPos.x, headWPos.y, headWPos.z);
      this._cameraControls?.update();
    }
  }

  public async startXR(mode: ImmersiveMode, onEnd: () => void) {
    if (!this._xr || !this.model?.vrm) throw new Error("Viewer unavailable");
    const head = this.model.vrm.humanoid.getNormalizedBoneNode("head");
    const height = head?.getWorldPosition(new THREE.Vector3()).y ?? 1.45;
    const { vrmaPaths }: { vrmaPaths: string[] } = getConfig().publicRuntimeConfig;
    let ended = false;
    await this._xr.start(mode, height - 0.1, () => {
      ended = true;
      this.resize();
      onEnd();
    }, () => {
      const path = vrmaPaths[Math.floor(Math.random() * vrmaPaths.length)];
      if (path) {
        void this.playMotionOnce(path, () => !ended).catch((error) =>
          console.warn("Random motion is unavailable", error)
        );
      }
    });
  }

  private resizePreview(width: number, height: number) {
    if (!this._renderer) return;

    const pixelRatio = this._useLightweightPreview
      ? Math.min(
          window.devicePixelRatio,
          1,
          Math.sqrt(PREVIEW_PIXEL_BUDGET / Math.max(1, width * height))
        )
      : window.devicePixelRatio;
    if (pixelRatio !== this._renderer.getPixelRatio()) {
      this._renderer.setPixelRatio(pixelRatio);
    }
    this._renderer.setSize(width, height);
  }

  private update = (time: number, frame?: XRFrame) => {
    if (!this._renderer || !this._camera) return;

    if (this._xr?.active) {
      if (!frame) return;

      this._nextPreviewFrame = 0;
      const delta = this._clock.getDelta();
      this.model?.update(delta);
      this._xr.update(frame, delta);
      this._renderer.render(this._scene, this._xr.camera);
      return;
    }

    if (this._useLightweightPreview) {
      if (time < this._nextPreviewFrame) return;
      this._nextPreviewFrame =
        time + PREVIEW_FRAME_INTERVAL -
        (time - this._nextPreviewFrame) % PREVIEW_FRAME_INTERVAL;
    }

    this.model?.update(this._clock.getDelta());
    this._renderer.render(this._scene, this._camera);
  };
}
