import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";

// Posiciona a câmera e aponta para o alvo a cada quadro.
export const Camera: React.FC<{ pos: [number, number, number]; alvo: [number, number, number]; fov?: number }> = ({ pos, alvo, fov = 32 }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    camera.position.set(...pos);
    camera.lookAt(...alvo);
    if ("fov" in camera) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  });
  return null;
};
