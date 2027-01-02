/// <reference path="../game/dot-rpg-kit.d.ts" />
/** Puts the game in an element and starts it. A page can hold one game */
export function boot(root: HTMLElement, story: (K: Kit) => Story, platform?: any): Promise<Kit>;
