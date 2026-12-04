import { sceneStore } from '../state.js';
import * as theatre from '@theatre/core';
import {
  FrontSide,
  BackSide,
  DoubleSide,
  NoBlending,
  NormalBlending,
  AdditiveBlending,
  SubtractiveBlending,
  MultiplyBlending,
  CustomBlending,
  RepeatWrapping,
  EquirectangularReflectionMapping,
  DataTexture,
} from 'three';
import { WebglEngine } from '../Renderer.js';
class TheatreBindings {
  addSheetObject(
    sheetName,
    objectName,
    config,
    webglObject,
    reconfigure = false,
  ) {
    if (!sceneStore.theatre) throw new Error('Webgl: Theatre not found');
    if (!sceneStore.theatre.objects[sheetName]) {
      sceneStore.theatre.objects[sheetName] = {};
    }
    const l = {
        ...config,
      },
      t = sceneStore.theatre.sheets[sheetName].object(objectName, config, {
        reconfigure: reconfigure,
      });
    t._originalConfig = l;
    t._onValuesChangeCallbacks = [];
    const r = (n, c = sceneStore.theatre.rafDriver) => {
      const h = t.onValuesChange(n, c);
      t._onValuesChangeCallbacks.push(h);
      return h;
    };
    sceneStore.theatre.objects[sheetName][objectName] = t;
    const o = {
      onValuesChange: r,
      _originalConfig: l,
    };
    if (webglObject) {
      t._webglObject = webglObject;
      webglObject._theatreObject = t;
      o._webglObject = webglObject;
    }
    return o;
  }
  addStudioSheetObject(sheetName, objectName, config) {
    if (sceneStore.theatre.studio) {
      if (!sceneStore.theatre.studioObjects[sheetName]) {
        sceneStore.theatre.studioObjects[sheetName] = {};
      }
      const u = sceneStore.theatre.studioSheets[sheetName].object(
        objectName,
        config,
      );
      sceneStore.theatre.studioObjects[sheetName][objectName] = u;
      return u;
    } else
      return {
        onValuesChange: () => {},
      };
  }
  unsubscribeFromAllSheetObjectCallbacks(object) {
    if (object._onValuesChangeCallbacks)
      for (let a = 0; a < object._onValuesChangeCallbacks.length; a++)
        object._onValuesChangeCallbacks[a]();
  }
  detachAllSheetObjects(sheetName) {
    if (sceneStore.theatre.objects[sheetName]) {
      for (const a in sceneStore.theatre.objects[sheetName]) {
        const i = sceneStore.theatre.objects[sheetName][a];
        this.unsubscribeFromAllSheetObjectCallbacks(i);
        if (i._webglObject) {
          i._webglObject._theatreObject = null;
          i._webglObject = null;
        }
        sceneStore.theatre.sheets[sheetName].detachObject(a);
        Reflect.deleteProperty(sceneStore.theatre.objects[sheetName], a);
      }
      Reflect.deleteProperty(sceneStore.theatre.objects, sheetName);
    }
  }
  detachAllStudioSheetObjects(sheetName) {
    if (sceneStore.theatre.studioObjects[sheetName])
      for (const a in sceneStore.theatre.studioObjects[sheetName]) {
        sceneStore.theatre.studioSheets[sheetName].detachObject(a);
        Reflect.deleteProperty(sceneStore.theatre.studioObjects[sheetName], a);
      }
  }
  deleteSheet(sheetName) {
    if (sceneStore.theatre.sheets[sheetName]) {
      this.detachAllSheetObjects(sheetName);
      sceneStore.theatre.sheets[sheetName]._webglScene = null;
      Reflect.deleteProperty(sceneStore.theatre.sheets, sheetName);
    }
  }
  updateSheetObject(object, changes) {
    if (!object?._originalConfig)
      throw new Error(
        "Sheet Object is missing the _originalConfig property. It likely wasn't created with TheatreHelper.addSheetObject().",
      );
    const i = {
      ...object._originalConfig,
      ...changes,
    };
    return this.addSheetObject(
      object.address.sheetId,
      object.address.objectKey,
      i,
      null,
      true,
    );
  }
  autoAddObject(object, sheetName, options = {}) {
    const {
      exclude: u = [],
      include: p = [],
      addDefines: l = true,
      additionalConfig: t = {},
      objectNameSpace: r = '',
    } = options;
    if (object === undefined || sheetName === undefined)
      throw new Error('Object and Theatre Sheet are required.');
    const o = {
        transforms: {},
        ...t,
      },
      n = !u.includes('visible'),
      c = !u.includes('position'),
      h = !u.includes('rotation'),
      y = !u.includes('scale');
    if (n) {
      o.visible = theatre.types.boolean(object.visible);
    }
    if (c) {
      o.transforms.position = theatre.types.compound({
        x: theatre.types.number(object.position.x, {
          nudgeMultiplier: 0.001,
        }),
        y: theatre.types.number(object.position.y, {
          nudgeMultiplier: 0.001,
        }),
        z: theatre.types.number(object.position.z, {
          nudgeMultiplier: 0.001,
        }),
      });
    }
    if (h) {
      o.transforms.rotation = theatre.types.compound({
        x: theatre.types.number(object.rotation.x, {
          nudgeMultiplier: 0.1,
        }),
        y: theatre.types.number(object.rotation.y, {
          nudgeMultiplier: 0.1,
        }),
        z: theatre.types.number(object.rotation.z, {
          nudgeMultiplier: 0.1,
        }),
      });
    }
    if (y) {
      o.transforms.scale = theatre.types.compound({
        x: theatre.types.number(object.scale.x, {
          nudgeMultiplier: 0.1,
        }),
        y: theatre.types.number(object.scale.y, {
          nudgeMultiplier: 0.1,
        }),
        z: theatre.types.number(object.scale.z, {
          nudgeMultiplier: 0.1,
        }),
      });
    }
    const m = this.autoAddMaterial(o, {
        material: object.material,
        exclude: u,
        include: p,
        addDefines: l,
      }),
      f = this.addSheetObject(sheetName, r + object.name, o, object);
    f.onValuesChange((values) => {
      if (n) {
        object.visible = values.visible;
      }
      if (c) {
        object.position.copy(values.transforms.position);
      }
      if (h) {
        object.rotation.set(
          values.transforms.rotation.x,
          values.transforms.rotation.y,
          values.transforms.rotation.z,
        );
      }
      if (y) {
        object.scale.copy(values.transforms.scale);
      }
      m(object, values);
    }, sceneStore.theatre.rafDriver);
    return f;
  }
  autoAddMaterial(config, options) {
    const {
      material: material,
      options: u = true,
      exclude: p = [],
      include: l = [],
    } = options;
    if (!material) return () => {};
    if (!config.material) {
      config.material = {};
    }
    if (u) {
      Object.assign(config.material, {
        wireframe: theatre.types.boolean(material.wireframe || false),
        side: theatre.types.stringLiteral(
          material.side,
          {
            [FrontSide]: 'front',
            [BackSide]: 'back',
            [DoubleSide]: 'double',
          },
          {
            as: 'menu',
          },
        ),
        blending: theatre.types.stringLiteral(
          material.blending,
          {
            [NoBlending]: 'NoBlending',
            [NormalBlending]: 'NormalBlending',
            [AdditiveBlending]: 'AdditiveBlending',
            [SubtractiveBlending]: 'SubtractiveBlending',
            [MultiplyBlending]: 'MultiplyBlending',
            [CustomBlending]: 'CustomBlending',
          },
          {
            as: 'menu',
          },
        ),
        transparent: theatre.types.boolean(material.transparent),
        depthTest: theatre.types.boolean(material.depthTest),
        depthWrite: theatre.types.boolean(material.depthWrite),
        colorWrite: theatre.types.boolean(material.colorWrite),
      });
    }
    const t = this.autoAddUniforms(config, material.uniforms, p, l),
      r = this.autoAddThreeMaterialProps(config, material, p, l);
    return (o, n) => {
      o.wireframe = n.material.wireframe;
      o.side = Number.parseInt(n.material.side);
      o.blending = Number.parseInt(n.material.blending);
      o.transparent = n.material.transparent;
      o.depthTest = n.material.depthTest;
      o.depthWrite = n.material.depthWrite;
      o.colorWrite = n.material.colorWrite;
      for (let c = 0; c < t.length; c++) t[c](o, n);
      for (let c = 0; c < r.length; c++) r[c](o, n);
    };
  }
  autoAddThreeMaterial(config, options) {
    const {
      material: material,
      exclude: exclude,
      include: include,
      options: l = true,
    } = options;
    config.material = {};
    if (l) {
      Object.assign(config.material, {
        wireframe: theatre.types.boolean(material.wireframe),
        side: theatre.types.stringLiteral(
          material.side,
          {
            [FrontSide]: 'front',
            [BackSide]: 'back',
            [DoubleSide]: 'double',
          },
          {
            as: 'menu',
          },
        ),
        blending: theatre.types.stringLiteral(
          material.blending,
          {
            [NoBlending]: 'NoBlending',
            [NormalBlending]: 'NormalBlending',
            [AdditiveBlending]: 'AdditiveBlending',
            [SubtractiveBlending]: 'SubtractiveBlending',
            [MultiplyBlending]: 'MultiplyBlending',
            [CustomBlending]: 'CustomBlending',
          },
          {
            as: 'menu',
          },
        ),
        transparent: theatre.types.boolean(material.transparent),
        depthTest: theatre.types.boolean(material.depthTest),
        depthWrite: theatre.types.boolean(material.depthWrite),
        colorWrite: theatre.types.boolean(material.colorWrite),
      });
    }
    const t = this.autoAddThreeMaterialProps(
      config,
      material,
      exclude,
      include,
    );
    return (r, o) => {
      r.wireframe = o.material.wireframe;
      r.side = Number.parseInt(o.material.side);
      r.blending = Number.parseInt(o.material.blending);
      r.transparent = o.material.transparent;
      r.depthTest = o.material.depthTest;
      r.depthWrite = o.material.depthWrite;
      r.colorWrite = o.material.colorWrite;
      for (let n = 0; n < t.length; n++) t[n](r, o);
    };
  }
  autoAddThreeMaterialProps(config, material, exclude = [], include = []) {
    if (!config.material) {
      config.material = {};
    }
    const p = [],
      l = [
        'aoMap',
        'aoMapIntensity',
        'attenuationColor',
        'attenuationDistance',
        'color',
        'bumpMap',
        'bumpScale',
        'displacementBias',
        'displacementMap',
        'displacementScale',
        'emissive',
        'emissiveIntensity',
        'emissiveMap',
        '_dispersion',
        '_anisotropy',
        '_clearcoat',
        '_iridescence',
        '_sheen',
        'iridescenceIOR',
        'clearcoatRoughness',
        'envMap',
        'envMapIntensity',
        'envMapRotation',
        'ior',
        'map',
        'matcap',
        'metalness',
        'metalnessMap',
        'normalMap',
        'normalScale',
        'opacity',
        'roughness',
        'roughnessMap',
        'specular',
        'specularColor',
        'specularMap',
        'specularIntensity',
        'specularColorMap',
        'specularIntensityMap',
        'sheenColor',
        'sheenRoughness',
        'thickness',
        '_transmission',
      ];
    if (
      material.type !== 'ShaderMaterial' &&
      material.type !== 'RawShaderMaterial'
    ) {
      for (const t in material)
        if (l.includes(t)) {
          if (
            exclude.includes(t) ||
            (include.length && !include.includes(t)) ||
            t.toLowerCase().includes('tonemap')
          )
            continue;
          if (material[t] === null || material[t]?.isTexture) {
            config.material[t] = theatre.types.image('', {
              label: t,
            });
            let r = true;
            p.push((o, n) => {
              const c = sceneStore.theatre.project.getAssetUrl(n.material[t]),
                h = {
                  wrapping: RepeatWrapping,
                };
              if (
                (material[t]?.isTexture &&
                  Object.assign(h, {
                    minFilter: material[t].minFilter,
                    magFilter: material[t].magFilter,
                    flipY: material[t].flipY,
                    colorSpace: material[t].colorSpace,
                    mapping: material[t].mapping,
                  }),
                c && material[t]?.source.data.src !== c)
              ) {
                const y = new Image();
                y.addEventListener(
                  'load',
                  () => {
                    material[t] = WebglEngine.instance.generateTexture(y, h);
                    material[t].needsUpdate = true;
                    material.needsUpdate = true;
                    r = false;
                  },
                  {
                    once: true,
                  },
                );
                y.src = c;
              } else {
                if (
                  !c &&
                  material[t]?.source.data.src !== c &&
                  !r &&
                  material[t]?.isTexture
                ) {
                  material[t] = null;
                  material.needsUpdate = true;
                  r = false;
                }
              }
            });
            config.material[t + 'Repeat'] = theatre.types.compound({
              x: theatre.types.number(1, {
                nudgeMultiplier: 0.01,
              }),
              y: theatre.types.number(1, {
                nudgeMultiplier: 0.01,
              }),
            });
            p.push((o, n) => {
              if (material[t]?.isTexture) {
                material[t].repeat.set(
                  n.material[t + 'Repeat'].x,
                  n.material[t + 'Repeat'].y,
                );
                material[t].needsUpdate = true;
              }
            });
          } else if (material[t].isColor) {
            config.material[t] = this.parseColor(material[t], t);
            p.push((r, o) => {
              material[t].copySRGBToLinear(o.material[t]);
            });
          } else if (t.includes('_')) {
            const r = t.replace('_', '');
            config.material[r] = theatre.types.number(material[r], {
              label: r,
              nudgeMultiplier: 0.01,
            });
            p.push((o, n) => {
              if (material[r] !== n.material[r]) {
                material[r] = n.material[r];
                material.needsUpdate = true;
              }
            });
          } else if (typeof material[t] == 'object') {
            const r = {};
            for (const o in material[t])
              if (
                Object.hasOwnProperty.call(material[t], o) &&
                typeof material[t][o] == 'number'
              ) {
                const n = o.replace('_', '');
                r[n] = theatre.types.number(material[t][n], {
                  nudgeMultiplier: 0.01,
                });
              }
            config.material[t] = theatre.types.compound(r, {
              label: t,
            });
            p.push((o, n) => {
              material[t].isEuler
                ? material[t].set(
                    n.material[t].x,
                    n.material[t].y,
                    n.material[t].z,
                  )
                : material[t].copy(n.material[t]);
            });
          } else if (typeof material[t] == 'number') {
            const r = material[t] === 1 / 0 ? 1e3 : material[t];
            config.material[t] = theatre.types.number(r, {
              label: t,
              range: [0, 1 / 0],
              nudgeMultiplier: 0.01,
            });
            p.push((o, n) => {
              material[t] = n.material[t];
            });
          } else {
            if (typeof material[t] == 'boolean') {
              config.material[t] = theatre.types.boolean(material[t], {
                label: t,
              });
              p.push((r, o) => {
                material[t] = o.material[t];
              });
            }
          }
        }
    }
    return p;
  }
  autoAddThreeMaterialImages(config, material, exclude = [], include = []) {
    const p = [];
    for (const l in material) {
      if (
        exclude.includes(l) ||
        (include.length && !include.includes(l)) ||
        l.toLowerCase().slice(-3) !== 'map' ||
        !material[l]
      )
        continue;
      const t = material[l];
      if (material[l].isTexture) {
        config[l] = theatre.types.image('', {
          label: l,
        });
        p.push((r, o) => {
          const n = sceneStore.theatre.project.getAssetUrl(o[l]),
            c = {
              minFilter: t.minFilter,
              magFilter: t.magFilter,
              wrapping: t.wrapS,
              flipY: t.flipY,
              colorSpace: t.colorSpace,
              mapping: t.mapping,
            };
          if (n) {
            const h = new Image();
            h.addEventListener(
              'load',
              () => {
                if (l === 'envMap') {
                  const y = WebglEngine.instance.generateTexture(h, c);
                  if (y.mapping !== EquirectangularReflectionMapping) {
                    y.mapping = EquirectangularReflectionMapping;
                    y.needsUpdate = true;
                  }
                  const m =
                    WebglEngine.instance.pmremHandler.fromEquirectangular(y);
                  material[l] = m;
                } else material[l] = WebglEngine.instance.generateTexture(h, c);
                material[l].needsUpdate = true;
              },
              {
                once: true,
              },
            );
            h.src = n;
          }
        });
      }
    }
    return p;
  }
  autoAddUniforms(config, uniforms, exclude = [], include = [], prefix = '') {
    if (!uniforms) return [];
    if (!config.uniforms) {
      config.uniforms = {};
    }
    const l = [];
    for (const t in uniforms) {
      if (
        t === 'uTime' ||
        t === 'uResolution' ||
        t === 'uTexelSize' ||
        t === 'uDevCameraActive' ||
        t === 'uAspect' ||
        t.toLowerCase().includes('delta') ||
        exclude.includes(t) ||
        (include.length && !include.includes(t)) ||
        t.toLowerCase().includes('tonemap') ||
        (prefix && t.toUpperCase().includes(prefix))
      )
        continue;
      const r = uniforms[t];
      if (
        !(r.value === null || r.value === undefined) &&
        !(
          r.value.isMatrix4 ||
          r.value.isMatrix3 ||
          r.value.isRenderTargetTexture ||
          r.value.isDepthTexture ||
          r.value instanceof DataTexture ||
          Array.isArray(r.value)
        )
      ) {
        if (r.value.isColor) {
          config.uniforms[t] = this.parseColor(r.value, t);
          l.push((o, n) => {
            r.value.copySRGBToLinear(n.uniforms[t]);
          });
        } else if (r.value.isTexture) {
          config.uniforms[t] = theatre.types.image('', {
            label: t,
          });
          l.push((o, n) => {
            const c = sceneStore.theatre.project.getAssetUrl(n.uniforms[t]),
              h = {
                minFilter: r.value.minFilter,
                magFilter: r.value.magFilter,
                wrapping: r.value.wrapS,
                flipY: r.value.flipY,
                colorSpace: r.value.colorSpace,
              };
            if (c) {
              const y = new Image();
              y.addEventListener(
                'load',
                () => {
                  r.value = WebglEngine.instance.generateTexture(y, h);
                  r.value.needsUpdate = true;
                },
                {
                  once: true,
                },
              );
              y.src = c;
            }
          });
        } else if (typeof r.value == 'object') {
          const o = {};
          for (const c in r.value)
            if (Object.hasOwnProperty.call(r.value, c)) {
              const h = this.parseUniformGui(r, c);
              o[c] = theatre.types.number(r.value[c], h);
            }
          const n = this.parseUniformGui(r);
          config.uniforms[t] = theatre.types.compound(o, {
            label: n.label || t,
            ...n,
          });
          l.push((c, h) => {
            r.value.copy(h.uniforms[t]);
          });
        } else if (typeof r.value == 'number') {
          const o = this.parseUniformGui(r);
          config.uniforms[t] = theatre.types.number(r.value, {
            label: o.label || t,
            ...o,
          });
          l.push((n, c) => {
            r.value = c.uniforms[t];
          });
        } else if (typeof r.value == 'boolean') {
          const o = this.parseUniformGui(r);
          config.uniforms[t] = theatre.types.boolean(r.value, {
            label: o.label || t,
            ...o,
          });
          l.push((n, c) => {
            r.value = c.uniforms[t];
          });
        }
      }
    }
    return l;
  }
  parseUniformGui(e, a = false) {
    const i = {};
    if (e.gui) {
      if (e.gui.min !== undefined || e.gui.max !== undefined) {
        i.range = [-1 / 0, 1 / 0];
        if (e.gui.min !== undefined) {
          i.range[0] = e.gui.min;
        }
        if (e.gui.max !== undefined) {
          i.range[1] = e.gui.max;
        }
      }
      if (e.gui.step) {
        i.nudgeMultiplier = e.gui.step;
      }
      if (e.gui.label) {
        i.label = e.gui.label;
      }
      if (a && e.gui[a]) {
        i.range = i.range || [-1 / 0, 1 / 0];
        if (e.gui[a].min !== undefined) {
          i.range[0] = e.gui[a].min;
        }
        if (e.gui[a].max !== undefined) {
          i.range[1] = e.gui[a].max;
        }
        if (e.gui[a].label) {
          i.label = e.gui[a].label;
        }
      }
    }
    return i;
  }
  parseColor(e, a = false) {
    const i = {};
    if (a) {
      i.label = a;
    }
    if (!e.isSRGB) {
      e.convertLinearToSRGB();
      e.isSRGB = true;
    }
    return theatre.types.rgba(
      {
        r: e.r,
        g: e.g,
        b: e.b,
        a: 1,
      },
      i,
    );
  }
}
export { TheatreBindings };
