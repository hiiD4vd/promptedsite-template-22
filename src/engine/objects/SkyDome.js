import { withSceneLifecycle } from './lifecycle.js';
import { Mesh, Vector3, Euler, SphereGeometry, RepeatWrapping } from 'three';
import { mergeDeep } from 'immutable';
import { SkyMaterial } from '../materials/SkyMaterial.js';
import { assetLoader } from '../assets.js';
import { sceneStore } from '../state.js';
class SkyDome extends withSceneLifecycle(Mesh) {
  constructor(e = {}) {
    super();
    e = mergeDeep(
      {
        radius: 300,
        position: new Vector3(),
        rotation: new Euler(),
        scale: new Vector3(1, 1, 1),
        phiStart: Math.PI,
        phiLength: Math.PI,
        thetaStart: 0,
        thetaLength: Math.PI * 0.5,
        materialOpts: {},
        name: 'SkyBox',
      },
      e,
    );
    this.options = Object.assign(e);
    this.name = this.options.name;
    this.position.copy(this.options.position);
    this.rotation.copy(this.options.rotation);
  }
  build() {
    this.geometry = new SphereGeometry(
      this.options.radius,
      12,
      12,
      this.options.phiStart,
      this.options.phiLength,
      this.options.thetaStart,
      this.options.thetaLength,
    );
    this.options.materialOpts = mergeDeep(
      {
        uniforms: {
          uRadius: {
            value: this.options.radius,
          },
          tNoise: {
            value: this.assets.textures.noise,
          },
        },
      },
      this.options.materialOpts,
    );
    this.material = new SkyMaterial(this.options.materialOpts);
  }
  load() {
    assetLoader
      .loadTexture('/webgl/textures/voronoi.png', {
        wrapping: RepeatWrapping,
      })
      .then((asset) => {
        this.assets.textures.noise = asset;
      });
  }
  addGui() {
    sceneStore.theatre.helper.autoAddObject(this, this.parent.prettyName, {
      exclude: ['uRadius'],
    });
  }
}
export { SkyDome };
