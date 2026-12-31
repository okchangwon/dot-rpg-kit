/* 직접 운영하는 서버용 예시. python3 tools/pack.py server 가 이 파일을 씁니다.
   서버는 무엇으로 만들어도 됩니다. 주고받는 약속은 docs/PLATFORM.md, 실행되는 예시는 examples/server 에 있습니다 */
window.PLATFORM = P => ({
  base: 'local',
  multi: { world: P.link.socket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host, { name: '온라인 세계에 들어가기' }) },
  // user: async () => ({ id: '…', name: '…' }),             // 내 서비스의 로그인
  // token: async () => '로그인 증표',                         // join 메시지에 실려 서버로 갑니다
});
