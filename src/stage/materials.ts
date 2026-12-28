import * as THREE from 'three';

/*
  The studio's materials. Lacquer and brass start from the brief (lacquer roughness 0.25–0.35, brass metalness 0.9)
  and are tuned by eye against services-still.png.
*/

export interface Materials {
  lacquer: THREE.Material;
  /** The bell's inside: the same lacquer, seen from both sides. */
  lining: THREE.Material;
  brass: THREE.Material;
  enamel: THREE.Material;
  shadow: THREE.Material;
}

export function createMaterials(): Materials {
  const lacquer = new THREE.MeshPhysicalMaterial({
    color: '#4a0818',
    roughness: 0.3,
    specularIntensity: 0.35, // the gloss belongs to the clear coat, so highlights stay crisp
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.9,
  });
  const lining = lacquer.clone();
  lining.side = THREE.DoubleSide;
  lining.color.set('#5c0a22');
  return {
    lacquer,
    lining,
    brass: new THREE.MeshStandardMaterial({ color: '#cfa86c', metalness: 0.9, roughness: 0.28, envMapIntensity: 1.05 }),
    enamel: new THREE.MeshPhysicalMaterial({ color: '#f8ebd3', roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.08, envMapIntensity: 0.8 }),
    shadow: new THREE.MeshStandardMaterial({ color: '#160307', roughness: 0.9 }),
  };
}

/**
  Ruby glass for the knight. Real transmission costs an extra render pass and looks noisy on phones, so the depth is
  baked into the sculpt instead (scripts/sculpt-knight.ts): `bake.r` is ambient occlusion, `bake.g` how thin the glass is.
  Thin parts, and the side away from the key light, glow red the way light gathers in cast resin.
*/
export function createRuby(baked: boolean): THREE.MeshPhysicalMaterial {
  const ruby = new THREE.MeshPhysicalMaterial({
    color: '#38040c',
    roughness: 0.27,
    specularIntensity: 0.35,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.7,
  });
  ruby.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${baked ? 'attribute vec4 bake;' : ''}\nvarying vec2 vBake;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvBake = ${baked ? 'bake.rg' : 'vec2(1.0, 0.3)'};`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vBake;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(0.25, 1.0, vBake.r);')
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        {
          vec3 awayFromKey = normalize(vec3(0.82, -0.35, 0.25));
          float gather = pow(clamp(dot(normal, awayFromKey) * 0.5 + 0.5, 0.0, 1.0), 2.5);
          totalEmissiveRadiance += vec3(0.62, 0.012, 0.022) * (gather * gather * (0.34 + 0.5 * vBake.g) + 0.03 * vBake.g) * vBake.r;
        }`,
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        reflectedLight.indirectSpecular *= mix(0.3, 1.0, vBake.r);
        #ifdef USE_CLEARCOAT
          clearcoatSpecularIndirect *= mix(0.25, 1.0, vBake.r);
        #endif`,
      );
  };
  ruby.customProgramCacheKey = () => `ruby-${baked}`;
  return ruby;
}
