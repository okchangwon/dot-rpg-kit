// Types for story.js, so an editor can complete names and point out mistakes.
// Made by tools/ids.py from src/types.d.ts and the engine's own lists. Do not edit game/dot-rpg-kit.d.ts

/** Any other string is allowed too, because a story can define its own ids */
type Own = string & {};
type CharId = 'hero' | 'mage' | 'shop' | 'kid' | 'guard' | 'elder' | 'healer' | 'farmer' | 'smith' | 'noble' | 'rogue' | 'boy' | 'hero_red' | 'hero_black' | 'mage_ice' | 'witch' | 'girl' | 'fisher' | 'guard_blue' | 'sage' | 'innkeeper' | 'ranger' | 'priest' | 'hoodie' | 'hoodie_f' | 'uniform' | 'uniform_f' | 'suit' | 'suit_f' | 'clerk' | 'office_worker' | Own;
type MonsterId = 'slime' | 'slime_blue' | 'slime_red' | 'slime_gold' | 'bat' | 'bat_red' | 'mush' | 'mush_blue' | 'ghost' | 'ghost_dark' | 'boar' | 'boar_snow' | 'wolf' | 'wolf_dark' | 'skeleton' | 'skeleton_gold' | 'beetle' | 'beetle_red' | 'plant' | 'plant_poison' | 'goblin' | 'goblin_red' | 'spider' | 'spider_gold' | 'imp' | 'imp_ice' | 'golem' | 'golem_lava' | 'ent' | 'ent_dead' | 'dragon' | 'dragon_ice' | 'dummy' | 'dummy_red' | Own;
type ItemId = 'potion' | 'potion_big' | 'ether' | 'ether_big' | 'elixir' | 'antidote' | 'wine' | 'apple' | 'apple_green' | 'apple_gold' | 'bread' | 'cheese' | 'meat' | 'fish' | 'fish_red' | 'egg' | 'cake' | 'soup' | 'mushroom' | 'mushroom_blue' | 'herb' | 'carrot' | 'sword_wood' | 'sword' | 'sword_gold' | 'sword_ice' | 'sword_fire' | 'greatsword' | 'dagger' | 'spear' | 'axe' | 'hammer' | 'bow' | 'bow_short' | 'bow_long' | 'bow_wind' | 'staff_oak' | 'staff_moon' | 'scepter' | 'scepter_sun' | 'staff' | 'staff_fire' | 'wand' | 'quiver' | 'tome' | 'hat' | 'hood' | 'coat' | 'vestment' | 'robe_star' | 'shield' | 'shield_iron' | 'shield_gold' | 'helm' | 'crown' | 'armor' | 'armor_iron' | 'robe' | 'cape' | 'boots' | 'glove' | 'ring' | 'ring_blue' | 'amulet' | 'key' | 'key_iron' | 'key_red' | 'letter' | 'map' | 'scroll' | 'book_red' | 'book_blue' | 'lantern' | 'oil' | 'bell' | 'flute' | 'hourglass' | 'orb' | 'heart' | 'star' | 'bomb' | 'coin' | 'bag' | 'ruby' | 'sapphire' | 'emerald' | 'amethyst' | 'diamond' | 'ore' | 'ore_gold' | 'ingot' | 'ingot_gold' | 'wood' | 'feather' | 'feather_red' | 'bone' | 'fang' | 'shell' | 'jelly' | 'silk' | 'leaf' | 'dragon_scale' | 'pickaxe' | 'rod' | 'phone' | 'cup_noodle' | 'rice_ball' | 'energy_drink' | 'earphones' | 'id_card' | 'lighter' | 'flashlight' | Own;
type ObjectId = 'tree1' | 'tree_autumn1' | 'tree2' | 'tree_autumn2' | 'tree3' | 'tree_autumn3' | 'tree4' | 'tree_autumn4' | 'pine1' | 'blossom1' | 'pine_snow1' | 'pine2' | 'blossom2' | 'pine_snow2' | 'pine3' | 'blossom3' | 'pine_snow3' | 'dead_tree1' | 'dead_tree2' | 'palm1' | 'palm2' | 'cactus1' | 'cactus2' | 'bush1' | 'bush2' | 'bush3' | 'bush4' | 'bush_autumn' | 'bush_snow' | 'rock1' | 'rock2' | 'rock3' | 'rock_sand' | 'rock_ice' | 'rock_dark' | 'stump' | 'log' | 'crystal_blue' | 'crystal_pink' | 'crystal_green' | 'crystal_violet' | 'shroom_red' | 'shroom_blue' | 'reeds' | 'lily' | 'tall_grass' | 'flowers' | 'bones' | 'cottage_blue' | 'gable_blue' | 'cottage_red' | 'gable_red' | 'cottage_teal' | 'gable_teal' | 'cottage_violet' | 'gable_violet' | 'cottage_thatch' | 'shop' | 'inn' | 'smithy' | 'guild' | 'tower' | 'windmill' | 'tent_red' | 'tent_blue' | 'tent_straw' | 'lamp' | 'fence1' | 'fence2' | 'fence3' | 'fence_v' | 'barrel' | 'crate_apple' | 'crate_grain' | 'bench' | 'sign' | 'dummy' | 'post' | 'crop1' | 'crop2' | 'crop3' | 'fountain' | 'crate' | 'chest' | 'chest_open' | 'chest_red' | 'chest_red_open' | 'chest_blue' | 'chest_blue_open' | 'well' | 'statue' | 'stall_red' | 'stall_blue' | 'stall_teal' | 'cart' | 'haystack' | 'flag_red' | 'flag_blue' | 'campfire' | 'mailbox' | 'noticeboard' | 'anvil' | 'cauldron' | 'torch' | 'brazier' | 'pillar' | 'pillar_broken' | 'grave1' | 'grave2' | 'gate' | 'gate_open' | 'lever' | 'lever_on' | 'plate' | 'stairs_down' | 'stairs_up' | 'portal' | 'save_crystal' | 'altar' | 'coffin' | 'pot_red' | 'pot_blue' | 'pot_straw' | 'spikes' | 'cobweb' | 'bed_red' | 'bed_blue' | 'bed_teal' | 'table' | 'table_round' | 'chair' | 'stool' | 'bookshelf' | 'shelf_potion' | 'shelf_food' | 'dresser' | 'counter_wood' | 'counter_stone' | 'fireplace' | 'stove' | 'plant_pot' | 'rug_red' | 'rug_blue' | 'window_in' | 'painting' | 'weapon_rack' | 'longhouse' | 'townhouse_red' | 'townhouse_blue' | 'townhouse_teal' | 'stilt_house' | 'adobe_house' | 'dome_house' | 'warehouse' | 'barn' | 'lighthouse' | 'chapel' | 'round_hut' | 'mushroom_house' | 'igloo' | 'manor' | 'ruined_house' | 'cottage_snow' | 'gable_snow' | 'bed_low_blue' | 'bed_low_pink' | 'desk_pc' | 'desk_old' | 'chair_office' | 'fridge' | 'sink' | 'washer' | 'laundry_rack' | 'table_low' | 'hanger' | 'tv' | 'tv_old' | 'game_console' | 'backpack' | 'books_pile' | 'poster' | 'window_city' | 'door_flat' | 'shelf_store' | 'fridge_drinks' | 'street_light' | 'traffic_light' | 'vending' | 'phone_booth' | 'truck' | 'car_white' | 'taxi' | 'bus_stop' | 'utility_pole' | 'bicycle' | 'trash_bags' | 'parasol_table' | 'guard_rail' | 'store_24' | 'apartment' | 'flats_shop' | 'villa' | 'corner_shop' | 'sword_wall' | 'shield_wall' | 'armor_stand' | 'forge' | 'forge_cold' | 'quench_tub' | 'grindstone' | 'tool_wall' | 'coal_bin' | 'herb_rack' | 'alchemy_table' | 'key_board' | 'kegs' | 'sacks' | 'cloth_shelf' | 'candle_table' | Own;
type ThemeId = 'meadow' | 'forest' | 'autumn' | 'snow' | 'desert' | 'swamp' | 'volcano' | 'magic' | 'cave' | 'lava_cave' | 'ice_cave' | 'dungeon' | 'castle' | 'house' | 'room' | 'street' | 'weaponshop' | 'smithy' | 'inn' | 'apothecary' | 'store' | Own;
type TownId = 'river' | 'harbor' | 'hill' | 'market' | 'grove' | 'walled' | 'island' | 'ruins' | Own;
type StopId = 'bridge' | 'camp' | 'cart' | 'shrine' | 'ruins' | 'farm' | 'market' | 'graves' | 'mill' | 'watch' | Own;
type SkillId = 'fire' | 'lance' | 'ice' | 'snow' | 'bolt' | 'chain' | 'meteor' | 'quake' | 'leaf' | 'wind' | 'wave' | 'mist' | 'vortex' | 'drain' | 'holy' | 'spin' | 'dash' | 'edge' | 'flurry' | 'slam' | 'parry' | 'jabs' | 'rise' | 'kick' | 'palm' | 'focus' | 'rain' | 'pierce' | 'volley' | 'blink' | 'lull' | 'heal' | 'regen' | 'guard' | 'might' | 'haste' | Own;
type JobId = 'swordsman' | 'mage' | 'archer' | 'cleric' | Own;
type EffectId = 'slash' | 'slash_fire' | 'slash_dark' | 'claw' | 'hit' | 'fire' | 'explosion' | 'fire_pillar' | 'ice' | 'blizzard' | 'lightning' | 'heal' | 'holy' | 'dark' | 'poison' | 'water' | 'wind' | 'levelup' | 'buff' | 'debuff' | 'poof' | 'dust' | 'sparkle' | 'teleport' | 'ring' | 'leaves' | 'music' | 'hearts' | 'cast_fire' | 'cast_ice' | 'cast_volt' | 'cast_life' | 'cast_holy' | 'cast_dark' | 'cast_venom' | 'cast_sea' | 'cast_wind' | 'cast_earth' | 'cast_dream' | 'cast_ki' | 'fire_burst' | 'meteor' | 'ice_ring' | 'shatter' | 'snowstorm' | 'thunder' | 'spark' | 'arc' | 'quake' | 'tornado' | 'leaf_cut' | 'wave' | 'mist' | 'vortex' | 'soul' | 'bite' | 'judgement' | 'bloom' | 'spring_rain' | 'barrier' | 'barrier_loop' | 'guard' | 'roar' | 'haste' | 'spin' | 'cross' | 'cut' | 'slam' | 'parry' | 'riposte' | 'punch' | 'uppercut' | 'kick' | 'palm_hit' | 'focus' | 'arrowrain' | 'blink' | 'lullaby' | 'st_sleep' | 'st_freeze' | 'st_stun' | 'st_slow' | Own;
type EmoteId = '!' | '?' | '...' | '♥' | '♪' | 'zzz' | '💧' | '💢' | '💡' | '★' | '$' | Own;
type SoundId = 'select' | 'ok' | 'cancel' | 'swing' | 'flurry' | 'slam' | 'punch' | 'jabs' | 'palm' | 'arrows' | 'hit' | 'hurt' | 'kill' | 'coin' | 'item' | 'heal' | 'level' | 'quest' | 'door' | 'chest' | 'fire' | 'ice' | 'thunder' | 'boom' | 'jump' | 'alert' | 'save' | 'warp' | 'step' | 'page' | 'drink' | 'rock' | 'buzz' | 'horn' | 'type' | 'notice' | 'rewind' | 'splash' | 'gust' | 'quake' | 'meteor' | 'zap' | 'dark' | 'blink' | 'guard' | 'power' | 'lull' | Own;
type MusicId = 'town' | 'town_night' | 'field' | 'forest' | 'cave' | 'dark' | 'snow' | 'desert' | 'castle' | 'home' | 'battle' | 'boss' | 'city' | 'sad' | 'victory' | 'festival' | 'mystery' | Own;
/** Position in tiles from the top left: [x, y] */
type Pos = [x: number, y: number] | number[];
/** Area in tiles: [x, y, width, height] */
type Rect = [x: number, y: number, width: number, height: number] | number[];
type Face = 'up' | 'down' | 'left' | 'right' | Own;
type Side = 'north' | 'south' | 'west' | 'east' | Own;
type Lang = 'en' | 'ko' | 'ja' | 'zh' | Own;
type Weather = 'none' | 'petal' | 'leaf' | 'rain' | 'snow' | 'fog' | 'ash' | 'spark' | Own;
type Look = 'light' | 'screen' | 'sleep' | 'rewind' | 'circle' | 'door' | Own;
/** Plain text, or one text for each language: { en: 'Hello', ja: 'こんにちは' } */
type Words = string | { [lang: string]: string };
type Lines = Words | Words[] | { [lang: string]: string | string[] };
type WordList = Words[] | { [lang: string]: string[] };
type When = (g: Game) => any;
/** [template, color, second color] */
type Icon = any[];

interface StatBonus { atk?: number; mat?: number; def?: number; spd?: number; crit?: number; maxhp?: number; maxmp?: number }
interface Reward { gold?: number; exp?: number; items?: { [item: string]: number }; skill?: SkillId }

/** The commands for events. Put await in front of the ones that take time */
interface Game {
  /** Dialogue. An array makes several pages, null is narration */
  say(who: CharId | 'hero' | null | object, text: Lines): Promise<any>;
  /** Choices. Gives back the number picked, starting at 0 */
  ask(question: Lines, options: WordList, who?: CharId | 'hero' | null): Promise<number>;
  give(item: ItemId, count?: number, quiet?: boolean): Promise<void>;
  take(item: ItemId, count?: number): boolean;
  has(item: ItemId, count?: number): boolean;
  count(item: ItemId): number;
  /** A negative number takes gold away, and gives false when there isn't enough */
  gold(amount: number): boolean;
  exp(amount: number): any;
  learn(skill: SkillId): any;
  /** Changes the class. Without an id, or with a list, the player chooses. Gives back the id */
  job(id?: JobId | JobId[] | null, o?: { sprite?: CharId | false; keep?: boolean; title?: Words; ok?: Words; cancel?: boolean; quiet?: boolean }): Promise<string | null>;
  isJob(id?: JobId): boolean;
  /** The step of a quest: 0 before it starts, 99 when done. With a number, starts it or moves it there */
  quest(id: string, step?: number): number;
  /** Finishes the quest and gives its reward, if need and kill are met. Otherwise false */
  questDone(id: string): Promise<boolean>;
  kills(monster: MonsterId): number;
  /** Gives what is written in STORY.online.grants */
  grant(id: string): Promise<any>;
  set(name: string, value?: any): void;
  flag(name: string): any;
  add(name: string, by?: number): number;
  move(who: string | object, to: Pos, o?: { speed?: number; by?: boolean; face?: Face }): Promise<any>;
  face(who: string | object, to: Face | object): void;
  place(who: string | object, at: Pos, face?: Face): void;
  hide(who: string | object): void;
  show(who: string | object): void;
  spawn(person: Person): any;
  remove(who: string | object): void;
  emote(who: string | object, emote: EmoteId, seconds?: number): Promise<any>;
  jump(who: string | object, height?: number): Promise<any>;
  /** Changes how someone looks */
  sprite(who: string, sprite?: CharId): any;
  /** An effect on someone, or at a place */
  fx(effect: EffectId, at: string | object | Pos): Promise<any>;
  sound(id: SoundId): void;
  music(id: MusicId | null): void;
  shake(power?: number, seconds?: number): Promise<any>;
  /** true goes dark, false comes back */
  fade(dark: boolean, seconds?: number, color?: string): Promise<any>;
  /** Looks at a place or a person. null goes back to the hero */
  camera(at: Pos | string | null, seconds?: number): Promise<any>;
  wait(seconds: number): Promise<any>;
  warp(map: string, at: Pos, face?: Face): Promise<any>;
  /** Moves between worlds. Without a map it covers the screen and clears again */
  cross(look?: Look, map?: string | null, at?: Pos, face?: Face, o?: { during?: (g: Game) => any; sec?: number }): Promise<any>;
  /** A window only the hero can see */
  notice(title: Words, lines?: Lines): Promise<any>;
  battle(list: Foe[] | any[], o?: { music?: MusicId | false; id?: string }): Promise<boolean>;
  shop(goods: Goods, o?: { name?: Words; line?: Words; who?: string }): Promise<any>;
  forge(o: Forge & { who?: string; name?: Words; line?: Words }): Promise<any>;
  inn(o?: { price?: number; who?: string; bed?: Pos; hour?: number | null; save?: boolean; say?: { [line: string]: Lines }; onNight?: (g: Game) => any }): Promise<boolean>;
  /** A yard where every skill is ready and MP never runs out */
  practice(map: string, at: Pos, face?: Face, skills?: SkillId[]): Promise<any>;
  skillSlots(skills: SkillId[]): void;
  /** Sets the time of day, 0 to 24. Without a number, tells it */
  hour(): number;
  hour(hour: number): void;
  flow(on: boolean): void;
  weather(weather: Weather | null): void;
  heal(hp?: number, mp?: number): void;
  save(): Promise<any>;
  stat(name: string): number;
  title(text: Words): Promise<any>;
  /** The ending screen */
  end(text: Words): Promise<any>;
  objSwap(obj: any, id: ObjectId): void;
  objRemove(obj: any): void;
  squash(who: string | object, amount?: number): void;
  slow(seconds: number): void;
  /** Tells the platform something happened */
  event(name: string, data?: any): void;
  readonly state: any;
  readonly hero: any;
  readonly map: string;
  /** A short message at the top of the screen */
  toast(text: Words, icon?: any): void;
  /** The text in the language being played */
  t(text: Words): string;
  readonly lang: Lang; readonly online: any;
  friends: any; chat: any; act: any; hurt: any;
}

/** [monster, [x, y], { hp, lv }] */
type Foe = [type: MonsterId, at: Pos, o?: { hp?: number; lv?: number; id?: string }];
type Goods = (ItemId | { id: ItemId; price?: number })[] | any[];
interface Forge {
  make?: { id: ItemId; need?: { [item: string]: number }; gold?: number; count?: number }[] | null;
  upgrade?: { max?: number; need?: { [item: string]: number }[]; gold?: number[] | number; only?: string[] } | null;
}

interface Person {
  /** The name events use. Also the face shown, when it is a built-in character. Left out, it is the same as sprite */
  id?: string;
  sprite?: CharId; name?: Words; at: Pos; face?: Face;
  /** Walks around within this many tiles */
  wander?: number;
  fixed?: boolean;
  when?: When;
  talk?: (g: Game, more?: any) => any;
}
interface MonsterSpot {
  type: MonsterId; at: Pos; count?: number;
  /** How far they wander, in tiles */
  range?: number;
  /** Fits it to a hero of this level: HP, attack, defense, experience, gold */
  lv?: number;
  /** Only its HP. Wins over lv */
  hp?: number;
  /** Seconds until it comes back. 0 for never */
  respawn?: number;
  once?: boolean; id?: string; sight?: number; when?: When; onKill?: (g: Game) => any;
}
interface StoryEvent {
  /** Needed with once, so saves still match */
  id?: string;
  /** Starts when stepped on */
  rect?: Rect;
  /** Starts with the button, next to this place */
  at?: Pos;
  on?: 'touch' | 'action' | Own; r?: number;
  obj?: ObjectId | null | ((g: Game) => any); label?: Words; once?: boolean; when?: When;
  run: (g: Game, obj?: any) => any;
}
interface Exit { rect: Rect; to: string; at: Pos; face?: Face; when?: When;  }
interface StoryMap {
  name?: Words;
  /** From K.autoTown, K.autoMap, K.autoRoad, or drawn in the map editor */
  layout?: Layout | string;
  npcs?: Person[]; monsters?: MonsterSpot[]; events?: StoryEvent[]; exits?: Exit[];
  chests?: { at: Pos; item?: ItemId; count?: number; gold?: number; need?: ItemId; id?: string; obj?: ObjectId; when?: When; run?: (g: Game) => any }[];
  signs?: { at: Pos; obj?: ObjectId; text: Lines; when?: When }[];
  music?: MusicId | null; weather?: Weather | null;
  /** What the hero wears here */
  outfit?: CharId;
  /** How strong the hero is by now. Only the checker reads it */
  level?: number;
  onEnter?: (g: Game) => any;
  /** Made by K.indoor */
  trade?: any;
}
interface Layout {
  size: Pos; base?: string; grid?: string[]; objects?: any[]; features?: any[];
  light?: string | null; weather?: string | null; music?: string | null;
  /** Where you come in, and where you leave */
  entry?: Pos; exit?: Pos;
  /** Open places with room around them, in no particular order */
  spots?: Pos[];
  gates?: { [side: string]: Gate };
  [more: string]: any;
}
interface Gate { rect: Rect; at: Pos; face?: Face }
/** What K.autoTown, K.autoMap and K.autoRoad give back: everything is filled in */
interface MadeLayout extends Layout {
  entry: Pos; exit: Pos; spots: Pos[]; gates: { [side: string]: Gate };
  /** Towns: in front of each house */
  doors: { id: string; at: Pos; [more: string]: any }[];
  landmark: { id: string; at: Pos; [more: string]: any };
  /** Roads: where to put people, in order from the entry */
  stops: { id: string; at: Pos; [more: string]: any }[];
  /** The quiet end of a fork */
  nook: Pos; sign: Pos;
  /** Rooms: bed, desk, keeper, counter and so on */
  places: { [name: string]: any };
}
/** A person, an event, a chest or a map by id, 'map:id' when two share a name, or a spot on a map */
type Goal = string | { map: string; at?: Pos; npc?: string; event?: string } | ((g: Game) => any) | null;
interface Quest { name: Words; steps: WordList;
  /** Who asks for it: a ! over their head until it starts. when says from what time */
  from?: Goal; when?: When;
  /** Where to go, one for each step, or one for all of them. An arrow points there */
  to?: Goal | Goal[];
  /** Who to tell once everything is done: a ? over their head. Left out, it is from */
  back?: Goal;
  /** The quest that carries the story: gold, listed first and followed by itself. The others turn blue */ main?: boolean; /** Keeps the reward a surprise */ secret?: boolean;
  need?: { [item: string]: number }; kill?: { [monster: string]: number }; reward?: Reward; [more: string]: any }
interface Item extends StatBonus {
  name: Words; icon?: Icon; kind?: 'use' | 'equip' | 'etc' | 'key' | Own; slot?: string; price?: number; desc?: Words;
  /** Kind of weapon, for classes and needWeapon */
  arms?: 'sword' | 'staff' | 'bow' | 'fist' | Own; heavy?: boolean; jobs?: JobId[]; attack?: Attack;
  use?: { hp?: number; mp?: number; maxhp?: number; maxmp?: number; bomb?: number };
  [more: string]: any;
}
/** The basic attack. Without shot the hero swings */
interface Attack { shot?: 'arrow' | 'spark' | 'halo' | 'fireball' | 'icelance' | 'leafblade' | 'swordwave' | 'palm' | Own | null; stat?: string; pow?: number; range?: number; speed?: number; reach?: number; push?: number; rate?: number; mp?: number; pierce?: boolean; count?: number; fan?: number; label?: Words; sound?: string; hit?: EffectId; look?: 'sword' | 'bow' | 'staff' | 'none' }
interface Job {
  name?: Words; desc?: Words; sprite?: CharId;
  /** Start from another built-in class */
  from?: JobId;
  /** Stats at level 1, and what each level adds */
  base?: { [stat: string]: number }; grow?: { [stat: string]: number };
  /** { level: [skills] } */
  learn?: { [level: number]: SkillId[] | SkillId };
  /** Kinds of gear it can hold. null for anything */
  arms?: ('sword' | 'staff' | 'bow' | 'fist' | Own)[] | null;
  /** false: can't wear items marked heavy */
  heavy?: boolean;
  /** Given once, the first time */
  items?: { [item: string]: number }; equip?: { [slot: string]: ItemId };
  attack?: Attack;
}
interface System {
  /** The basic attack of a game without classes */
  attack?: Attack;
  jobs?: { /** false: anyone can wear anything */ wear?: boolean; /** false: a new class keeps the old skills */ forget?: boolean };
  slots?: { [id: string]: Words }; stats?: { [id: string]: { name?: Words; base?: number; grow?: number; hide?: boolean; unit?: string } | null };
  quest?: { /** lost: only after nothing has changed for a while */ guide?: 'always' | 'lost' | 'off'; lost?: number; marks?: boolean; count?: boolean; rewards?: boolean };
  theme?: { skin?: 'wood' | 'parchment' | 'stone' | 'tome' | 'plain' | Own; [color: string]: any };
  text?: { [word: string]: Words };
  bag?: { view?: 'grid' | 'list' | Own; filter?: boolean }; equip?: { view?: 'doll' | 'list' | Own }; shop?: { view?: 'grid' | 'list' | Own; sellRate?: number };
  hud?: { face?: boolean; level?: boolean; mp?: boolean; gold?: boolean; /** 1.2M instead of 1234567 */ short?: boolean; quest?: boolean; extra?: ((g: Game) => any) | null };
  formula?: { damage?: (atk: number, def: number, o: any) => number; exp?: (lv: number) => number; levelUp?: (G: any, g: Game) => any };
  save?: { mode?: 'manual' | 'auto' | 'live' | 'none' | Own; slots?: number; auto?: boolean; every?: number; export?: boolean; store?: any; version?: number; [more: string]: any };
  /** Swordplay needs a sword, archery a bow, martial arts empty hands */
  needWeapon?: boolean;
  net?: { modes?: string[] | null; url?: string }; menu?: any[]; settings?: any[]; screens?: { [id: string]: (box: HTMLElement, g: Game) => any };
  /** Strength of the animation, 0 to 1.5 */
  motion?: number;
  /** Skill buttons around the attack button, 1 to 4 */
  skillSlots?: number;
}
interface Story {
  /** Saves are kept under this name. Don't change it later */
  id: string;
  languages?: Lang[]; askLanguage?: boolean;
  /** Names to keep in the packed game although the story never writes them out */
  keep?: string[];
  /** Translations kept in a table: { en: { '안녕': 'Hello' } }. The left side is the text exactly as it is written in the story */
  words?: { [lang: string]: { [text: string]: string } };
  title: Words;
  start: { map: string; at: Pos; face?: Face; hour?: number };
  /** Changes to the built-in classes, and new ones. null takes one out */
  jobs?: { [id: string]: Job | null };
  hero?: StatBonus & { /** Starts as this class */ job?: JobId; sprite?: CharId; name?: Words; hp?: number; mp?: number; gold?: number; items?: { [item: string]: number }; equip?: { [slot: string]: ItemId }; skills?: SkillId[]; stats?: { [stat: string]: number }; luck?: number };
  maps: { [id: string]: StoryMap };
  quests?: { [id: string]: Quest };
  items?: { [id: string]: Item };
  /** New characters by recoloring */
  chars?: { [id: string]: { base: CharId; name?: Words; role?: Words; hair?: any[]; cloth?: any[]; trim?: any[]; [more: string]: any } };
  skills?: { [id: string]: { name?: Words; mp?: number; pow?: number; desc?: Words; icon?: Icon;
    /** Seconds before it can be used again. Left out, it fits the effect. 0 for none */
    cool?: number;
    kind?: 'magic' | 'sword' | 'fist' | 'bow' | 'aid' | Own;
    /** Seconds of chanting first. A hit breaks it */
    chant?: number; [part: string]: any } };
  music?: { [id: string]: any };
  system?: System;
  online?: { grants?: { [id: string]: any }; shops?: any[]; battles?: { [id: string]: any }; warps?: any[]; [more: string]: any };
  /** Once, when a new game begins */
  onStart?: (g: Game) => any;
  onKill?: (g: Game, monster: string) => any;
  /** Instead of the usual defeat */
  onDown?: (g: Game) => any;
}

interface MapOptions { from?: Side; to?: Side; path?: 'winding' | 'fork' | 'loop' | 'lake' | 'switchback' | Own; era?: 'now' | 'past' | Own; without?: ObjectId[]; add?: any[]; objects?: any; floor?: string; wall?: string; [more: string]: any }
interface Kit {
  version: string;
  /** A town. Use each kind once in a game. Width and height 0 pick a fitting size */
  autoTown(kind: TownId, width: number, height: number, number: number, o?: { look?: ThemeId; landmark?: ObjectId; roofs?: ObjectId[]; flip?: boolean; [more: string]: any }): MadeLayout;
  /** A wild map, a room or a street */
  autoMap(theme: ThemeId, width?: number, height?: number, number?: number, o?: MapOptions | null): MadeLayout;
  /** The way between two places, with something to see */
  autoRoad(theme: ThemeId, width: number, height: number, number: number, o?: { from?: Side; to?: Side; stops?: StopId[] | number | any; [more: string]: any }): MadeLayout;
  /** Joins two maps: K.gate(home.gates.south, 'wood', wood.gates.north) */
  gate(here: Gate, map: string, there: { at: Pos; face?: Face; rect?: Rect }, o?: any): Exit;
  /** A shop, smithy or inn to walk into */
  indoor(kind: 'weaponshop' | 'smithy' | 'inn' | 'apothecary' | 'store' | Own, o?: {
    /** Where the door leads: [map, [x, y], face] */
    out?: any[]; name?: Words; number?: number; size?: Pos; layout?: Layout;
    without?: ObjectId[]; add?: any[]; objects?: any; floor?: string; wall?: string; light?: string; music?: MusicId;
    keeper?: Partial<Person> | null; say?: { [line: string]: Lines }; label?: { [line: string]: Words };
    goods?: Goods | null; forge?: Forge | null; inn?: { price?: number; [more: string]: any } | null;
    more?: { label: Words; when?: When; run: (g: Game) => any }[];
    talk?: (g: Game, t: { goods(): Promise<any>; forge(): Promise<any>; inn(): Promise<any>; serve(): Promise<any> }) => any;
    npcs?: Person[]; events?: StoryEvent[]; chests?: any[]; signs?: any[]; monsters?: MonsterSpot[]; exits?: Exit[];
  }): StoryMap & { layout: MadeLayout };
  addLanguage(id: string, words: { [english: string]: string }, name?: string): void;
  defItem(id: string, name: Words, icon: Icon, o: any): any;
  defMon(id: string, name: Words, o: any): any;
  MAPS: { [id: string]: any }; tour: { [theme: string]: MadeLayout };
  MON: { [id: string]: any }; ITEM: { [id: string]: any }; CHARS: { [id: string]: any }; OBJ: { [id: string]: any }; SKILL: { [id: string]: any }; JOB: { [id: string]: any }; THEME: { [id: string]: any };
  g: Game;
  TOWN: { [id: string]: any }; STOP: { [id: string]: any }; CROSS: { [id: string]: any }; TRADE: { [id: string]: any }; TER: { [id: string]: any }; FXD: { [id: string]: any }; EMO: { [id: string]: any }; BGM: { [id: string]: any }; SFX: { [id: string]: any }; RAMP: { [id: string]: any }; SKINS: { [id: string]: any }; INST: { [id: string]: any };
  RULE: any; SYS: any; SAVE: any; NET: any; STORES: any; CHANNEL: any; LINK: any; HOSTS: any; FEEL: any; ui: any; platform: any; GameMap: any;
  lang: Lang; t(text: Words): string; setLang(lang: Lang): void; setSystem(o: System): void; setPlatform(p: any): void;
  defObj(...a: any[]): any; who(id: string): any; el(...a: any[]): HTMLElement; icon(...a: any[]): HTMLElement; squash(...a: any[]): void; atlas(...a: any[]): any; actors(): any[];
  start(story: Story, saved?: any): void; mount(...a: any[]): void; bakeWorld(...a: any[]): any; saveWorld(...a: any[]): any; check(): any; checkText(r?: any): string; boot(root: HTMLElement): Promise<any>; tourMaps: any; overview: any; tryScenes: any; story(): Story;
}
interface Window { STORY: (K: Kit) => Story; KIT: Kit; PLATFORM: any }
