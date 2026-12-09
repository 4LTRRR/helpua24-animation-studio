// «РАПОРТ» — one palette for all three episodes (series bible §3). Never change a costume colour per shot.
import { Outfit } from "./toon";

export const PAL = {
  night: "#05070A", navy: "#0B1622", navy2: "#13233A", grey: "#3A424C", grey2: "#5B6570",
  orange: "#C9783A", accent: "#E8893A", alarm: "#B33A3A", text: "#EDEFF2",
};

const CAMO = ["#5d6248", "#3e4232", "#7a7a5c", "#4b4f3a"];
const UNIFORM = { jacket: "#596048", pants: "#4a4f3b", boots: "#1b1c1f", camo: CAMO, collar: "#7d8088", patch: "#2e3a52" };

/** Andriy Koval: buzzcut, stubble, 3-line scar above his LEFT brow, tired eyes, dog tag. */
export const ANDRIY: Outfit = { ...UNIFORM, hat: "buzz", hair: "#3a2e26", skin: "#e9c4a6", stubble: "#5b4a40", scar: true, bags: true, tag: true };
export const ANDRIY_HOME: Outfit = { ...ANDRIY, jacket: "#1c2738", pants: "#2a2f38", camo: undefined, collar: undefined, patch: undefined };
/** Taras "Rudyi": ginger beard, freckles, olive beanie, matchstick. */
export const TARAS: Outfit = { ...UNIFORM, hat: "beanie", cap: "#4b5038", hair: "#a24f25", skin: "#f2c9a8", beard: "#a24f25", freckles: true, match: true };
/** Svitlana: ash-blonde bob, thin glasses, dark grey cardigan over the uniform. */
export const SVITLANA: Outfit = { jacket: "#3b3e44", pants: "#4a4f3b", boots: "#1b1c1f", hat: "bob", hair: "#b9ad97", skin: "#efcfb5", glasses: true, collar: "#596048" };
/** Capt. Hnatiuk: grey temples, short moustache, field cap. */
export const HNATIUK: Outfit = { ...UNIFORM, hat: "fieldcap", cap: "#4f5540", skin: "#dcb393", moustache: "#5a5048" };
/** Maj. Lysenko: heavy, bald with comb-over, big steel watch on the RIGHT wrist. */
export const LYSENKO: Outfit = { ...UNIFORM, hat: "bald", hair: "#6b5a4c", skin: "#e2b08e", watch: true, build: "stout" };
/** Olya (only on the phone screen). */
export const OLYA: Outfit = { jacket: "#c9b393", pants: "#3b3f52", boots: "#3a2e26", hat: "pony", hair: "#2a2020", skin: "#f0cdb0" };
/** Maryna, HelpUA24 lawyer: dark bob, navy blazer, no logo. */
export const MARYNA: Outfit = { jacket: "#1f2c45", pants: "#1b2232", boots: "#111", hat: "bob", hair: "#2b2220", skin: "#e6bf9f", collar: "#e9e6df" };
/** medic */
export const MEDIC: Outfit = { ...UNIFORM, hat: "hair", hair: "#2a2522", skin: "#d9a983", patch: "#a33a3a" };

/** the company in formation (ep.2 roll call): background soldiers, same uniform, varied heads */
export const SOLDIER1: Outfit = { ...UNIFORM, hat: "fieldcap", cap: "#4f5540", skin: "#e3b998" };
export const SOLDIER2: Outfit = { ...UNIFORM, hat: "buzz", hair: "#2a221c", skin: "#d6a882", stubble: "#4a3c33" };
export const SOLDIER3: Outfit = { ...UNIFORM, hat: "fieldcap", cap: "#4b5038", skin: "#efc9ab", moustache: "#6a5240" };
export const SOLDIER4: Outfit = { ...UNIFORM, hat: "buzz", hair: "#6b5232", skin: "#e8bf9c" };

export const CAST = { ANDRIY, ANDRIY_HOME, TARAS, SVITLANA, HNATIUK, LYSENKO, OLYA, MARYNA, MEDIC, SOLDIER1, SOLDIER2, SOLDIER3, SOLDIER4 };
export type CastKey = keyof typeof CAST;
/** fixed seeds = fixed head shapes = the same face in every shot */
export const SEED: Record<CastKey, number> = { ANDRIY: 11, ANDRIY_HOME: 11, TARAS: 23, SVITLANA: 37, HNATIUK: 41, LYSENKO: 53, OLYA: 67, MARYNA: 71, MEDIC: 83, SOLDIER1: 101, SOLDIER2: 103, SOLDIER3: 107, SOLDIER4: 109 };
