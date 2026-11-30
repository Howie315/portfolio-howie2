import { useCallback, useState } from "react";
import { CursorRipples, ImageTexture, Shader } from "shaders/react";

interface CursorRippleShaderProps {
  imageUrl: string;
}

const CursorRippleShader = ({ imageUrl }: CursorRippleShaderProps) => {
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  return (
    <Shader
      className={`cursor-ripple-shader${ready ? " is-ready" : ""}`}
      toneMapping="aces"
      disableTelemetry
      onReady={onReady}
      aria-hidden="true"
      data-cursor-ripple-shader
    >
      <ImageTexture url={imageUrl} objectFit="cover" />
      <CursorRipples
        decay={7.3}
        radius={0.6}
        intensity={0.8}
        chromaticSplit={0.12}
      />
    </Shader>
  );
};

export default CursorRippleShader;
