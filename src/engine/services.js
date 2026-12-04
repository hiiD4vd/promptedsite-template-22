import { ref } from './signals';
const pendingAssets = [];
export const assetsReady = ref(false);
export function trackAsset(promise) {
  if (promise) pendingAssets.push(promise);
  return {
    isLoaded: assetsReady,
  };
}
export async function waitForAssets() {
  let count = 0;
  do {
    count = pendingAssets.length;
    await Promise.all(pendingAssets);
  } while (count !== pendingAssets.length);
  assetsReady.value = true;
}
export const loadModule = (load) => load();
export const runtimeConfig = () => ({
  public: {
    environment: 'production',
    theatreProjectName: 'monument-studio',
  },
});
export const assetUrl = (url) => url;
export const emptyPreloadList = () => [];
export const studioInternals = () => ({});
export const onReady = (callback) => callback();
export class DisabledInspector {
  init() {}
  enable() {}
  disable() {}
  registerRT() {}
}
