/* For a space in Meta's Muse app. python3 tools/pack.py muse uses this file.
   As it is, the game is a static page: no requests, and saves stay in the browser storage of that device.

   A space that stores data can only reach it through the actions it declares. To use them, ask Muse to
   declare the two actions described in docs/PLATFORM.md, then uncomment the parts you need and
   replace callAction with whatever Muse generated for calling an action. */
// const callAction = (name, input) => { ... };                        // returns a Promise of the action's result
window.PLATFORM = P => ({
  base: 'muse',
  // storage: P.store.call(input => callAction('save', input)),                                  // saves in the space's database
  // multi: { friends: P.channel.call(input => callAction('room', input), { every: 1000 }) },    // co-op through the database
});
