export type ValleyMood = "day" | "dusk";
export type ValleyMotion = "running" | "still";
export type ValleyWeather = "clear" | "rain";

export const valleyModelPosition = [0.5, -1.95, 16.92] satisfies [
  number,
  number,
  number,
];

interface ValleyPalette {
  sky: string;
  mist: string;
  stone: string;
  stoneLight: string;
  deepWater: string;
  shallowWater: string;
  waterfall: string;
}

export const valleyPalettes = {
  day: {
    sky: "#a8d6e5",
    mist: "#8bb8c8",
    stone: "#304949",
    stoneLight: "#607575",
    deepWater: "#126b76",
    shallowWater: "#53c9b7",
    waterfall: "#4fcdbb",
  },
  dusk: {
    sky: "#b98483",
    mist: "#b88a91",
    stone: "#34434b",
    stoneLight: "#586367",
    deepWater: "#15374e",
    shallowWater: "#4ba0b5",
    waterfall: "#68aec7",
  },
} as const satisfies Record<ValleyMood, ValleyPalette>;

interface ValleyRainPalette {
  sky: string;
  mist: string;
  streak: string;
}

export const valleyRainPalettes = {
  day: { sky: "#668893", mist: "#6f949e", streak: "#d4edf7" },
  dusk: { sky: "#4b5b78", mist: "#606c83", streak: "#c1d6f5" },
} as const satisfies Record<ValleyMood, ValleyRainPalette>;
