const position = (initial: number) => ({ initial, min: -8, max: 8, step: 0.05 });
const intensity = (initial: number) => ({ initial, min: 0, max: 120, step: 0.5 });
const fraction = (initial: number) => ({ initial, min: 0, max: 1, step: 0.01 });

export const appearanceNumbers = {
  textureIntensity: fraction(0),
  bumpStrength: { initial: 0.024, min: 0, max: 0.09, step: 0.001 },
  roughness: { initial: 0.93, min: 0.3, max: 1, step: 0.01 },
  roughnessVariation: fraction(1),
  seamDefinition: { initial: 1, min: 0, max: 1.5, step: 0.01 },
  reflectionIntensity: { initial: 1, min: 0, max: 2, step: 0.01 },
  keyIntensity: intensity(46),
  keyX: position(-2.2), keyY: position(4), keyZ: position(2.8),
  blueIntensity: intensity(23),
  blueX: position(2.8), blueY: position(1.5), blueZ: position(-2),
  orangeIntensity: intensity(0),
  orangeX: position(3.2), orangeY: position(0.7), orangeZ: position(-1.6),
  ambientIntensity: { initial: 0.65, min: 0, max: 2, step: 0.01 },
  environmentIntensity: { initial: 0, min: 0, max: 2, step: 0.01 },
  logoScale: { initial: 1, min: 0.5, max: 1.35, step: 0.01 },
  logoOpacity: fraction(1),
  logoIntegration: fraction(0),
};

export const appearanceColors = {
  leatherColor: "#353535",
  blueColor: "#c6d6ef",
  orangeColor: "#ff914d",
};

export type AppearanceNumber = keyof typeof appearanceNumbers;
export type AppearanceColor = keyof typeof appearanceColors;
export type BallAppearance = Record<AppearanceNumber, number> & Record<AppearanceColor, string>;

export const originalAppearance = {
  ...Object.fromEntries(Object.entries(appearanceNumbers).map(([field, spec]) => [field, spec.initial])),
  ...appearanceColors,
} as BallAppearance;

export const cinematicLeatherAppearance: BallAppearance = {
  ...originalAppearance,
  leatherColor: "#292a2c",
  textureIntensity: 0.62,
  bumpStrength: 0.038,
  roughness: 0.67,
  roughnessVariation: 0.72,
  seamDefinition: 1.13,
  reflectionIntensity: 0.64,
  keyIntensity: 82,
  keyX: -0.75, keyY: 4.2, keyZ: 1.8,
  blueIntensity: 41,
  blueColor: "#58bdf2",
  blueX: -3.2, blueY: 1.35, blueZ: -1.35,
  orangeIntensity: 22,
  ambientIntensity: 0.43,
  environmentIntensity: 0.32,
  logoIntegration: 0.45,
};
