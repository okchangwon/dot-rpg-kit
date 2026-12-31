/* An example for a server you run yourself. python3 tools/pack.py server uses this file.
   Build the server with anything you like. The contract is in docs/PLATFORM.md and a working example is in examples/server */
window.PLATFORM = P => ({
  base: 'local',
  multi: { world: P.link.socket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host, { name: { en: 'Enter the online world', ko: '온라인 세계에 들어가기' } }) },
  // user: async () => ({ id: '…', name: '…' }),   // the login of your service
  // token: async () => 'login token',             // sent to the server in the join message
});
