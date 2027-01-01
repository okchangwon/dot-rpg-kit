# Designing a good small RPG

**English** · [한국어](ko/DESIGN.md)

Well-known ideas from storytelling and game design, each with the way to use it in this kit. Agents: read this before planning. You don't need all of them. Pick one story shape, one level pattern and two or three tricks, and use those well.

## Start from one sentence

*You are **someone** who wants **something**, but **something stands in the way**, and it turns out that **something you didn't expect**.*

> A bell ringer's apprentice wants the village bell back, but a golem in the cave took it, and it turns out the golem was lonely without music.

If the last part changes how the player sees the first part, you have a story. Then choose one feeling (cozy, eerie, bittersweet, silly) and let it decide the theme, the time of day, the music and how people talk.

## Story

| Idea | What it is | In this kit |
|---|---|---|
| **Kishōtenketsu** (기승전결) | Introduce, develop, twist, conclude. The twist is a new angle, not necessarily a fight. Works very well for 15-minute games | One map or scene per part. Put the twist in the third |
| **Three acts** | Setup, confrontation, resolution, with a point of no return between each | Village, wild place, lair. `g.warp` or a locked exit marks the turn |
| **Hero's journey** (Joseph Campbell) | Leave home, face trials, come back changed | Start and end on the same map, with different music, light and lines |
| **Want and need** | The hero wants one thing and needs another. The end gives the need | The quest is the want. The final choice is the need |
| **"Therefore" and "but"** | If scenes connect with "and then", the story is a list. Connect them with "therefore" or "but" | Check your quest steps: each should happen because of the one before |
| **Chekhov's gun** | Show it early, use it late. Don't show what you won't use | The odd item sold in the first shop solves the last problem |
| **Show, don't tell** | Let places speak: a table set for two, a small grave with fresh flowers | Objects on the map and one-line signs, before any explaining |
| **Start late, leave early** | Begin a scene at the last useful moment and cut before it winds down | `onStart` in under 20 seconds. No histories of the kingdom |
| **Foldback branching** | Choices change the way, then paths meet again. Small games can afford this | `g.set('kind')`, then two or three people mention it later, and the ending changes a line |

**Prologue.** Two to four short lines before the player can move. It has three jobs: set the mood, make one promise and leave one question open. Say what is normal, then what broke. Leave the rest for people to tell on the way. Other ways in: start in the middle of the trouble, let the player walk through the "before" for a minute, or open with a line that means something else once the story is over.

**Epilogue.** After the climax, give the player a little time in the world they changed. Jump ahead (the next morning, the next spring), return to a place from the start, and show the change instead of explaining it: a lit window, a new person, a line from someone they helped. Bring back one choice they made. Two or three lines are enough, and the last one should echo the prologue. The code for both is in [Making events](GUIDE.md#making-events).

**The opponent.** Give them a reason a kind person could understand. A villain who is right about one thing is worth more than a bigger one.

**Dialogue.** One idea per page, two short sentences at most. Each person wants something in every scene. Give each one a habit of speech, not an accent. Let someone be funny. Never explain what the player can see. Read it out loud, and cut.

**Names.** Short, different first letters, easy to say.

## Quests

A quest is a small story, not an errand. Take a plain one and turn it once:

| Plain | Turned once |
|---|---|
| Bring 3 mushrooms | …the cook only wanted an excuse to have company |
| Defeat the wolves | …they were guarding something in the forest |
| Deliver a letter | …the person it is for doesn't want it. Do you read it? |
| Find the lost child | …the child is fine. It is the parent who was lost |

- **Vary the verbs.** Fight, find, choose, talk someone round, wait for night, follow a trail, sneak past. Never the same one twice in a row
- **One clear goal at a time.** Start each step with a verb and name a place: "Ask Dawn about the well". It shows at the top of the screen
- **Side quests** should echo the main theme, or show another side of someone you already met
- **Rewards should change play**: a new skill, a better weapon, a shortcut, a person who moves to the village. Gold is the least interesting one

## Level design

| Idea | What it is | In this kit |
|---|---|---|
| **Teach, test, twist, finish** | Show something safely, ask for it, change it, then one last big use. Known from Nintendo's level design | One slime alone → three slimes → slimes beside shooting mushrooms → a boss that does both |
| **Landmarks** ("weenies", as Walt Disney called them) | Something big and visible that pulls people forward | A `windmill`, a statue or a big tree at the far end, a fountain where paths meet |
| **Breadcrumbs** | Small things that lead the eye along the way | Lamps, flowers, coins of light, a chest at the edge of the screen |
| **Lock and key** | Show the locked door first, then let them find the key. Now the key means something | `need:` on a chest, `when:` on an exit. The key can be a skill or a friend |
| **Loops and shortcuts** | Paths that return to a known place feel clever, and spare a long walk back | An exit from the end of the cave to the village, opened with a lever |
| **Risk and reward** | The better treasure is visible, off the path and guarded | A chest beside a stronger monster, always optional |
| **Tension and release** | Danger, then calm, then more danger. Constant danger is tiring | A quiet room with a save crystal after each hard fight. Change music and light with it |
| **The first 30 seconds** | The first screen makes a promise | Person, path and goal visible at once. No enemy in sight. Lamps, water and fireflies at dusk (`hour: 19`) |

**Density.** Something worth noticing every 5 to 8 seconds of walking. Small and full beats large and empty: 24×28 tiles is plenty for one map, and a road is about two screens long.

**Entrances.** Leave about 5 calm tiles after every arrival.

**Difference.** Change the theme, light, weather or music on each map, so that players can say where they were. Color alone isn't enough: the same crossroads with snow on it is still the same crossroads. Change how people move through it.

**Towns.** Start from the ground, because the ground is the reason for everything else. Then the road finds its way around it, and houses stand where the road lets them.

| `K.autoTown` | How you move | Fits a story about |
|---|---|---|
| `river` | Two banks, two bridges, a loop between them | Neighbors who don't talk, something lost downstream |
| `harbor` | Along the quay, out to the end of a pier | Arrivals, farewells, smuggling |
| `hill` | Zigzag up the terraces to the top | A climb, rank, someone who lives apart |
| `market` | One long street from side to side | Crowds, rumors, a theft |
| `grove` | From clearing to clearing | Secrets, people who keep to themselves |
| `walled` | Around the middle, never straight through | Order, rules, a closed gate |
| `island` | A ring you walk all the way around | Being cut off, everyone knows everyone |
| `ruins` | Between broken rooms | What was here before, people who came after |

**Roads.** A place feels far away only if you walked there. When a town's edge opens straight into a cave, the world shrinks to a menu. Put a short road between, and give it a reason: what it shows, who is on it, and what the player decides there.

| `K.autoRoad` stop | What it is good for |
|---|---|
| `bridge` | A line you cross. After this, you are no longer near home |
| `camp` | Rest and talk, footprints, embers that are still warm |
| `cart` | Someone in trouble, a choice to help, a first sign of danger ahead |
| `shrine` | A quiet moment, a wish that the ending can answer |
| `ruins` | What was here before, a hint of the truth |
| `farm` `mill` | Life outside the town, and what it stands to lose |
| `market` | A last chance to buy, a rumor from the other side |
| `graves` | The ones who went before you |
| `watch` | Someone who saw it pass |

Two or three stops are enough. Let the land change along the way: fields near home, something darker near the goal. And once the goal is reached, offer a faster way back, because the second walk has nothing new to say.

**Two worlds.** When a story moves between our world and another, the crossing is a cut, not a cause. Pick the look that fits the feeling, and keep the reason for the story.

| `g.cross` | How it feels |
|---|---|
| `light` | Chosen, or swept away |
| `screen` | Pulled into a game, a file, a memory |
| `sleep` | Nothing happened. And then everything did |
| `rewind` | A second chance. Goes well with the same map in `era: 'past'` |
| `circle` | Called by someone |
| `door` | You opened it yourself, and you can come back |

Make the first modern scene ordinary and specific: one room, one light left on, one thing unfinished. The other world should answer that one thing.

## Fights and balance

- **Easy to read, hard to master.** Each kind of monster asks one question: `chase` asks you to time a swing, `shoot` to close in, `charge` to step aside, `root` to keep your distance. Mix two, not four
- **Flow** (Mihaly Csikszentmihalyi): stay between boring and frustrating. Raise the difficulty in small steps, and drop it after a peak. `lv` on a monster makes the steps: one or two levels from map to map
- **Fewer, better fights.** 3 groups on a map is enough. Each should teach, block, guard or surprise
- **The boss is an exam** on what the maps taught, with one new thing. Give it a line before and a moment after
- **Money in, money out.** The first shop should sell one thing the player wants and can't quite afford yet
- **Losing should cost a minute, not an evening.** Save point before anything hard

## Rhythm and feeling

- **Core loop**: explore → find or fight → get something → become able to do more. Each turn takes 2 to 4 minutes
- **MDA** (Hunicke, LeBlanc, Zubek): you build rules, players feel emotions. Start from the feeling and work back to the rule
- **Different players** like different things: finishing, exploring, people, fighting. Leave one small treat for each
- **Quiet moments** make loud ones work. Give the player one place with nothing to do but look and listen
- **Sound and light do half the work.** `g.hour(19)`, `g.weather('rain')`, `g.music('sad')`, then `g.wait(1)` before the important line

## Three shapes to borrow

**The missing thing** (cozy, 15 minutes). Something the village loves is gone. Follow its trail through one wild place. Whoever took it needed it too. Share it, or take it back.

**The last night** (tense, 20 minutes). At dawn something ends. Every person you help changes who stands beside you at the end. Night falls map by map.

**The kind monster** (bittersweet, 15 minutes). You are sent to defeat something. Everything you find on the way says it isn't what they told you. At the end, you decide.

## Before you call it done

1. Can someone describe your game in one sentence after playing?
2. What will they remember tomorrow? If nothing, make the twist or the ending stronger
3. What could you remove without anyone noticing? Remove it
4. Does the epilogue answer the prologue?
