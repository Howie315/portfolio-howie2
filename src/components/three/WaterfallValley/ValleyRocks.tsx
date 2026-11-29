import { useLoader } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { Box3, Mesh, MeshToonMaterial, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { valleyPalettes, type ValleyMood } from "../../../quarks/valley";

interface ValleyRocksProps {
  mood: ValleyMood;
}

/** Kenney's CC0 formation; cached geometry stays shared, recoloring stays local. */
export function ValleyRocks({ mood }: ValleyRocksProps): React.JSX.Element {
  const asset = useLoader(GLTFLoader, "/models/valley/rock-formation.glb");
  const material = useMemo(() => new MeshToonMaterial(), []);
  const formations = useMemo(() => {
    return [0, 1].map(() => {
      const model = asset.scene.clone(true);
      const bounds = new Box3().setFromObject(model);
      const dimensions = bounds.getSize(new Vector3());
      const center = bounds.getCenter(new Vector3());
      const scale =
        1.6 / Math.max(dimensions.x, dimensions.y, dimensions.z, 0.001);
      model.position.set(
        -center.x * scale,
        -bounds.min.y * scale,
        -center.z * scale,
      );
      model.scale.setScalar(scale);
      model.traverse((object) => {
        if (object instanceof Mesh) {
          object.material = material;
          object.castShadow = true;
          object.receiveShadow = true;
        }
      });
      return model;
    });
  }, [asset.scene, material]);
  useEffect(() => {
    material.color.set(valleyPalettes[mood].stoneLight);
  }, [material, mood]);
  useEffect(() => () => material.dispose(), [material]);
  return (
    <>
      <group
        position={[-2.4, -1.95, -1.8]}
        rotation={[0, 0.4, 0]}
        dispose={null}
      >
        <primitive object={formations[0]} />
      </group>
      <group
        position={[2.3, -1.95, -2.1]}
        rotation={[0, -0.7, 0]}
        scale={0.8}
        dispose={null}
      >
        <primitive object={formations[1]} />
      </group>
    </>
  );
}
