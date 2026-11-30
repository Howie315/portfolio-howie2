import { useEffect, useMemo } from "react";
import { Color, Mesh, MeshStandardMaterial, MeshToonMaterial } from "three";
import type { Material, ShaderMaterial } from "three";
import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import { valleyModelPosition, type ValleyMood } from "../../../quarks/valley";

interface ValleyModelProps {
  asset: GLTF;
  mood: ValleyMood;
  pool: ShaderMaterial;
  waterfall: ShaderMaterial;
  onReady?: () => void;
}

/** User-supplied CC BY 4.0 model by JMARTZ504; see the public attribution. */
export const ValleyModel = ({
  asset,
  mood,
  pool,
  waterfall,
  onReady,
}: ValleyModelProps): React.JSX.Element => {
  const prepared = useMemo(() => {
    const model = asset.scene.clone(true);
    const owned: MeshToonMaterial[] = [];
    const colors: Color[] = [];
    const materials = new Map<Material, Material>();
    const prepare = (source: Material): Material => {
      if (source.name === "Material.010") return pool;
      if (source.name === "Material.016") return waterfall;
      const previous = materials.get(source);
      if (previous) return previous;
      const standard = source as MeshStandardMaterial;
      const material = new MeshToonMaterial({
        color: standard.color?.clone() ?? new Color("white"),
        map: standard.map,
        transparent: source.transparent,
        opacity: source.opacity,
        alphaTest: source.alphaTest,
        side: source.side,
      });
      owned.push(material);
      colors.push(material.color.clone());
      materials.set(source, material);
      return material;
    };
    model.traverse((object) => {
      if (object instanceof Mesh) {
        object.material = Array.isArray(object.material)
          ? object.material.map(prepare)
          : prepare(object.material);
        object.castShadow = !object.name.startsWith("Plane");
        object.receiveShadow = !object.name.startsWith("Plane");
      }
    });
    return { model, owned, colors };
  }, [asset.scene, pool, waterfall]);
  useEffect(() => {
    const tint = new Color(mood === "dusk" ? "#bcc5e2" : "#e1eee8");
    prepared.owned.forEach((material, index) =>
      material.color.copy(prepared.colors[index]).multiply(tint),
    );
  }, [mood, prepared]);
  useEffect(() => {
    onReady?.();
  }, [onReady]);
  useEffect(
    () => () => prepared.owned.forEach((material) => material.dispose()),
    [prepared],
  );
  // Keep the loader's geometry and texture cache intact across remounts.
  return (
    <group position={valleyModelPosition} dispose={null}>
      <primitive object={prepared.model} />
    </group>
  );
};
