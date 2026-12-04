import { WebglEngine } from '../Renderer.js';
import { sceneStore } from '../state.js';
import { Mesh } from 'three';
const withSceneLifecycle = (l) =>
  class extends l {
    Webgl = WebglEngine.instance;
    enabled = false;
    assets = {
      models: {},
      textures: {},
    };
    options;
    constructor(...e) {
      super(...e);
      this.options = {
        name: this.constructor.name,
      };
    }
    init() {
      this.name = this.options.name;
      this.load();
    }
    build(e) {}
    addEvents() {}
    removeEvents() {}
    destroy() {
      this.stop();
    }
    start() {
      if (!this.enabled) {
        this.enabled = true;
        this.addEvents();
      }
    }
    stop() {
      if (this.enabled) {
        this.enabled = false;
        this.removeEvents();
      }
    }
    update(...e) {}
    resize() {}
    load() {}
    addGui(e = {}) {
      sceneStore.theatre &&
      sceneStore.theatre.project &&
      this.parent.isTheatreScene
        ? this instanceof Mesh &&
          sceneStore.theatre.helper.autoAddObject(
            this,
            this.parent.prettyName,
            e,
          )
        : sceneStore.guiReady.then(() => {
            if (this.Webgl.sceneName === this.parent.name) {
              sceneStore.Gui.autoAddObject({
                object: this,
              });
            }
          });
    }
  };
export { withSceneLifecycle };
