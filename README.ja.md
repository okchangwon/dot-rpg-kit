<div align="center">

# Dot RPG Kit

**マップを描いて、物語を書けば、ドット絵RPGができあがる**

絵、音、戦闘、店、クエスト、セーブ、協力プレイまで、すべて入っています。<br>
外部ライブラリも画像ファイルも使わず、ブラウザでそのまま動きます。

<img src="docs/images/battle.gif" width="600" alt="星明かりの湖畔で、銀髪の剣士が稲妻、氷、隕石、光の柱でドラゴンと戦う場面">

**[▶ すぐに遊ぶ](https://okchangwon.github.io/dot-rpg-kit/)** · [Five Heroes（韓国語）](https://okchangwon.github.io/dot-rpg-kit/five/) · [Woke Up as the Hero（英語・韓国語）](https://okchangwon.github.io/dot-rpg-kit/awake/?lang=en) · [プレイグラウンド](https://okchangwon.github.io/dot-rpg-kit/kit/?lang=ja)

[English](README.md) · [한국어](README.ko.md) · **日本語** · [简体中文](README.zh.md)

[はじめかた](#はじめかた) · [ガイド（英語）](docs/GUIDE.md) · [いろいろな場所で動かす（英語）](docs/PLATFORM.md) · [アセット（英語）](docs/ASSETS.md) · [変更履歴](CHANGELOG.md) · [ライセンス](#ライセンス)

</div>

> この日本語訳は、まだネイティブの方に確認してもらっていません。ゲーム画面やこの文章で不自然な表現を見つけたら、[イシュー](../../issues)で教えてください。くわしいガイドは英語と韓国語のみです。

## 入っているもの

- 🎨 **コードで描いたアセット**: 人物31人、モンスター34種（ボス6体）、オブジェクト219個、地形60種、アイテム98個、エフェクト71種
- 🗺️ **マップエディター**: 指で塗ると境目が自動でつながります。14のテーマと8種類の町から自動生成もできます
- ⚔️ **すぐに使えるゲーム機能**: リアルタイム戦闘、34のスキル、装備、店、クエスト、会話、昼と夜、天気
- 🎵 **サウンド**: その場で演奏されるBGM17曲と効果音41種。文字でメロディーを書いて新しい曲を作れます
- 🪵 **ドット絵のウィンドウ**: 木、羊皮紙、石、魔法書。自分で描いた枠も使えます
- 🌏 **4つの言語**: 日本語、英語、韓国語、簡体字中国語。ひとつだけでも、いくつか選んでプレイヤーに切り替えてもらうこともできます
- 💾 **選べるセーブ方式**: プレイヤーがセーブ、オート、リアルタイム、セーブなし
- 👥 **いっしょに遊ぶ**: 友だちとの協力プレイから、サーバーが判定するオンラインゲームまで
- 🤖 **AIエージェントに対応**: ルール、設計ノート、チェックツールつき。ひとことの依頼から完成したゲームを作れます
- 📦 **どこでも動く**: 手元の端末、静的ホスティング、ピックルのミニアプリ、ミューズスペース、claude.aiのアーティファクト、自分のサーバー

<img src="docs/images/worlds.png" alt="昼、夕暮れ、夜の村と、雪原、秋の森">

## はじめかた

```bash
git clone https://github.com/okchangwon/dot-rpg-kit.git
cd dot-rpg-kit
```

gitを使わない場合は[zipをダウンロード](https://github.com/okchangwon/dot-rpg-kit/archive/refs/heads/main.zip)してください。インストールは不要です。ファイルをブラウザで開くだけです。

| ファイル | 内容 |
|---|---|
| `kit.html` | サンプルゲーム、マップエディター、見た目の編集、アセット一覧、ガイド |
| `game/index.html` | あなたのゲーム。`game/story.js`に書いた物語が動きます |

`kit.html`の右上で日本語に切り替えられます。サンプルゲームの物語とガイドは英語と韓国語です。

## AIエージェントに作ってもらう

コードが書けなくても大丈夫です。このフォルダーをコーディングエージェント（Claude Code、Codex、Cursorなど）で開いて、作りたいものを伝えてください。

> 鈴をなくした猫の、ほのぼのした15分のゲームを日本語で作って。

> 雪の村の、少しこわい話。怪物は、実はやさしかったという結末で。

> 釣り人のサブクエストを足して、ボスを少し弱くして。

エージェントは[`AGENTS.md`](AGENTS.md)を読んで進めます。まず計画し、用意された素材だけを使い、最後に点検します。

- [**設計ノート（英語）**](docs/DESIGN.md): 物語の形、クエストのひねり、レベルデザイン、戦闘のバランス
- **チェックツール**: `python3 tools/check.py`が、行けない場所、存在しない名前、終わらないクエスト、不公平な戦闘を見つけます。さらにすべての会話とイベントを実際に動かし、マップごとに画像を残します

## はじめてのゲーム

`game/story.js`を次の内容に置き換えて、`game/index.html`を開いてください。

```js
window.STORY = K => {
  const field = K.autoMap('meadow', 28, 34, 3);      // テーマ、幅、高さ、形の番号
  return {
    id: 'my-game', languages: ['ja'], title: 'はじめてのゲーム',
    start: { map: 'home', at: field.entry, hour: 10 },
    hero: { sprite: 'rogue', name: 'ハリン', hp: 30, mp: 12, atk: 4 },
    quests: { first: { name: '小さな頼みごと', steps: ['ゼリーを2個集める'], need: { jelly: 2 }, reward: { gold: 50 } } },
    maps: {
      home: {
        name: 'はじまりの草原', layout: field,
        monsters: [{ type: 'slime', at: field.spots[1], count: 3 }],
        npcs: [{ id: 'isak', sprite: 'farmer', at: [field.entry[0], field.entry[1] - 3], talk: async g => {
          if (!g.quest('first')) { await g.say('isak', 'スライムのゼリーを2個、集めてくれないか？'); g.quest('first', 1); }
          else if (await g.questDone('first')) await g.say('isak', 'ありがとう！');
          else await g.say('isak', 'ゼリーはまだかい？');
        } }]
      }
    }
  };
};
```

くわしい書き方は[ガイド（英語）](docs/GUIDE.md)、名前の一覧は[IDS.md](docs/IDS.md)、長い例は[`game/story-sample.js`](game/story-sample.js)にあります。

<img src="docs/images/tools.png" alt="マップエディター、見た目の編集、モンスターとオブジェクトの一覧">

## 言語

```js
languages: ['ja'],                // 日本語だけ。文字をそのまま書きます
languages: ['ja', 'en'],          // いくつか。プレイヤーが設定で切り替えられます
askLanguage: true,                // はじめて開いたときに一度だけたずねます

title: { ja: 'はじめてのゲーム', en: 'My First Game' },   // いくつか使うときは、それぞれ書きます
```

メニュー、アイテム、モンスターの名前も切り替わります。使える言語は`ja`、`en`、`ko`、`zh`です。

## 自分らしいゲームに

装備スロット、能力値、メニュー、計算式、色、ウィンドウの形は`STORY.system`で変えられます。`kit.html`の**見た目**タブで見ながら変えて、コードをコピーすることもできます。

<img src="docs/images/screens.png" alt="会話、かばん、ステータス、店の画面">
<img src="docs/images/skins.png" alt="木、羊皮紙、石、魔法書のウィンドウ">

現代と別の世界を行き来する物語も作れます。

<img src="docs/images/modern.png" alt="ワンルーム、夜の通り、魔法陣、同じ通りの昔の姿">

魔法、剣術、武術、弓術、補助を合わせてスキルは34種類。それぞれに絵、エフェクト、音があり、`STORY.skills`で新しく組み立てられます。

<img src="docs/images/skills.png" width="620" alt="34のスキルを使っている場面">

## 公開する

物語はそのままで、公開する場所を選ぶだけです。`dist/`の下にHTMLファイルがひとつできます。

```bash
python3 tools/pack.py local     # 静的ホスティング、アプリのWebView
python3 tools/pack.py pickle    # ピックルのミニアプリ
python3 tools/pack.py muse      # ミューズスペース
python3 tools/pack.py server    # 自分のサーバー
```

ファイルにはゲームで使うものだけが入ります。ViteとwebpackでもGitHubからインストールして使えます（[英語の説明](docs/PLATFORM.md#only-what-the-game-uses)）。

セーブ、ログイン、通信を自分のサービスにつなぐ方法は[PLATFORM.md（英語）](docs/PLATFORM.md)、動くサーバーの例は[`examples/server`](examples/server/README.md)にあります。

## いまの状態

- デスクトップ版Chromiumで、スマホの画面サイズにして自動テストしています。実際のAndroidとiOS、ピックル、ミューズではまだ十分に確認できていません
- 縦向きの画面に合わせて作られています
- `examples/server`は出発点です。公開サービスに必要なことは、そのREADMEにまとめています

## ライセンス

- **コード**: [MIT](LICENSE)
- **絵、音、マップデータ**: [CC0 1.0](LICENSE-ASSETS)。クレジットの表記は不要です

このキットで作ったゲームは作った人のもので、商用利用もできます。MITが求める著作権表示はエンジンのファイルの先頭にあり、`tools/pack.py`でまとめると自動でついていきます。消さずに残してください。

絵と音は、AI（Claude）といっしょにコードで作りました。

## 連絡先

okchangwon · [punchto@gmail.com](mailto:punchto@gmail.com)

不具合や提案は[イシュー](../../issues)へどうぞ。日本語でもかまいません。
