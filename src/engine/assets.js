import { TextureLoader, CubeTextureLoader } from 'three';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { compressedTexturePaths } from './state.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { trackAsset } from './services.js';
import { WebglEngine } from './Renderer.js';
class AssetLoader {
  videos = {};
  gltfs = {};
  textures = {};
  hdrTextures = {};
  envMaps = {};
  ktx = {};
  textureLoader;
  ktxLoader;
  dracoLoader;
  gltfLoader;
  hdrTextureLoader;
  cubeTextureLoader;
  availableKtxFiles;
  constructor() {
    this.textureLoader = new TextureLoader();
    this.ktxLoader = new KTX2Loader();
    this.ktxLoader.setTranscoderPath('/basis/');
    this.availableKtxFiles = compressedTexturePaths
      .map(
        (item) => item.split('\\').pop()?.split('/').pop()?.split('.')[0] ?? '',
      )
      .filter((item) => !!item.length);
    this.dracoLoader = new DRACOLoader();
    this.dracoLoader.setDecoderPath('/draco/');
    this.gltfLoader = new GLTFLoader();
    this.gltfLoader.setDRACOLoader(this.dracoLoader);
    this.hdrTextureLoader = new RGBELoader();
    this.cubeTextureLoader = new CubeTextureLoader();
  }
  loadGltf = (t, e = {}) => {
    const s = e.name || t;
    if (!this.gltfs[s]) {
      const i = new Promise((o, r) => {
        this.gltfLoader.load(
          t,
          (a) => {
            this.gltfs[s].value = {
              asset: a,
              options: e,
            };
            o(this.gltfs[s].value.asset);
          },
          undefined,
          (a) => {
            r(
              new Error('glTF not loaded', {
                cause: {
                  error: a,
                  url: t,
                },
              }),
            );
          },
        );
      });
      this.gltfs[s] = {
        promise: i,
      };
      trackAsset(this.gltfs[s].promise);
    }
    return this.gltfs[s].promise;
  };
  loadTexture = (t, e = {}, s = false) => {
    const i = e.name || t;
    if (
      this.ktxLoader &&
      !s &&
      this.availableKtxFiles.includes(
        t.split('\\').pop()?.split('/').pop()?.split('.')[0] ?? '',
      )
    )
      return this.loadKtxTexture(t.substr(0, t.lastIndexOf('.')) + '.ktx2', e);
    if (!this.textures[i]) {
      const o = new Promise((r, a) => {
        this.textureLoader.load(
          t,
          (c) => {
            const u = WebglEngine.instance.generateTexture(c, e);
            this.textures[i].value = {
              asset: u,
              options: e,
            };
            r(this.textures[i].value.asset);
          },
          undefined,
          (c) => {
            a(
              new Error('Texture not loaded', {
                cause: {
                  error: c,
                  url: t,
                },
              }),
            );
          },
        );
      });
      this.textures[i] = {
        promise: o,
      };
      trackAsset(this.textures[i].promise);
    }
    return this.textures[i].promise;
  };
  loadKtxTexture = (t, e = {}) => {
    const s = e.name || t;
    if (!this.textures[s]) {
      const i = new Promise((o, r) => {
        this.ktxLoader.load(
          t,
          (a) => {
            const c = WebglEngine.instance.generateTexture(a, e);
            this.textures[s].value = {
              asset: c,
              options: e,
            };
            o(this.textures[s].value.asset);
          },
          undefined,
          (a) => {
            r(
              new Error('Texture not loaded', {
                cause: {
                  error: a,
                  url: t,
                },
              }),
            );
          },
        );
      });
      this.textures[s] = {
        promise: i,
      };
      trackAsset(this.textures[s].promise);
    }
    return this.textures[s].promise;
  };
  loadHDR = (t, e = {}) => {
    const s = e.name || t;
    if (!this.hdrTextures[s]) {
      const i = new Promise((o, r) => {
        this.hdrTextureLoader.load(
          t,
          (a) => {
            this.hdrTextures[s].value = {
              asset: a,
              options: {},
            };
            o(this.hdrTextures[s].value.asset);
          },
          undefined,
          (a) => {
            r(
              new Error('Texture not loaded', {
                cause: {
                  error: a,
                  url: t,
                },
              }),
            );
          },
        );
      });
      this.hdrTextures[s] = {
        promise: i,
      };
      trackAsset(this.hdrTextures[s].promise);
    }
    return this.hdrTextures[s].promise;
  };
  loadEnvMap = (t = [], e = {}) => {
    const s = e.name || t[0];
    if (!this.envMaps[s]) {
      const i = new Promise((o, r) => {
        this.cubeTextureLoader.load(
          t,
          (a) => {
            this.envMaps[s].value = {
              asset: a,
              options: {},
            };
            o(this.envMaps[s].value.asset);
          },
          undefined,
          r,
        );
      });
      this.envMaps[s] = {
        promise: i,
      };
      trackAsset(this.envMaps[s].promise);
    }
    return this.envMaps[s].promise;
  };
  getGLTF(t) {
    if (!this.gltfs[t].value) throw new Error('AssetLoader: Model not found');
    return this.gltfs[t].value.asset;
  }
  getTexture(t) {
    if (!this.textures[t].value)
      throw new Error('AssetLoader: Texture not found');
    return this.textures[t].value.asset;
  }
}
const assetLoader = new AssetLoader();
export { AssetLoader, assetLoader };
