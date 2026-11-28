// Nine-field style profiles, one file per style in data/profiles/whites/.
import chablis from "./profiles/whites/chablis.js";
import coteDeBeaune from "./profiles/whites/cote-de-beaune.js";
import sancerre from "./profiles/whites/sancerre.js";
import chenin from "./profiles/whites/chenin.js";
import pessac from "./profiles/whites/pessac.js";
import sauternes from "./profiles/whites/sauternes.js";
import condrieu from "./profiles/whites/condrieu.js";
import hermitageBlanc from "./profiles/whites/hermitage-blanc.js";
import moselKabinett from "./profiles/whites/mosel-kabinett.js";
import rieslingGg from "./profiles/whites/riesling-gg.js";
import gruner from "./profiles/whites/gruner.js";
import austrianRiesling from "./profiles/whites/austrian-riesling.js";
import juraOuille from "./profiles/whites/jura-ouille.js";
import juraVoile from "./profiles/whites/jura-voile.js";

export const whitesProfiles = {
  chablis, "cote-de-beaune": coteDeBeaune, sancerre, chenin, pessac, sauternes, condrieu,
  "hermitage-blanc": hermitageBlanc, "mosel-kabinett": moselKabinett, "riesling-gg": rieslingGg, gruner,
  "austrian-riesling": austrianRiesling, "jura-ouille": juraOuille, "jura-voile": juraVoile,
};
