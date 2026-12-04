import { AnimatedMesh } from './AnimatedMesh.js';
import { mergeDeep } from 'immutable';
import {
  Color,
  CanvasTexture,
  LinearFilter,
  SRGBColorSpace,
  ClampToEdgeWrapping,
} from 'three';
import * as theatre from '@theatre/core';
import { sceneStore } from '../state.js';
import { trackAsset } from '../services.js';
import { assetLoader } from '../assets.js';
const blueprintFrameCount = 49;
class BlueprintPaper extends AnimatedMesh {
  _captureCanvas;
  _captureCtx;
  _canvasTexture;
  _frameImages = [];
  _lastFrameIdx = -1;
  constructor(
    e = {
      ref: null,
      scene: null,
      animations: [],
      materialOpts: null,
      objectKey: 'paper',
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
    this.material.uniforms = mergeDeep(this.material.uniforms, {
      tTexture: {
        value: this.assets.textures.secondFloorplan,
      },
      tAnnotationTexture: {
        value: this._canvasTexture,
      },
      uVideoProgress: {
        value: 0,
      },
      uAnnotationColor: {
        value: new Color(0.8, 0.8, 0.8),
      },
    });
    this.material.defines = mergeDeep(this.material.defines, {
      IS_SECOND_PAPER: true,
    });
    this.material.needsUpdate = true;
  }
  async _loadFrames() {
    const e = (o) =>
        new Promise((s, n) => {
          const u = String(o).padStart(4, '0'),
            d = new Image();
          d.onload = () => s(d);
          d.onerror = () => n(new Error(`Failed to load frame_${u}.jpg`));
          d.src = `/webgl/textures/blueprint/frame_${u}.jpg`;
        }),
      t = await e(1);
    this._captureCanvas.width = t.naturalWidth;
    this._captureCanvas.height = t.naturalHeight;
    const i = await Promise.all(
      Array.from(
        {
          length: blueprintFrameCount - 1,
        },
        (o, s) => e(s + 2),
      ),
    );
    this._frameImages = [t, ...i];
    this._captureCtx.drawImage(t, 0, 0);
    this._canvasTexture.needsUpdate = true;
  }
  addGui() {
    const e = {
      videoProgress: theatre.types.number(this.videoProgress, {
        range: [0, 1],
        nudgeMultiplier: 1e-7,
      }),
    };
    super.addGui({
      exclude: ['uMouseHitPos', 'uRadiusExpand'],
      additionalConfig: e,
    });
    sceneStore.theatre.objects[this.options.scene.prettyName][
      this.name
    ].onValuesChange((values) => {
      if (
        ((this.videoProgress = values.videoProgress),
        this._frameImages.length > 0)
      ) {
        const o = Math.round(
          values.videoProgress * (this._frameImages.length - 1),
        );
        if (o !== this._lastFrameIdx) {
          this._captureCtx.drawImage(this._frameImages[o], 0, 0);
          this._canvasTexture.needsUpdate = true;
          this._lastFrameIdx = o;
        }
      }
    });
  }
  load() {
    this._captureCanvas = document.createElement('canvas');
    this._captureCanvas.width = 2;
    this._captureCanvas.height = 2;
    this._captureCtx = this._captureCanvas.getContext('2d');
    this._canvasTexture = new CanvasTexture(this._captureCanvas);
    this._canvasTexture.minFilter = LinearFilter;
    this._canvasTexture.magFilter = LinearFilter;
    this._canvasTexture.colorSpace = SRGBColorSpace;
    trackAsset(
      this._loadFrames().catch((e) => {
        throw new Error('Blueprint frames failed to load', {
          cause: e,
        });
      }),
    );
    assetLoader
      .loadTexture('/webgl/textures/second-floorplan.png', {
        colorSpace: SRGBColorSpace,
        wrapping: ClampToEdgeWrapping,
      })
      .then((asset) => {
        this.assets.textures.secondFloorplan = asset;
      });
  }
}
export { blueprintFrameCount, BlueprintPaper };
