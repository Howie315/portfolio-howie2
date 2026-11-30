import {
  ChromaFlow,
  CursorRipples,
  DotGrid,
  FilmGrain,
  LinearGradient,
  Shader,
} from "shaders/react";

const CursorTrailShader = () => {
  return (
    <Shader className="cursor-trail-shader" disableTelemetry colorSpace="srgb">
      <DotGrid
        id="trailDots"
        density={40}
        dotSize={{
          type: "map",
          source: "trailFlow",
          channel: "alpha",
          inputMax: 1,
          inputMin: 0,
          outputMax: 1,
          outputMin: 0,
        }}
        twinkle={0.9}
        visible={false}
      />
      <ChromaFlow id="trailFlow" intensity={1.4} radius={2.9} visible={false} />
      <LinearGradient
        colorA="#1e1e1f"
        colorB="#070708"
        colorSpace="hsl"
        end={{ x: 1, y: 0 }}
        start={{ x: 0, y: 1 }}
      />
      <LinearGradient
        colorA="#000000"
        colorB="#ffffff"
        colorSpace="hsl"
        end={{ x: 1, y: 0 }}
        maskSource="trailDots"
        start={{ x: 0, y: 1 }}
      />
      <CursorRipples />
      <FilmGrain strength={0.1} />
    </Shader>
  );
};

export default CursorTrailShader;
