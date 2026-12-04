import { AnimatedMesh } from './AnimatedMesh.js';
import { Raycaster, Vector3, Vector2, Color, SRGBColorSpace } from 'three';
import { mergeDeep } from 'immutable';
import { sceneStore } from '../state.js';
import { gsap } from 'gsap';
import * as theatre from '@theatre/core';
import { assetLoader } from '../assets.js';
class InteractivePaper extends AnimatedMesh {
  _raycaster = new Raycaster();
  previousHit = undefined;
  raycastingEnabled = false;
  targetPointer = new Vector3();
  aiAreaPointer = new Vector3();
  previousPointer = new Vector2();
  constructor(
    e = {
      ref: null,
      scene: null,
      animations: [],
      materialOpts: null,
      objectKey: 'video_paper_top',
    },
  ) {
    super(e);
    this.videoProgress = 0;
  }
  build() {
    this.options.ref = this.options.scene.assets.models[this.options.objectKey];
    this.geometry = this.options.ref?.geometry || this.geometry;
    this.options.animations = this.options.scene.assets.models.gltf.animations;
    super.build();
    this.aiAreaPointer.copy(this.position).add(new Vector3(0.1, 0, 0.1));
    this.targetPointer.copy(this.aiAreaPointer);
    this.material.uniforms = mergeDeep(this.material.uniforms, {
      tVideoTexture: {
        value: this.assets.textures.blueprint,
      },
      tDetailsTexture: {
        value: this.options.scene.assets.textures.blueprint || null,
      },
      tGridTexture: {
        value: this.options.scene.assets.textures.grid || null,
      },
      uGridProgress: {
        value: 0,
        gui: {
          min: 0,
          max: 1,
          step: 0.01,
        },
      },
      uVideoAiColor: {
        value: new Color(11184810),
      },
      uMouseHitPos: {
        value: new Vector3().copy(this.aiAreaPointer),
      },
      uRadius: {
        value: 0.1,
        gui: {
          min: 0,
          max: 2,
          step: 0.001,
        },
      },
      uRadiusSmoothness: {
        value: 0.01,
        gui: {
          min: 0,
          max: 0.4,
          step: 0.001,
        },
      },
      uRadiusExpand: {
        value: 0,
      },
      uRadiusReveal: {
        value: 0,
        gui: {
          min: 0,
          max: 1,
          step: 0.01,
        },
      },
      uWipeProgress: {
        value: 0,
        gui: {
          min: 0,
          max: 1,
          step: 0.001,
        },
      },
    });
    this.material.defines = mergeDeep(this.material.defines, {
      USE_VIDEO_TEXTURE: true,
    });
    this.material.needsUpdate = true;
  }
  update() {
    if (
      (super.update(),
      !(sceneStore.window.isMobile || sceneStore.window.isTablet))
    ) {
      if (this.raycastingEnabled) {
        if (!sceneStore.pointer.glNormalized.equals(this.previousPointer)) {
          this._raycaster.setFromCamera(
            sceneStore.pointer.glNormalized,
            this.options.scene.activeCamera,
          );
          const e = this._raycaster.intersectObject(this, false);
          e.length > 0
            ? (this.previousHit
                ? this.targetPointer.copy(e[0].point)
                : gsap.to(this.material.uniforms.uRadiusExpand, {
                    value: 0,
                    duration: 0.5,
                    ease: 'power2.out',
                    overwrite: true,
                  }),
              (this.previousHit = e[0].point))
            : this.previousHit &&
              (gsap.to(this.material.uniforms.uRadiusExpand, {
                value: 1,
                duration: 0.75,
                ease: 'power2.out',
                overwrite: true,
              }),
              (this.previousHit = undefined));
          this.previousPointer.copy(sceneStore.pointer.glNormalized);
        }
      } else {
        if (!this.targetPointer.equals(this.aiAreaPointer)) {
          this.targetPointer.copy(this.aiAreaPointer);
          this.previousHit = undefined;
        }
      }
      this.material.uniforms.uMouseHitPos.value.lerp(this.targetPointer, 0.15);
    }
  }
  addGui() {
    const e = {
      raycastingEnabled: theatre.types.boolean(this.raycastingEnabled, {
        label: 'Enable raycasting interaction',
      }),
    };
    super.addGui({
      exclude: ['uMouseHitPos', 'uRadiusExpand'],
      additionalConfig: e,
    });
    const t =
      sceneStore.theatre.objects[this.options.scene.prettyName][this.name];
    let i = false;
    t.onValuesChange((values) => {
      this.raycastingEnabled = values.raycastingEnabled;
      if (this.raycastingEnabled && i) {
        i = false;
      }
      if (
        !this.raycastingEnabled &&
        this.material.uniforms.uRadiusExpand.value > 0 &&
        !i
      ) {
        gsap.to(this.material.uniforms.uRadiusExpand, {
          value: 0,
          duration: 0.5,
          ease: 'power2.out',
          overwrite: true,
        });
        i = true;
      }
    });
  }
  load() {
    assetLoader
      .loadTexture('/webgl/textures/floor-plan-hand-drawn.jpg', {
        colorSpace: SRGBColorSpace,
      })
      .then((asset) => {
        this.assets.textures.blueprint = asset;
      });
  }
}
export { InteractivePaper };
