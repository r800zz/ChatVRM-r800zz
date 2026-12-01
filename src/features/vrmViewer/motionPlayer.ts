import * as THREE from "three";

export class MotionPlayer {
  private idle?: THREE.AnimationAction;
  private oneShot?: THREE.AnimationAction;
  private oneShotFinished = false;

  constructor(private readonly mixer: THREE.AnimationMixer) {
    mixer.addEventListener("finished", this.onFinished);
  }

  public setIdle(clip: THREE.AnimationClip) {
    this.idle?.stop();
    this.idle = this.mixer.clipAction(clip);
    this.resumeIdle();
  }

  public playOnce(clip: THREE.AnimationClip) {
    this.idle?.stop();
    this.oneShot?.stop();
    this.oneShotFinished = false;
    this.oneShot = this.mixer.clipAction(clip).reset().setLoop(THREE.LoopOnce, 1).play();
  }

  public update(delta: number) {
    this.mixer.update(delta);
    if (this.oneShotFinished) {
      this.oneShot?.stop();
      this.oneShot = undefined;
      this.oneShotFinished = false;
      this.resumeIdle();
    }
  }

  public dispose() {
    this.mixer.removeEventListener("finished", this.onFinished);
    this.mixer.stopAllAction();
  }

  private resumeIdle() {
    this.idle?.reset().setLoop(THREE.LoopRepeat, Infinity).play();
  }

  private onFinished = (event: THREE.Event) => {
    // Switch actions after mixer.update finishes iterating active actions.
    if (event.action === this.oneShot) this.oneShotFinished = true;
  };
}

