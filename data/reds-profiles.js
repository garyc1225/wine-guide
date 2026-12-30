// Nine-field region profiles, one file per region.
import barolo from "./profiles/barolo.js";
import barbaresco from "./profiles/barbaresco.js";
import burgundy from "./profiles/burgundy.js";
import northRhone from "./profiles/north-rhone.js";
import southRhone from "./profiles/south-rhone.js";
import leftBank from "./profiles/left-bank.js";
import rightBank from "./profiles/right-bank.js";
import chianti from "./profiles/chianti.js";
import brunello from "./profiles/brunello.js";

export const redsProfiles = {
  barolo, barbaresco, burgundy,
  "north-rhone": northRhone, "south-rhone": southRhone,
  "left-bank": leftBank, "right-bank": rightBank, chianti, brunello,
};
