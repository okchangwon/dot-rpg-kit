/* Rename to custom.js and the server reads it. Keep only what you need */
module.exports = {
  /* If you changed STORY.system.formula, write the same here */
  formula: { /* damage: (atk, def, o) => …, exp: lv => 20 * lv, levelUp: G => { … } */ },
  /* Store players in a database instead of files. token is a secret that differs per person, so keep it out of your logs */
  // store: { async load(token) { return savedObjectOrNull; }, async save(token, obj) { } }
};
