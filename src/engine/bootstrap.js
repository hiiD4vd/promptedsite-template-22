import * as theatre from '@theatre/core';
import { gsap } from 'gsap';
import {
  WebglEngine,
  sceneStore,
  SceneEvents,
  onSceneEvent,
  offSceneEvent,
  emitSceneEvent,
  TheatreBindings,
  HomeScene,
  OpenLetterScene,
  FooterScene,
} from './index';
import state from './data/timeline.json';
import { waitForAssets } from './services';
export async function mountWebgl(container) {
  const media = {
    sm: '(min-width: 768px)',
    md: '(min-width: 1024px)',
    lg: '(min-width: 1080px)',
    retina: '(min-width: 2400px)',
    ipadpro: '(hover: none) and (pointer: coarse) and (min-width: 1024px)',
    touch: '(pointer: coarse)',
  };
  sceneStore.mq = Object.fromEntries(
    Object.entries(media).map(([name, query]) => [
      name,
      {
        value: matchMedia(query).matches,
      },
    ]),
  );
  sceneStore.env = 'production';
  sceneStore.isTheatre = true;
  const driver = theatre.createRafDriver({
    name: 'Monument Studio frames',
  });
  const project = theatre.getProject('Monument Studio', {
    state,
  });
  sceneStore.theatre = {
    project,
    rafDriver: driver,
    helper: new TheatreBindings(),
    sheets: {},
    objects: {},
    studioSheets: {},
    studioObjects: {},
    studio: null,
    enableRAF() {
      onSceneEvent(SceneEvents.RAF, driver.tick, -1);
    },
    disableRAF() {
      offSceneEvent(SceneEvents.RAF, driver.tick);
    },
  };
  await project.ready;
  const engine = new WebglEngine();
  engine.init({
    scenes: {
      'main-scene': HomeScene,
      'open-letter-scene': OpenLetterScene,
      'footer-scene': FooterScene,
    },
    activeScene: 'main-scene',
  });
  engine.inject(container);
  await waitForAssets();
  engine.build();
  engine.preRender();
  engine.start();
  const frame = (time) => {
    engine.beforeRender(time);
    emitSceneEvent(SceneEvents.RAF, time);
    engine.render();
  };
  const resize = () => {
    for (const [name, query] of Object.entries(media))
      sceneStore.mq[name].value = matchMedia(query).matches;
    engine.resize();
    emitSceneEvent(SceneEvents.RESIZE);
  };
  const pointerMove = (event) => engine.mouseMove(event);
  const pointerDown = (event) => engine.mouseDown(event);
  const pointerUp = (event) => engine.mouseUp(event);
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', pointerMove);
  window.addEventListener('pointerdown', pointerDown);
  window.addEventListener('pointerup', pointerUp);
  gsap.ticker.add(frame);
  return {
    engine,
    destroy() {
      gsap.ticker.remove(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', pointerMove);
      window.removeEventListener('pointerdown', pointerDown);
      window.removeEventListener('pointerup', pointerUp);
      engine.destroy(engine.uuid);
      engine.renderer.dispose();
      engine.el.remove();
    },
  };
}
