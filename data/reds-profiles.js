// Nine-field region profiles, one file per region.
import barolo from "./profiles/barolo.js";
import barbaresco from "./profiles/barbaresco.js";
import burgundy from "./profiles/burgundy.js";
import northRhone from "./profiles/north-rhone.js";
import southRhone from "./profiles/south-rhone.js";
import bordeaux from "./profiles/bordeaux.js";

export const redsProfiles = {
  barolo, barbaresco, burgundy,
  "north-rhone": northRhone, "south-rhone": southRhone, bordeaux,
};
