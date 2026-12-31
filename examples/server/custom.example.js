/* custom.js로 이름을 바꾸면 서버가 읽습니다. 필요한 것만 남기세요 */
module.exports = {
  /* STORY.system.formula를 바꿨다면 똑같이 적습니다 */
  formula: { /* damage: (atk, def, o) => …, exp: lv => 20 * lv, levelUp: G => { … } */ },
  /* 파일 대신 데이터베이스에 저장하기. token은 사람마다 다른 비밀 글자이니 그대로 기록에 남기지 마세요 */
  // store: { async load(token) { return 저장된 객체 또는 null; }, async save(token, obj) { } }
};
