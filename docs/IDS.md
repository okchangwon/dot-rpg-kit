# Built-in names

<!-- Made by tools/ids.py. Do not edit -->

Every id a story can use, with its English and Korean name. To see the pictures, open the **Assets** tab of `kit.html`. Names not on this list do not exist, unless you add them in `STORY.items`, `STORY.chars`, `STORY.skills` or `STORY.music`.

## Characters (`sprite`)

Any of these can be the hero or a person on a map. The name is used when you do not give one.

`hero` Raon (라온), `mage` Seren (세렌), `shop` Bori (보리), `kid` Tori (토리), `guard` Doyun (도윤), `elder` Hanul (한울), `healer` Daon (다온), `farmer` Isak (이삭), `smith` Gangcheol (강철), `noble` Sua (수아), `rogue` Harin (하린), `boy` Danu (단우), `hero_red` Raon (red outfit) (라온 (붉은 옷)), `hero_black` Raon (night outfit) (라온 (밤 옷)), `mage_ice` Seren (ice) (세렌 (얼음)), `witch` Forest witch (숲의 마녀), `girl` Haru (하루), `fisher` Mulgyeol (물결), `guard_blue` Eunho (은호), `sage` Hyeonja (현자), `innkeeper` Yeoul (여울), `ranger` Sol (솔), `priest` Dawn (새벽), `hoodie` Jiho (지호), `hoodie_f` Yuna (유나), `uniform` Siwoo (시우), `uniform_f` Arin (아린), `suit` Dohyeon (도현), `suit_f` Jimin (지민), `clerk` 서기, `office_worker` Mr. Bae (배 과장), `bishop` 옛 대주교, `teo` 테오, `hagen` 하겐, `viola` 비올라, `tobias` 토비아스, `nadir` 나디르, `nora` 노라, `nora_h` 두건 쓴 여자, `osric` 오스릭, `balta` 발타, `isolde` 이졸데, `kasim` 카심, `roderic` 로데릭, `bastien` 바스티앙, `urmus` 우르무스, `aurel` 아우렐, `montero` 몬테로, `magda` 마그다, `lia` 리아, `yorn` 요른, `ben` 벤, `conrad` 콘라드, `gunter` 군터, `hilde` 힐데, `bart` 바르트, `ivon` 이본, `dorn` 도른, `anna` 안나, `fin` 핀, `marko` 마르코, `niko` 니코, `samil` 사밀, `yusuf` 유수프, `actor` 배우, `soldier` 병사, `cavalry` 기병, `knight` 성전기사, `monk` 수사, `nun` 수녀, `desert` 부족 사람, `merchant` 상인, `crone` 할멈, `docker` 하역꾼, `captain` 재의 선장, `lady` 부인, `granny` 노파, `oldman` 노인, `ashman` 재병, `bellman` 종지기

## Monsters (`type`)

From easy to hard. A level 1 hero has 30 HP and about 4 attack plus a weapon. Damage is roughly attack minus half of the defense.

| id | Name | HP | Attack | Defense | Moves | Drops |
|---|---|---|---|---|---|---|
| `dummy` | Training dummy (훈련용 허수아비) | 300 | 0 | 0 | still |  |
| `slime_gold` | Golden Slime (황금 슬라임) | 8 | 3 | 6 | flee | coin |
| `slime` | Green Slime (풀 슬라임) | 10 | 4 | 0 | hop | jelly |
| `bat` | Cave Bat (동굴 박쥐) | 8 | 5 | 0 | fly | fang |
| `b1` | 박쥐 | 10 | 5 | 0 | fly |  |
| `slime_blue` | Water Slime (물 슬라임) | 14 | 5 | 1 | hop | jelly, potion |
| `mush` | Cap Shroom (갓버섯) | 14 | 5 | 1 | shoot:spore | mushroom |
| `ghost` | White Ghost (흰 유령) | 16 | 7 | 0 | fly | ether |
| `w1` | 잿늑대 | 20 | 6 | 0 | chase | potion |
| `beetle` | Horned Beetle (투구벌레) | 18 | 7 | 6 | charge | shell |
| `spider` | Forest Spider (숲거미) | 16 | 8 | 1 | chase | silk |
| `mush_blue` | Blue Cap Shroom (파란 갓버섯) | 20 | 7 | 2 | shoot:spore | mushroom_blue |
| `bat_red` | Vampire Bat (흡혈 박쥐) | 16 | 9 | 1 | fly | fang |
| `slime_red` | Fire Slime (불 슬라임) | 20 | 8 | 1 | hop | ruby |
| `goblin` | Goblin (고블린) | 22 | 8 | 2 | chase | bread |
| `wolf` | Gray Wolf (회색 늑대) | 20 | 9 | 1 | chase | fang |
| `plant` | Snapper Plant (덥석풀) | 22 | 9 | 1 | root | herb |
| `boar` | Boar (멧돼지) | 26 | 8 | 2 | charge | meat |
| `s1` | 갱도 거미 | 26 | 8 | 1 | chase | potion |
| `skeleton` | Skeleton (해골 병사) | 24 | 9 | 3 | chase | bone |
| `imp` | Imp (꼬마 악마) | 22 | 10 | 1 | shoot:fire | ruby |
| `ghost_dark` | Shade Ghost (그늘 유령) | 26 | 11 | 1 | fly | ether |
| `spider_gold` | Striped Spider (줄무늬 거미) | 26 | 11 | 2 | shoot:web | silk |
| `imp_ice` | Frost Imp (서리 악마) | 26 | 11 | 2 | shoot:ice | sapphire |
| `k1` | 바위 딱정벌레 | 34 | 9 | 3 | charge | potion |
| `beetle_red` | Lava Beetle (용암벌레) | 30 | 11 | 8 | charge | shell |
| `boar_snow` | Snow Boar (눈멧돼지) | 34 | 10 | 3 | charge | meat |
| `plant_poison` | Poison Snapper (독 덥석풀) | 30 | 12 | 2 | root:poison | herb |
| `wolf_dark` | Shadow Wolf (그림자 늑대) | 32 | 13 | 2 | chase | fang |
| `b2` | 창고 박쥐 | 40 | 12 | 1 | fly | potion |
| `skeleton_gold` | Golden Skeleton (황금 해골) | 44 | 14 | 5 | chase | bone, key |
| `goblin_red` | Goblin Chief (고블린 대장) | 48 | 13 | 4 | chase | bread, sapphire |
| `c2` | 집게 | 56 | 13 | 5 | chase | potion |
| `g2` | 하역 경비 | 62 | 14 | 3 | chase | potion |
| `g2b` | 왕의 부하 | 60 | 15 | 3 | chase |  |
| `a2` | 재병 | 74 | 15 | 4 | chase |  |
| `wolfking` | 잿늑대 우두머리 | 130 | 9 | 1 | charge |  |
| `r3` | 재 궁수 | 76 | 18 | 2 | shoot:fire |  |
| `g3` | 촛불 망령 | 78 | 18 | 1 | shoot:fire | potion_big, ether |
| `h3` | 굶주린 멧돼지 | 84 | 17 | 3 | charge | potion_big, ether |
| `d3` | 뼈 사냥개 | 92 | 19 | 3 | chase | potion_big, ether |
| `a3` | 재병 | 100 | 20 | 5 | chase |  |
| `osric_d` | 오스릭 | 400 | 5 | 2 | charge |  |
| `dummy_red` | Sparring dummy (맞서는 허수아비) | 300 | 7 | 0 | root |  |
| `g4` | 유리 거미 | 98 | 22 | 3 | shoot:web | potion_big, ether_big |
| `viola_d` | 비올라 | 170 | 13 | 3 | charge |  |
| `s4` | 사막 전갈 | 104 | 23 | 8 | charge | potion_big, ether_big |
| `n3` | 성전기사 | 120 | 20 | 7 | chase | potion_big, ether |
| `a4` | 재가 된 마을 사람 | 118 | 23 | 4 | chase |  |
| `r5` | 왕국 궁수 | 112 | 27 | 3 | shoot:leaf | potion_big, ether_big |
| `i5` | 고드름 요정 | 116 | 27 | 3 | shoot:ice | potion_big, ether_big |
| `k4` | 석공의 망자 | 126 | 25 | 7 | chase | potion_big, ether_big |
| `w5` | 서리 늑대 | 130 | 28 | 4 | chase | potion_big, ether_big |
| `c5` | 왕국 기병 | 150 | 29 | 7 | charge | potion_big, ether_big |
| `r6` | 재 궁수 | 140 | 32 | 4 | shoot:fire |  |
| `l5` | 왕국 창병 | 156 | 29 | 9 | chase | potion_big, ether_big |
| `g6` | 재 망령 | 150 | 32 | 3 | shoot:fire | potion_big, ether_big |
| `w6` | 재늑대 | 160 | 33 | 5 | chase | potion_big, ether_big |
| `o5` | 근위병 | 176 | 31 | 10 | chase | potion_big, ether_big |
| `a6` | 재병 | 176 | 34 | 8 | chase |  |
| `worm` | 모래벌레 | 520 | 26 | 5 | root:poison |  |
| `nora_d` | 노라 | 99999 | 1 | 0 | flee |  |
| `golem` | Moss Golem (이끼 골렘) **boss** | 120 | 14 | 5 | boss:rock | sapphire |
| `ent` | Thornwood King (가시숲 왕) **boss** | 150 | 13 | 3 | boss:leaf | emerald |
| `statue` | 은광의 파수 석상 **boss** | 260 | 11 | 4 | boss:rock |  |
| `ent_dead` | Withered King (메마른 왕) **boss** | 220 | 18 | 4 | boss:leaf | ruby |
| `golem_lava` | Lava Golem (용암 골렘) **boss** | 200 | 20 | 8 | boss:fire | ruby |
| `dragon` | Sunset Wyvern (노을 비룡) **boss** | 280 | 22 | 7 | boss:fire | dragon_scale |
| `dragon_ice` | Frost Wyvern (서리 비룡) **boss** | 280 | 22 | 7 | boss:ice | dragon_scale |
| `marko` | 갈고리 마르코 **boss** | 460 | 16 | 4 | boss:rock |  |
| `captain` | 재의 선장 **boss** | 680 | 18 | 5 | boss:bolt |  |
| `bishop` | 뼈 대주교 **boss** | 960 | 21 | 5 | boss:fire |  |
| `montero` | 성전기사단장 몬테로 **boss** | 960 | 23 | 8 | boss:bolt |  |
| `kasim` | 마도사 카심 **boss** | 1180 | 25 | 7 | boss:fire |  |
| `urmus1` | 마왕 우르무스 **boss** | 950 | 36 | 9 | boss:fire |  |
| `urmus2` | 마왕 우르무스 **boss** | 1300 | 37 | 10 | boss:bolt |  |
| `bast2` | 회색 장갑 바스티앙 **boss** | 1900 | 31 | 8 | boss:bolt |  |
| `roderic` | 기사왕 로데릭 **boss** | 1900 | 34 | 11 | boss:bolt |  |
| `keeper` | 솥지기 **boss** | 2000 | 36 | 10 | boss:fire |  |
| `urmus3` | 우름의 이장 **boss** | 2100 | 40 | 10 | boss:fire |  |
| `frost` | 서리용 **boss** | 2300 | 42 | 10 | boss:ice |  |
| `bast1` | 왕의 그림자 바스티앙 **boss** | 9999 | 18 | 6 | boss:bolt |  |

## Items

**Used once**: `potion` Potion (회복 물약) hp+20 12G, `potion_big` Large Potion (큰 회복 물약) hp+60 40G, `ether` Ether (마나 물약) mp+15 18G, `ether_big` Large Ether (큰 마나 물약) mp+40 55G, `elixir` Elixir (엘릭서) hp+999 mp+999 300G, `antidote` Antidote (해독제) hp+8 10G, `wine` Wine (포도주) hp+5 mp+5 20G, `apple` Apple (사과) hp+6 3G, `apple_green` Green Apple (풋사과) hp+5 3G, `apple_gold` Golden Apple (황금 사과) hp+100 200G, `bread` Bread (빵) hp+12 6G, `cheese` Cheese (치즈) hp+14 9G, `meat` Meat (고기) hp+25 14G, `fish` Fish (물고기) hp+15 8G, `fish_red` Red Fish (붉은 물고기) hp+22 16G, `egg` Egg (달걀) hp+7 4G, `cake` Strawberry Cake (딸기 케이크) hp+40 mp+10 45G, `soup` Pumpkin Soup (호박 수프) hp+30 18G, `herb` Herb (약초) hp+8 5G, `carrot` Carrot (당근) hp+5 3G, `heart` Life Shard (생명의 조각) maxhp+10 hp+999 500G, `star` Star Shard (별 조각) maxmp+5 mp+999 500G, `bomb` Bomb (폭탄) bomb+30 25G, `cup_noodle` Cup Noodles (컵라면) hp+25 12G, `rice_ball` Rice Triangle (삼각김밥) hp+18 9G, `energy_drink` Energy Drink (에너지 음료) mp+20 20G, `stew` 비올라의 스튜 bomb+140, `holy_water` 성수 hp+70 mp+10 60G, `sausage` 수사의 소시지 hp+90 50G, `salt_water` 소금우물의 물 hp+130 90G, `honey` 비축분 꿀단지 hp+180 mp+30 150G, `army_bread` 군대빵 hp+110 40G, `star_herb` 별꽃 약 hp+999 mp+999 300G

**Worn**: `sword_wood` Wooden Sword (나무 검) weapon atk+2 15G, `sword` Iron Sword (철검) weapon atk+5 80G, `sword_gold` Golden Sword (황금 검) weapon atk+9 260G, `sword_ice` Frost Sword (서리 검) weapon atk+13 520G, `sword_fire` Flame Sword (불꽃 검) weapon atk+17 800G, `greatsword` Greatsword (대검) weapon atk+11 380G, `dagger` Dagger (단검) weapon atk+3 35G, `spear` Spear (창) weapon atk+7 140G, `axe` Axe (도끼) weapon atk+8 170G, `hammer` Hammer (망치) weapon atk+9 210G, `bow` Bow (활) weapon atk+6 120G, `bow_short` Short Bow (짧은 활) weapon atk+2 15G, `bow_long` Longbow (긴 활) weapon atk+10 320G, `bow_wind` Gale Bow (질풍의 활) weapon atk+15 spd+4 780G, `staff_oak` Apprentice Staff (견습 지팡이) weapon atk+1 mat+2 15G, `staff_moon` Moon Staff (달의 지팡이) weapon atk+4 mat+14 820G, `scepter` Silver Scepter (은빛 홀) weapon atk+3 def+2 mat+6 270G, `scepter_sun` Sun Scepter (태양의 홀) weapon atk+4 def+4 mat+11 790G, `staff` Wooden Staff (나무 지팡이) weapon atk+3 mat+4 110G, `staff_fire` Flame Staff (불꽃 지팡이) weapon atk+4 mat+9 380G, `wand` Star Wand (별 지팡이) weapon atk+2 mat+7 260G, `quiver` 총독의 옛 화살통 acc atk+4 260G, `tome` Spellbook (마법서) shield mat+1 maxmp+8 150G, `hat` Wizard Hat (마법사 모자) head def+1 mat+1 130G, `hood` Ranger Hood (사냥꾼 두건) head def+1 crit+4 130G, `coat` Ranger Coat (사냥꾼 외투) body def+4 spd+5 260G, `vestment` Vestment (법의) body def+5 mat+1 300G, `robe_star` Star Robe (별의 로브) body def+5 mat+5 660G, `shield` Wooden Shield (나무 방패) shield def+1 40G, `shield_iron` Iron Shield (철 방패) shield def+3 160G, `shield_gold` Royal Shield (왕국 방패) shield def+6 480G, `helm` Helmet (투구) head def+2 110G, `crown` Crown (왕관) head def+5 900G, `armor` Leather Armor (가죽 갑옷) body def+2 90G, `armor_iron` Iron Armor (철 갑옷) body def+5 320G, `robe` Mage Robe (마법사 옷) body def+2 mat+3 220G, `cape` Red Cape (붉은 망토) acc def+1 120G, `boots` Boots (장화) acc spd+10 130G, `glove` Gloves (장갑) acc atk+2 100G, `ring` Ruby Ring (루비 반지) acc atk+3 300G, `ring_blue` Sapphire Ring (사파이어 반지) acc mat+4 300G, `amulet` Necklace (목걸이) acc def+2 200G, `osric_knife` 오스릭의 단검 weapon atk+5 crit+6, `silver_charm` 은광 부적 acc def+2 maxhp+8 160G, `dorn_vest` 도른의 쇠조끼 body def+4 220G, `wet_bow` 물에 젖은 활 weapon atk+10 crit+8 300G, `docker_glove` 하역꾼의 장갑 acc atk+3 def+2 220G, `saint_glove` 성인의 손등 acc def+4 mat+3 400G, `pilgrim_staff` 순례자의 지팡이 weapon atk+9 mat+12 500G, `wax_charm` 굳은 밀랍 부적 acc def+5 maxhp+15 400G, `vesper_blade` 성전기사의 검 weapon atk+13 540G, `vesper_mail` 성전기사의 갑옷 body def+7 620G, `weight` 저울추 목걸이 acc mat+6 maxmp+10 600G, `belt` 상인의 허리띠 acc def+4 spd+8 600G, `hawk` 검은매 깃 acc atk+4 crit+12 600G, `saber` 모래바람 곡도 weapon atk+16 spd+4 900G, `sand_coat` 검은매 외투 body def+9 spd+5 940G, `royal_mail` 왕국의 흉갑 body def+13 1400G, `granny_coat` 할머니의 외투 body def+12 maxhp+30 1200G, `royal_sword` 왕도의 장검 weapon atk+20 1500G, `frost_fang` 서리 이빨 검 weapon atk+30 crit+8 3000G, `old_shield` 원정군의 방패 shield def+9 1200G, `cloak6` 배우의 망토 acc def+8 crit+6 900G, `king_sword` 로데릭의 칼 weapon atk+34

**Story items, not for sale**: `key` Key (열쇠), `key_iron` Iron Key (철 열쇠), `key_red` Red Key (붉은 열쇠), `letter` Letter (편지), `map` Area Map (지도), `scroll` Scroll (두루마리) 30G, `book_red` Red Book (붉은 책) 40G, `book_blue` Blue Book (푸른 책) 40G, `lantern` Lantern (등불) 60G, `oil` Oil Lamp (등잔) 80G, `bell` Bell (종) 50G, `flute` Flute (피리) 50G, `hourglass` Hourglass (모래시계) 90G, `orb` Crystal Ball (예언 구슬) 150G, `pickaxe` Pickaxe (곡괭이) 60G, `rod` Fishing Rod (낚싯대) 50G, `phone` Phone (휴대폰), `id_card` ID Card (사원증), `old_ring` 낡은 반지, `pact1` 첫 번째 패, `pact2` 두 번째 패, `pact3` 세 번째 패, `pact4` 네 번째 패, `roster` 명부 한 장, `canal_key` 수로 열쇠, `ledger_ship` 밤배의 출석부, `chart` 항해도, `torn_script` 찢긴 대본, `clam` 유리섬 조개, `spice` 창고의 향신료, `chili` 등대지기의 고추, `knot` 매듭 묶은 끈, `bowls` 그릇 셋, `dice` 하겐의 주사위, `debt` 노름빚 장부, `grey_glove` 회색 장갑, `new_map` 새 지도, `child_shoe` 아이 신발 한 짝

**Materials**: `mushroom` Cap Shroom (갓버섯) 5G, `mushroom_blue` Blue Mushroom (파란 버섯) 9G, `coin` Old Coin (옛 금화) 50G, `bag` Pouch (주머니) 20G, `ruby` Ruby (루비) 120G, `sapphire` Sapphire (사파이어) 120G, `emerald` Emerald (에메랄드) 140G, `amethyst` Amethyst (자수정) 100G, `diamond` Diamond (다이아몬드) 300G, `ore` Iron Ore (철광석) 12G, `ore_gold` Gold Ore (금광석) 40G, `ingot` Iron Ingot (철괴) 30G, `ingot_gold` Gold Ingot (금괴) 120G, `wood` Firewood (장작) 4G, `feather` Feather (깃털) 6G, `feather_red` Phoenix Feather (불새 깃털) 90G, `bone` Bone (뼈) 4G, `fang` Fang (송곳니) 8G, `shell` Shell (등껍질) 12G, `jelly` Jelly (젤리) 3G, `silk` Spider Silk (거미 실타래) 14G, `leaf` World Tree Leaf (세계수 잎) 60G, `dragon_scale` Dragon Scale (용의 비늘) 400G, `earphones` Earphones (이어폰) 60G, `lighter` Lighter (라이터) 30G, `flashlight` Flashlight (손전등) 70G

## Map themes for `K.autoMap`

| id | Name | Monsters that fit |
|---|---|---|
| `meadow` | Meadow (초원) | slime, mush |
| `forest` | Forest (숲) | mush, boar, spider |
| `autumn` | Autumn forest (가을 숲) | boar, wolf |
| `snow` | Snowlands (설원) | boar_snow, imp_ice, wolf |
| `desert` | Desert (사막) | beetle, skeleton, spider_gold |
| `swamp` | Swampland (늪지) | plant_poison, slime_blue, ghost |
| `volcano` | Volcano (화산) | slime_red, beetle_red, imp |
| `magic` | Starlit field (별빛 들판) | ghost, slime_gold |
| `cave` | Cave (동굴) | bat, skeleton, slime_blue |
| `lava_cave` | Lava cave (용암 동굴) | bat_red, imp, beetle_red |
| `ice_cave` | Ice cave (얼음 동굴) | imp_ice, ghost, bat |
| `dungeon` | Dungeon (던전) | skeleton, ghost_dark, bat |
| `castle` | Castle (성) | goblin, skeleton_gold |
| `house` | House (집 안) |  |
| `room` | Small flat (원룸) |  |
| `street` | Night street (밤거리) |  |
| `weaponshop` | Weapon shop (무기점) |  |
| `smithy` | Smithy (대장간) |  |
| `inn` | Inn (여관) |  |
| `apothecary` | Apothecary (약방) |  |
| `store` | General store (잡화점) |  |

## Town kinds for `K.autoTown`

| id | Name | Gates | Landmarks it picks from |
|---|---|---|---|
| `river` | River town (강마을) | west, east | `windmill`, `well`, `statue` |
| `harbor` | Harbor (항구) | north, west or east, pier | `lighthouse` |
| `hill` | Hillside town (언덕 마을) | south, north | `chapel`, `tower`, `windmill` |
| `market` | Market street (장터 거리) | west, east | `statue`, `well`, `cauldron` |
| `grove` | Forest hamlet (숲속 마을) | south, west or east | `shroom_red`, `campfire`, `well` |
| `walled` | Walled town (성안 마을) | south, west or east | `statue`, `fountain`, `chapel` |
| `island` | Island village (섬마을) | south | `lighthouse`, `windmill`, `campfire` |
| `ruins` | Camp in the ruins (폐허의 야영지) | south, west or east | `altar`, `statue`, `portal` |

## Stops for `K.autoRoad`

`bridge` River crossing, `camp` Camp, `cart` Broken cart, `shrine` Roadside shrine, `ruins` Old ruins, `farm` Small field, `market` Roadside stall, `graves` Roadside graves, `mill` Lone windmill, `watch` Watchtower

## Crossings for `g.cross`

`light` Light (빛), `screen` Into the screen (화면 속으로), `sleep` Eyes closing (감기는 눈), `rewind` Rewind (되감기), `circle` Magic circle (마법진), `door` Door (문)

## Objects for `layout.objects`, events and signs

**Nature**: `tree1` Leafy tree 1 (활엽수 1), `tree_autumn1` Maple tree 1 (단풍나무 1), `tree2` Leafy tree 2 (활엽수 2), `tree_autumn2` Maple tree 2 (단풍나무 2), `tree3` Leafy tree 3 (활엽수 3), `tree_autumn3` Maple tree 3 (단풍나무 3), `tree4` Leafy tree 4 (활엽수 4), `tree_autumn4` Maple tree 4 (단풍나무 4), `pine1` Pine tree 1 (침엽수 1), `blossom1` Blossom tree 1 (꽃나무 1), `pine_snow1` Snowy pine 1 (눈 덮인 침엽수 1), `pine2` Pine tree 2 (침엽수 2), `blossom2` Blossom tree 2 (꽃나무 2), `pine_snow2` Snowy pine 2 (눈 덮인 침엽수 2), `pine3` Pine tree 3 (침엽수 3), `blossom3` Blossom tree 3 (꽃나무 3), `pine_snow3` Snowy pine 3 (눈 덮인 침엽수 3), `dead_tree1` Dead tree 1 (고목 1), `dead_tree2` Dead tree 2 (고목 2), `palm1` Palm tree 1 (야자수 1), `palm2` Palm tree 2 (야자수 2), `cactus1` Cactus (선인장), `cactus2` Round cactus (둥근 선인장), `bush1` Bush 1 (덤불 1), `bush2` Bush 2 (덤불 2), `bush3` Bush 3 (덤불 3), `bush4` Bush 4 (덤불 4), `bush_autumn` Autumn bush (단풍 덤불), `bush_snow` Snowy bush (눈 덤불), `rock1` Rock 1 (바위 1), `rock2` Rock 2 (바위 2), `rock3` Boulder (큰 바위), `rock_sand` Sandstone (사암), `rock_ice` Ice rock (얼음 바위), `rock_dark` Black rock (검은 바위), `stump` Stump (그루터기), `log` Log (통나무), `crystal_blue` Blue crystal (푸른 수정), `crystal_pink` Pink crystal (분홍 수정), `crystal_green` Green crystal (녹색 수정), `crystal_violet` Purple crystal (보라 수정), `shroom_red` Giant red mushroom (큰 붉은 버섯), `shroom_blue` Giant blue mushroom (큰 푸른 버섯), `reeds` Reeds (갈대), `lily` Water lily (수련), `tall_grass` Tall grass (키 큰 풀), `flowers` Flower patch (꽃 무더기), `bones` Bone pile (뼈 무더기)

**Buildings**: `cottage_blue` Blue tiled house (파란 기와집), `gable_blue` Blue gabled house (파란 박공집), `cottage_red` Red tiled house (붉은 기와집), `gable_red` Red gabled house (붉은 박공집), `cottage_teal` Green tiled house (초록 기와집), `gable_teal` Green gabled house (초록 박공집), `cottage_violet` Purple tiled house (보라 기와집), `gable_violet` Purple gabled house (보라 박공집), `cottage_thatch` Thatched cottage (초가집), `shop` Shop (상점), `inn` Inn (여관), `smithy` Smithy (대장간), `guild` Adventurers' guild (모험가 조합), `tower` Stone tower (돌탑), `windmill` Windmill (풍차), `tent_red` Red tent (붉은 천막), `tent_blue` Blue tent (파란 천막), `tent_straw` Sandy tent (모래색 천막), `longhouse` Longhouse (통나무 긴 집), `townhouse_red` Red townhouse (붉은 3층집), `townhouse_blue` Blue townhouse (파란 3층집), `townhouse_teal` Green townhouse (초록 3층집), `stilt_house` House on stilts (물 위의 집), `adobe_house` Mud brick house (흙벽돌 집), `dome_house` Domed house (둥근 지붕 집), `warehouse` Warehouse (창고), `barn` Barn (헛간), `lighthouse` Lighthouse (등대), `chapel` Chapel (예배당), `round_hut` Round hut (둥근 돌집), `mushroom_house` Mushroom house (버섯집), `igloo` Snow house (얼음집), `manor` Manor (저택), `ruined_house` Ruined house (무너진 집), `cottage_snow` Snowy cottage (눈 덮인 집), `gable_snow` Snowy gabled house (눈 덮인 박공집), `store_24` All-night store (24시간 편의점), `apartment` Apartment block (아파트), `flats_shop` Small flats above a shop (상가 원룸 건물), `villa` Old brick flats (오래된 빌라), `corner_shop` Corner shop (동네 슈퍼)

**Props**: `lamp` Street lamp (가로등), `fence1` Fence (across) 1 (울타리 가로 1), `fence2` Fence (across) 2 (울타리 가로 2), `fence3` Fence (across) 3 (울타리 가로 3), `fence_v` Fence (down) (울타리 세로), `barrel` Barrel (나무통), `crate_apple` Apple crate (사과 상자), `crate_grain` Grain crate (곡식 상자), `bench` Bench (벤치), `sign` Signpost (팻말), `dummy` Training dummy (훈련용 허수아비), `post` Post (말뚝), `crop1` Crop: Cabbage (작물 양배추), `crop2` Crop: Carrot (작물 당근), `crop3` Crop: Pumpkin (작물 호박), `fountain` Fountain (분수), `crate` Wooden crate (나무 상자), `chest` Treasure chest (보물상자), `chest_open` Treasure chest (open) (보물상자 (열림)), `chest_red` Red treasure chest (붉은 보물상자), `chest_red_open` Red treasure chest (open) (붉은 보물상자 (열림)), `chest_blue` Blue treasure chest (푸른 보물상자), `chest_blue_open` Blue treasure chest (open) (푸른 보물상자 (열림)), `well` Well (우물), `statue` Goddess statue (여신상), `stall_red` Red market stall (붉은 노점), `stall_blue` Blue market stall (파란 노점), `stall_teal` Green market stall (초록 노점), `cart` Cart (짐수레), `haystack` Haystack (건초 더미), `flag_red` Red banner (붉은 깃발), `flag_blue` Blue banner (파란 깃발), `campfire` Campfire (모닥불), `mailbox` Mailbox (우체통), `noticeboard` Notice board (게시판), `anvil` Anvil (모루), `cauldron` Witch's cauldron (마녀의 솥)

**Dungeon**: `torch` Wall torch (벽 횃불), `brazier` Brazier (화로), `pillar` Stone pillar (돌기둥), `pillar_broken` Broken pillar (부러진 기둥), `grave1` Gravestone (비석), `grave2` Cross gravestone (십자 묘비), `gate` Iron gate (쇠창살 문), `gate_open` Iron gate (open) (쇠창살 문 (열림)), `lever` Lever (레버), `lever_on` Lever (pulled) (레버 (당김)), `plate` Pressure plate (발판), `stairs_down` Stairs down (내려가는 계단), `stairs_up` Stairs up (올라가는 계단), `portal` Portal (차원문), `save_crystal` Memory crystal (기억의 수정), `altar` Altar (제단), `coffin` Coffin (관), `pot_red` Red pot (붉은 항아리), `pot_blue` Pale blue pot (푸른 항아리), `pot_straw` Clay pot (황토 항아리), `spikes` Spike trap (가시 함정), `cobweb` Cobweb (거미줄)

**Indoors**: `bed_red` Red bed (붉은 침대), `bed_blue` Blue bed (파란 침대), `bed_teal` Green bed (초록 침대), `table` Table (탁자), `table_round` Round table (둥근 탁자), `chair` Chair (의자), `stool` Stool (걸상), `bookshelf` Bookshelf (책장), `shelf_potion` Potion shelf (물약 선반), `shelf_food` Pantry shelf (식료품 선반), `dresser` Dresser (서랍장), `counter_wood` Wood counter (나무 계산대), `counter_stone` Stone counter (돌 계산대), `fireplace` Fireplace (벽난로), `stove` Stove (화덕), `plant_pot` Potted plant (화분), `rug_red` Red rug (붉은 깔개), `rug_blue` Blue rug (파란 깔개), `window_in` Indoor window (실내 창문), `painting` Landscape painting (풍경화), `weapon_rack` Weapon rack (무기 거치대), `sword_wall` Swords on the wall (벽에 건 칼), `shield_wall` Shields on the wall (벽에 건 방패), `armor_stand` Armor stand (갑옷 걸이), `forge` Forge (화로), `forge_cold` Cold forge (꺼진 화로), `quench_tub` Quenching tub (담금질 통), `grindstone` Grindstone (숫돌), `tool_wall` Tools on the wall (벽에 건 연장), `coal_bin` Coal bin (석탄 통), `herb_rack` Drying herbs (말리는 약초), `alchemy_table` Alchemy table (조제 탁자), `key_board` Room keys (방 열쇠판), `kegs` Stacked kegs (쌓은 술통), `sacks` Sacks (자루 더미), `cloth_shelf` Cloth shelf (옷감 선반), `candle_table` Table with a candle (촛불 탁자)

**Modern**: `bed_low_blue` Blue low bed (파란 낮은 침대), `bed_low_pink` Pink low bed (분홍 낮은 침대), `desk_pc` Computer desk (컴퓨터 책상), `desk_old` Desk with an old computer (옛 컴퓨터 책상), `chair_office` Desk chair (책상 의자), `fridge` Fridge (냉장고), `sink` Kitchen sink (싱크대), `washer` Washing machine (세탁기), `laundry_rack` Drying rack (빨래 건조대), `table_low` Low table with cup noodles (컵라면이 놓인 낮은 탁자), `hanger` Clothes rail (옷걸이), `tv` TV (텔레비전), `tv_old` Old TV (옛 텔레비전), `game_console` Game console (게임기), `backpack` Backpack (책가방), `books_pile` Pile of books (책 더미), `poster` Poster (포스터), `window_city` Window over the city (도시가 보이는 창), `door_flat` Apartment door (현관문), `shelf_store` Store shelf (가게 진열대), `fridge_drinks` Drinks cooler (음료 냉장고), `street_light` Modern street light (현대 가로등), `traffic_light` Traffic light (신호등), `vending` Vending machine (자판기), `phone_booth` Phone booth (공중전화 부스), `truck` Delivery truck (배달 트럭), `car_white` White car (흰 자동차), `taxi` Taxi (택시), `bus_stop` Bus stop (버스 정류장), `utility_pole` Utility pole (전봇대), `bicycle` Bicycle (자전거), `trash_bags` Trash bags (쓰레기봉투), `parasol_table` Table with a parasol (파라솔 탁자), `guard_rail` Guard rail (가드레일)

## Terrain letters for `layout.grid`

`.` grass, `,` grass_dark, `"` grass_dry, `u` grass_autumn, `m` grass_magic, `d` dirt, `f` farm, `g` mud, `s` sand, `n` snow, `i` ice, `a` ash, `v` lava_rock, `e` cave, `k` gravel, `p` cobble, `q` brick, `t` plaza, `o` dungeon, `O` ruins, `S` sandstone, `M` marble, `w` wood, `W` wood_dark, `c` tile, `l` tatami, `r` carpet_red, `b` carpet_blue, `H` bridge, `=` bridge_h, `x` stone_bridge, `~` water (blocks), `-` shallow, `^` lava (blocks), `%` swamp (blocks), `#` wall_cave (blocks), `B` wall_brick (blocks), `C` wall_castle (blocks), `D` wall_dungeon (blocks), `P` wall_house (blocks), `G` wall_green (blocks), `L` wall_log (blocks), `A` cliff (blocks), `Y` cliff_sand (blocks), `N` cliff_snow (blocks), `V` cliff_ash (blocks), `I` wall_ice (blocks), `J` hedge (blocks), ` ` void (blocks), `R` asphalt, `$` skyline (blocks), `F` road_line, `E` crosswalk, `K` sidewalk, `Z` curb, `T` tactile, `U` concrete, `j` laminate, `h` store_tile, `@` puddle, `Q` wall_paper (blocks)

## Music

`town` Lantern Village (등불 마을), `town_night` Night in Lantern Village (등불 마을의 밤), `field` Country road (들길), `forest` Deep forest (깊은 숲), `cave` Dripping cave (물방울 동굴), `dark` Shade (그늘), `snow` Snowflakes (눈꽃), `desert` Sandstorm (모래바람), `castle` Royal hall (왕의 홀), `home` Warm home (따뜻한 집), `battle` Clash (격돌), `boss` Giant shadow (거대한 그림자), `city` City after midnight (자정 넘은 도시), `sad` Farewell (이별), `victory` Victory (승리), `festival` Festival night (축제의 밤), `mystery` Secret of the stars (별의 비밀)

## Skills

For `g.learn`, `hero.skills` and rewards. `guard`, `might`, `haste`, `regen` and `heal` help, `dash` and `blink` move, the rest hit.

- `fire` 화염병, 4 MP. 하겐이 배낭에 넣어 둔 것. 앞으로 던진다
- `lance` Ice Lance (얼음 창), 6 MP. Goes through every enemy in its way and slows them
- `ice` Ice Spikes (얼음 가시), 5 MP. Freezes nearby enemies
- `snow` Blizzard (눈보라), 14 MP. A snowstorm stays for three seconds and slows enemies
- `bolt` 번개 찌르기, 8 MP. 비올라의 기술. 가까운 적 셋을 찌른다
- `chain` Chain Lightning (연쇄 번개), 7 MP. Jumps from enemy to enemy, up to five
- `meteor` Meteor (운석), 16 MP. A burning rock falls on the enemy ahead
- `quake` Earthquake (지진), 9 MP. Shakes the ground and leaves enemies dizzy
- `leaf` Leaf Blades (잎새 칼날), 5 MP. Five leaves fly out like a fan
- `wind` 회전 베기, 6 MP. 둘레를 한 바퀴 베어 밀어낸다
- `wave` Tidal Wave (해일), 8 MP. A wave rolls ahead and sweeps enemies along
- `mist` Poison Mist (독 안개), 8 MP. A poison cloud stays where the enemy stands
- `vortex` Dark Vortex (어둠의 소용돌이), 9 MP. Pulls enemies in toward you
- `drain` Life Drain (생명 흡수), 7 MP. Half of the damage comes back as HP
- `holy` 별 아래의 화살, 12 MP. 나디르가 길을 보아 준다. 넓은 자리에 화살이 내린다
- `spin` Spinning Slash (회전 베기), 4 MP. Cuts all around you. Uses attack
- `dash` Dash Strike (돌진 베기), 5 MP. Runs through enemies and cuts them. Uses attack
- `edge` Sword Wave (검기), 5 MP. The swing flies ahead and cuts through enemies
- `flurry` Flurry (연속 베기), 6 MP. Four quick cuts at the enemy in front
- `slam` Leaping Slam (내려찍기), 8 MP. Leaps in and drives the blade into the ground
- `parry` Counterstrike (받아치기), 3 MP. For a moment, blocks one blow and strikes back
- `jabs` Rapid Fists (연타), 4 MP. Six punches in a row, and the last one sends the enemy back
- `rise` Rising Fist (올려치기), 5 MP. Knocks enemies into the air
- `kick` Flying Kick (날아차기), 5 MP. Flies at an enemy and kicks it far away
- `palm` Palm Blast (장풍), 6 MP. Pushes out a ball of force that hits from afar
- `focus` Focus (기합), 6 MP. For 10 seconds, attack rises and blows do not push you back
- `rain` Arrow Rain (화살비), 9 MP. Arrows pour down where the enemy stands
- `pierce` Piercing Arrow (꿰뚫는 화살), 5 MP. An arrow that goes through every enemy in line. Uses attack
- `volley` Fan Shot (부채 화살), 6 MP. Five arrows spread out ahead. Uses attack
- `blink` Blink (순간 이동), 3 MP. Slips ahead in an instant, unharmed
- `lull` Lullaby (자장가), 7 MP. Nearby enemies sleep until they are hit
- `heal` 치유 기도, 5 MP. 토비아스의 기도. HP를 회복한다
- `regen` Spring Rain (봄비), 7 MP. Restores HP little by little for 10 seconds
- `guard` Barrier (보호막), 8 MP. Takes damage for you until it breaks
- `might` Battle Cry (함성), 6 MP. Raises attack and magic for 12 seconds
- `haste` Tailwind (순풍), 4 MP. Makes you faster for 12 seconds

## Effects for `g.fx`

`slash` Sword slash (칼자국), `slash_fire` Flame slash (불꽃 베기), `slash_dark` Shadow slash (어둠 베기), `claw` Claw (할퀴기), `hit` Impact (타격), `fire` Blaze (화염), `explosion` Explosion (폭발), `fire_pillar` Fire pillar (불기둥), `ice` Ice (얼음), `blizzard` Blizzard (눈보라), `lightning` Lightning (번개), `heal` Heal (치유), `holy` Light pillar (빛기둥), `dark` Darkness (어둠), `poison` Poison (독), `water` Splash (물보라), `wind` Wind (바람), `levelup` Level up (레벨 업), `buff` Power up (강화), `debuff` Weaken (약화), `poof` Puff of smoke (연기 퐁), `dust` Dust (흙먼지), `sparkle` Sparkle (반짝임), `teleport` Teleport (순간이동), `ring` Shockwave (충격파), `leaves` Leaf whirl (낙엽 회오리), `music` Music note (음표), `hearts` Heart (하트), `cast_fire` Magic circle: Fire (마법진: 불), `cast_ice` Magic circle: Ice (마법진: 얼음), `cast_volt` Magic circle: Lightning (마법진: 번개), `cast_life` Magic circle: Life (마법진: 생명), `cast_holy` Magic circle: Light (마법진: 빛), `cast_dark` Magic circle: Dark (마법진: 어둠), `cast_venom` Magic circle: Poison (마법진: 독), `cast_sea` Magic circle: Water (마법진: 물), `cast_wind` Magic circle: Wind (마법진: 바람), `cast_earth` Magic circle: Earth (마법진: 땅), `cast_dream` Magic circle: Dream (마법진: 꿈), `cast_ki` Magic circle: Force (마법진: 기), `fire_burst` Fire burst (불꽃 터짐), `meteor` Meteor (운석), `ice_ring` Ice spikes (얼음 가시), `shatter` Ice shatter (얼음 부서짐), `snowstorm` Snowstorm (눈보라), `thunder` Thunder strike (벼락), `spark` Electric burst (전기 튐), `arc` Chain lightning (번개 줄기), `quake` Earthquake (지진), `tornado` Whirlwind (돌개바람), `leaf_cut` Leaf cut (잎새 베기), `wave` Rising wave (솟는 물결), `mist` Poison mist (독 안개), `vortex` Dark vortex (어둠 소용돌이), `soul` Life drain (생명 줄기), `bite` Draining bite (흡수 물기), `judgement` Falling light (내리는 빛), `bloom` Healing light (치유의 빛), `spring_rain` Spring rain (봄비), `barrier` Barrier (보호막), `barrier_loop` Barrier (standing) (보호막(유지)), `guard` Blocked (막음), `roar` Battle cry (함성), `haste` Tailwind (순풍), `spin` Spinning slash (회전 베기), `cross` Cross cut (엇갈려 베기), `cut` Single cut (한 줄 베기), `slam` Blade slam (내려찍는 검), `parry` Ready to counter (받아치기 자세), `riposte` Striking back (되받아치기), `punch` Punch (주먹), `uppercut` Rising fist (올려치는 주먹), `kick` Kick impact (발차기 충격), `palm_hit` Force burst (기운 폭발), `focus` Gathered force (모이는 기운), `arrowrain` Arrow rain (쏟아지는 화살), `blink` Blink (순간 이동), `lullaby` Lullaby (자장가), `st_sleep` Asleep (잠듦), `st_freeze` Frozen (얼어붙음), `st_stun` Dizzy (어지러움), `st_slow` Slowed (느려짐)

## Sounds for `g.sound`

`select`, `ok`, `cancel`, `swing`, `flurry`, `slam`, `punch`, `jabs`, `palm`, `arrows`, `hit`, `hurt`, `kill`, `coin`, `item`, `heal`, `level`, `quest`, `door`, `chest`, `fire`, `ice`, `thunder`, `boom`, `jump`, `alert`, `save`, `warp`, `step`, `page`, `drink`, `rock`, `buzz`, `horn`, `type`, `notice`, `rewind`, `splash`, `gust`, `quake`, `meteor`, `zap`, `dark`, `blink`, `guard`, `power`, `lull`

## Emotes for `g.emote`

`!` `?` `...` `♥` `♪` `zzz` `💧` `💢` `💡` `★` `$`
