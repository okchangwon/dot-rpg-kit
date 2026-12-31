/* For a Pickle mini-app. python3 tools/pack.py pickle uses this file.
   As it is, the page works without a backend and saves stay on the device.
   If you added a backend (app.py), uncomment what you need. The contract is in docs/PLATFORM.md */
window.PLATFORM = P => ({
  base: 'pickle',
  // storage: P.store.http('api/save'),                                // save per person on your backend
  // multi: { friends: P.channel.http('api/room', { every: 500 }) },   // play with people you share the mini-app with
  // event: (name, data) => { },                                       // leaderboards and so on
});
