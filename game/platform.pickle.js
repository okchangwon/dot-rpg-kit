/* 피클 미니앱용. python3 tools/pack.py pickle 이 이 파일을 씁니다.
   이대로면 백엔드 없이 화면만으로 돌아가고, 저장은 그 기기에 남습니다.
   백엔드(app.py)를 붙였다면 아래 주석을 풀어 주세요. 주고받는 약속은 docs/PLATFORM.md 에 있습니다 */
window.PLATFORM = P => ({
  base: 'pickle',
  // storage: P.store.http('api/save'),                      // 사람마다 서버에 저장
  // multi: { friends: P.channel.http('api/room', { every: 500 }) }, // 함께 쓰기로 초대한 사람과 같이 하기
  // event: (이름, 내용) => { },                              // 순위표 등
});
