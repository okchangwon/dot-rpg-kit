<div align="center">

# Dot RPG Kit

**画好地图，写下故事，就是一款像素风RPG**

画面、声音、战斗、商店、任务、存档和联机，全都已经内置。<br>
不依赖任何库，也不需要图片文件，直接在浏览器里运行。

<img src="docs/images/battle.gif" width="600" alt="星光湖畔，银发剑士用闪电、寒冰、陨石和光柱与巨龙战斗">

**[▶ 马上试玩](https://okchangwon.github.io/dot-rpg-kit/)** · [Five Heroes（韩语）](https://okchangwon.github.io/dot-rpg-kit/five/) · [Woke Up as the Hero（英语、韩语）](https://okchangwon.github.io/dot-rpg-kit/awake/?lang=en) · [Playground（试玩场）](https://okchangwon.github.io/dot-rpg-kit/kit/?lang=zh)

[English](README.md) · [한국어](README.ko.md) · [日本語](README.ja.md) · **简体中文**

[快速开始](#快速开始) · [指南（英文）](docs/GUIDE.md) · [在各种平台运行（英文）](docs/PLATFORM.md) · [素材（英文）](docs/ASSETS.md) · [更新记录](CHANGELOG.md) · [许可证](#许可证)

</div>

> 这份中文翻译尚未经过母语者校对。如果在游戏界面或本文中看到不自然的表达，欢迎在[Issues](../../issues)中告诉我们。详细指南目前只有英文和韩文。

## 内置内容

- 🎨 **用代码绘制的素材**：31个角色、34种怪物（6个首领）、219个物件、60种地形、98件物品、71种特效
- 🗺️ **地图编辑器**：用手指涂抹，边缘会自动衔接。还可以用14种主题和8类城镇自动生成
- ⚔️ **开箱即用的游戏系统**：实时战斗、34种技能、装备、商店、任务、对话、昼夜、天气
- 🎵 **声音**：17首音乐和41种音效，全部实时合成。用文字写旋律就能创作新曲
- 🪵 **像素窗口皮肤**：木质、羊皮纸、石材、魔法书，也可以使用自己画的边框
- 🌏 **四种语言**：简体中文、英文、韩文、日文。可以只用一种，也可以提供多种让玩家选择
- 💾 **自选存档方式**：玩家手动、自动、实时、不存档
- 👥 **一起玩**：和朋友联机合作，或发展成由服务器判定的在线游戏
- 🤖 **适合AI智能体**：附带规则、设计笔记和检查工具，一句话的需求也能变成完整的游戏
- 📦 **随处运行**：本地设备、静态托管、Pickle小程序、Muse空间、claude.ai作品、自己的服务器

<img src="docs/images/worlds.png" alt="白天、黄昏和夜晚的村庄，以及雪原和秋日森林">

## 快速开始

```bash
git clone https://github.com/okchangwon/dot-rpg-kit.git
cd dot-rpg-kit
```

不使用git？可以[下载zip](https://github.com/okchangwon/dot-rpg-kit/archive/refs/heads/main.zip)。无需安装，用浏览器打开文件即可。

| 文件 | 内容 |
|---|---|
| `kit.html` | 示例游戏、地图编辑器、外观设计、素材浏览、指南 |
| `game/index.html` | 你的游戏，运行`game/story.js`中的故事 |

在`kit.html`右上角可以切换到简体中文。示例游戏的故事和指南为英文和韩文。

## 让AI智能体来做

不会写代码也没关系。用编程智能体（Claude Code、Codex、Cursor等）打开这个文件夹，说出你想要的：

> 用中文做一个温馨的15分钟小游戏，讲一只弄丢铃铛的猫。

> 雪村里的诡异故事，最后发现怪物其实很善良。

> 加一个关于渔夫的支线任务，再把首领调弱一点。

智能体会阅读[`AGENTS.md`](AGENTS.md)：先规划，只用现有素材，最后检查。

- [**设计笔记（英文）**](docs/DESIGN.md)：故事结构、任务反转、关卡设计、战斗平衡
- **检查工具**：`python3 tools/check.py`会找出无法到达的地方、不存在的名称、无法完成的任务和不公平的战斗，再实际运行每段对话和事件，并为每张地图保存图片

## 第一个游戏

把`game/story.js`替换成下面的内容，然后打开`game/index.html`。

```js
window.STORY = K => {
  const field = K.autoMap('meadow', 28, 34, 3);      // 主题、宽、高、形状编号
  return {
    id: 'my-game', languages: ['zh'], title: '我的第一个游戏',
    start: { map: 'home', at: field.entry, hour: 10 },
    hero: { sprite: 'rogue', name: '夏琳', hp: 30, mp: 12, atk: 4 },
    quests: { first: { name: '小小的请求', steps: ['收集2个果冻'], need: { jelly: 2 }, reward: { gold: 50 } } },
    maps: {
      home: {
        name: '起始草原', layout: field,
        monsters: [{ type: 'slime', at: field.spots[1], count: 3 }],
        npcs: [{ id: 'isak', sprite: 'farmer', at: [field.entry[0], field.entry[1] - 3], talk: async g => {
          if (!g.quest('first')) { await g.say('isak', '能帮我收集2个史莱姆果冻吗？'); g.quest('first', 1); }
          else if (await g.questDone('first')) await g.say('isak', '谢谢你！');
          else await g.say('isak', '果冻还没找到吗？');
        } }]
      }
    }
  };
};
```

详细写法见[指南（英文）](docs/GUIDE.md)，可用名称见[IDS.md](docs/IDS.md)，更长的例子见[`game/story-sample.js`](game/story-sample.js)。

<img src="docs/images/tools.png" alt="地图编辑器、外观设计、怪物和物件浏览">

## 语言

```js
languages: ['zh'],                // 只用简体中文，直接写文字
languages: ['zh', 'en'],          // 多种语言，玩家可在设置中切换
askLanguage: true,                // 首次打开时询问一次

title: { zh: '我的第一个游戏', en: 'My First Game' },   // 使用多种语言时，分别写出
```

菜单、物品和怪物名称会一起切换。可用的语言有`zh`、`en`、`ko`、`ja`。

## 打造自己的风格

装备栏位、属性、菜单、公式、颜色和窗口样式都在`STORY.system`中设置。也可以在`kit.html`的**外观**标签页里边看边改，再复制代码。

<img src="docs/images/screens.png" alt="对话、背包、状态和商店画面">
<img src="docs/images/skins.png" alt="木质、羊皮纸、石材和魔法书皮肤">

还可以制作往返于现代与异世界的故事。

<img src="docs/images/modern.png" alt="单间公寓、夜晚的街道、魔法阵，以及同一条街多年前的样子">

魔法、剑术、武术、弓术、辅助共34种技能，各有自己的图标、特效和声音，也可以在`STORY.skills`中组合出新技能。

<img src="docs/images/skills.png" width="620" alt="34种技能的使用场景">

## 发布

故事不用改，只需选择发布的位置。`dist/`下会生成一个HTML文件。

```bash
python3 tools/pack.py local     # 静态托管，或应用内的网页视图
python3 tools/pack.py pickle    # Pickle小程序
python3 tools/pack.py muse      # Muse空间
python3 tools/pack.py server    # 自己的服务器
```

文件里只包含游戏用到的内容。也可以在Vite和webpack中使用，从GitHub安装即可（[英文说明](docs/PLATFORM.md#only-what-the-game-uses)）。

如何把存档、登录和网络接入自己的服务，见[PLATFORM.md（英文）](docs/PLATFORM.md)。可运行的服务器示例在[`examples/server`](examples/server/README.md)。

## 当前状态

- 在桌面版Chromium中以手机屏幕尺寸进行自动测试。真实的Android和iOS设备、Pickle和Muse尚未充分测试
- 界面按竖屏设计
- `examples/server`只是起点，正式服务还需要什么，请看其中的README

## 许可证

- **代码**：[MIT](LICENSE)
- **画面、声音和地图数据**：[CC0 1.0](LICENSE-ASSETS)，无需署名

用这个工具包制作的游戏归制作者所有，可以商用。MIT要求的版权声明位于引擎文件开头，用`tools/pack.py`打包时会自动带上，请不要删除。

画面和声音是与AI（Claude）一起用代码制作的。

## 联系方式

okchangwon · [punchto@gmail.com](mailto:punchto@gmail.com)

问题和建议请提交到[Issues](../../issues)，可以用中文。
