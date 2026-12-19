window.MILK_CHAPTERS=window.MILK_CHAPTERS||{};
window.MILK_CHAPTERS[4]={
  "entry": "c4-shift-1",
  "states": {
    "c4-a": {
      "art": "c4-day",
      "mood": "entrance",
      "speaker": "ゆい",
      "line": "卓上スタンド、これなら机の手前で角度を止められそう。今日は手元だけ映して遊びたい。",
      "next": "c4-b"
    },
    "c4-b": {
      "art": "c4-day",
      "mood": "entrance",
      "speaker": "店員",
      "line": "スマホを逆側へ振ると、机の左奥まで拾うことがあります。置き場所をマークしておくと安心ですよ。",
      "next": "c4-shoptest"
    },
    "c4-shoptest": {
      "art": "c4-day",
      "mood": "entrance",
      "speaker": "ゆい",
      "line": "いま店員さんが動いたら、ケースのガラスに映って見えました。真後ろじゃなくても拾うんですね。",
      "next": "c4-shopreply"
    },
    "c4-shopreply": {
      "art": "c4-day",
      "mood": "entrance",
      "speaker": "店員",
      "line": "そう。実物が見えない角度でも、ガラスに跳ね返ってきます。映したい物を寄せる方が楽ですよ。",
      "next": "c4-shop-contin-1"
    },
    "c4-c": {
      "art": "c4-day",
      "mood": "entrance",
      "speaker": "ゆい",
      "line": "画面に収まらない積み荷が家にあるし、窓も意外と反射する。背伸びしない画角を決めておこう。",
      "next": "c4-daychoose"
    },
    "c4-daychoose": {
      "art": "c4-day",
      "mood": "entrance",
      "speaker": "ゆい",
      "line": "家にある本でも固定できる。道具に任せる？ 今日だけ工夫してみる？",
      "next": null,
      "choices": [
        [
          "卓上スタンドを選ぶ",
          "c4-stand"
        ],
        [
          "家の本とカップで工夫する",
          "c4-books"
        ]
      ]
    },
    "c4-stand": {
      "art": "c4-day2",
      "mood": "relief",
      "speaker": "ゆい",
      "line": "安全なのは机の端からここまで。スタンドの足をテープで囲んだら迷わないよね。",
      "next": "c4-stand2"
    },
    "c4-stand2": {
      "art": "c4-day2",
      "mood": "entrance",
      "speaker": "ゆい",
      "line": "段ボールの宛名は机の外。カップは机の中。両方一緒に映らないよう、まず試し撮り。",
      "next": "c4-stand3"
    },
    "c4-stand3": {
      "art": "c4-day2",
      "mood": "relief",
      "speaker": "ゆい",
      "line": "よし、試し撮りにはカップと指だけ。宅配がもう一個来ても、箱を足元に置く場所だけは開けとこう。",
      "next": "c4-start"
    },
    "c4-books": {
      "art": "c4-day2",
      "mood": "joy",
      "speaker": "ゆい",
      "line": "二冊でスマホを挟んで、カップで支える。ちょっと自慢したい工夫なのに、名前は『ずっこけた書棚』。",
      "next": "c4-books2"
    },
    "c4-books2": {
      "art": "c4-day2",
      "mood": "entrance",
      "speaker": "ゆい",
      "line": "この向きだけは確認した。横に倒すと奥の荷物まで見えるから、その場では固定にしよう。",
      "next": "c4-books3"
    },
    "c4-books3": {
      "art": "c4-day2",
      "mood": "relief",
      "speaker": "ゆい",
      "line": "本の位置を机にメモ。これ、剥がしたら全部元通りだし、買った道具より気が楽なのはいいな。",
      "next": "c4-start"
    },
    "c4-start": {
      "art": "c4-live",
      "mood": "entrance",
      "speaker": "みるく",
      "line": "こんばんは。今日なにするか当てて。ヒントはこの道具、変な顔してる。買った理由と作った理由は、たぶん別。",
      "next": "c4-show-setup-1",
      "chat": [
        [
          "ねむポテ",
          "クリップ？"
        ],
        [
          "ツン",
          "その変な顔に呼ばれてきた"
        ]
      ]
    },
    "c4-show": {
      "art": "c4-live",
      "mood": "entrance",
      "speaker": "みるく",
      "line": "部屋も映して？ 今日は手元の約束だったなあ。配信の前に、宛名を剥がしてない箱も届いたし。",
      "next": "c4-clue",
      "chat": [
        [
          "こむぎ",
          "後ろの棚どうなってるんだろ"
        ],
        [
          "こはる餅",
          "手元だけでも好き"
        ],
        [
          "通り雨",
          "顔出し勢の方が気前いい"
        ]
      ]
    },
    "c4-clue": {
      "art": "c4-live2",
      "mood": "evasive",
      "speaker": "みるく",
      "line": "この位置なら机の上だけ。サービスしようと思えば広げられるけど、窓の反射も広がるんだよね。",
      "next": "c4-frame-talk-1",
      "chat": [
        [
          "ツン",
          "一瞬だけ！"
        ],
        [
          "通り雨",
          "窓もええやん"
        ],
        [
          "はる",
          "机の別角度でも見たい"
        ]
      ]
    },
    "c4-jam": {
      "art": "c4-live2",
      "mood": "entrance",
      "speaker": "みるく",
      "line": "見せる範囲は私が決める。期待まで消したくはないから、何を代わりに見せるかだ。",
      "next": null,
      "choices": [
        [
          "道具の用途当てで盛り上げる",
          "c4-good1"
        ],
        [
          "机の上だけ別アングルに",
          "c4-good2"
        ],
        [
          "引きで部屋を一瞬だけ見せる",
          "c4-bad1"
        ]
      ]
    },
    "c4-good1": {
      "art": "c4-good1",
      "mood": "joy",
      "speaker": "みるく",
      "line": "袋を閉じるクリップです。勝った皆さん、おめでとう！ 賞品は、袋がちゃんと閉じる安心感！",
      "next": "c4-clip-turn-1",
      "chat": [
        [
          "こはる餅",
          "うちに一番欲しいもの"
        ],
        [
          "ツン",
          "生活クイズに敗北"
        ]
      ]
    },
    "c4-good1b": {
      "art": "c4-good1",
      "mood": "entrance",
      "speaker": "みるく",
      "line": "お部屋全部じゃなくても、面白い物ならこの机の上にあるよ。次は当ててもらえる物を探しとく。",
      "next": "advance",
      "count": true,
      "gain": 15000
    },
    "c4-good2": {
      "art": "c4-good2",
      "mood": "relief",
      "speaker": "みるく",
      "line": "ここまでなら机。回したカップの裏、よーく見ると顔に見える。……私よりすました顔してる。",
      "next": "c4-cup-turn-1",
      "chat": [
        [
          "はる",
          "本当に顔あるｗ"
        ],
        [
          "こむぎ",
          "期待した方向と違ったけど好き"
        ]
      ]
    },
    "c4-good2b": {
      "art": "c4-good2",
      "mood": "entrance",
      "speaker": "みるく",
      "line": "後ろを見せなくても、こっち側はいっしょに覗ける。今度、このカップに名前つける枠やろうかな。",
      "next": "advance",
      "count": true,
      "gain": 17000
    },
    "c4-bad1": {
      "art": "c4-bad1",
      "mood": "evasive",
      "speaker": "みるく",
      "line": "ちょっとだけね。箱は画角から外して……これなら、引きで映しても大丈夫かな。",
      "next": "c4-bad1b",
      "chat": [
        [
          "ツン",
          "引きの回、たのしみ"
        ]
      ]
    },
    "c4-bad1b": {
      "art": "c4-bad1",
      "mood": "entrance",
      "speaker": "こはる餅",
      "line": "箱の位置だけ見た気がするけど、窓の側は大丈夫？",
      "next": "c4-bad1c"
    },
    "c4-bad1c": {
      "art": "c4-bad1",
      "mood": "evasive",
      "speaker": "みるく",
      "line": "段ボールは直接見えないよ。いまのは、机と窓枠だけ。はい、一瞬だけ、ここまで広げます。",
      "next": "c4-bad2"
    },
    "c4-bad2": {
      "art": "c4-bad2",
      "mood": "shock",
      "speaker": "みるく",
      "line": "うわ、窓に箱の側面が映ってる！ 向きを変えたから大丈夫って、カメラだけ見てた！",
      "next": "c4-bad2b",
      "mark": "💧",
      "chat": [
        [
          "はる",
          "画面を閉じて"
        ],
        [
          "ねむポテ",
          "今は何も言わなくていいよ"
        ]
      ]
    },
    "c4-bad2b": {
      "art": "c4-bad2",
      "mood": "shock",
      "speaker": "みるく",
      "line": "カメラは机に戻した！ でも今、見えたってコメント読みそうになった。念のため、いったん枠を閉じます。",
      "next": "c4-bad2c"
    },
    "c4-bad2c": {
      "art": "c4-bad2",
      "mood": "entrance",
      "speaker": "ツン",
      "line": "いまの一瞬、再生バーを戻すと見えちゃうかも。枠閉じてからアーカイブも確認して。",
      "next": "c4-bad-confirm-1"
    },
    "c4-bad3a": {
      "art": "c4-bad3",
      "mood": "fail",
      "speaker": "みるく",
      "line": "閉じた。アーカイブも下げた。広げるのは指一本、片づけるのはボタン三つ。全然、同じ速さじゃない。",
      "next": "c4-bad-wrap-1"
    },
    "c4-bad3": {
      "art": "c4-bad3",
      "mood": "fail",
      "speaker": "みるく",
      "line": "画面を閉じた。一瞬のつもりでも、録画じゃ「ここから何度でも見られる」の入口だったんだ。",
      "next": null,
      "count": true,
      "choices": [
        [
          "章のはじめに戻る",
          "retry"
        ]
      ],
      "chat": [
        [
          "ツン",
          "一瞬、取り消せないのか"
        ],
        [
          "こはる餅",
          "机までで十分だよ"
        ]
      ]
    },
    "c4-shift-1": {
      "art": "c4-job1",
      "mood": "relief",
      "speaker": "先輩",
      "line": "ステージ袖の人に呼ばれたけど、まず搬入口の通路を空けよう。ケースを外へ出せば、幕を運ぶ班がやっと中に入れる。",
      "next": "c4-shift-2"
    },
    "c4-shift-2": {
      "art": "c4-job1",
      "mood": "relief",
      "speaker": "ゆい",
      "line": "黒い箱が音響。銀の箱は照明。見た目が似てるのに、中身の値段と運ぶ場所だけ全然ちがいますね。うっかりできない箱たちだ。",
      "next": "c4-shift-3"
    },
    "c4-shift-3": {
      "art": "c4-job1",
      "mood": "relief",
      "speaker": "新人",
      "line": "ケーブル入りの大きい方、先輩と一緒に運びます。ゆいさんは入口で幕の人を待ってて。……あれ、台車は？",
      "next": "c4-shift-4"
    },
    "c4-shift-4": {
      "art": "c4-job1",
      "mood": "relief",
      "speaker": "先輩",
      "line": "向こうが一台使ってる。これ、無理に早く終わらせようとしなくていいからね。大きい箱は来てから動かそう。",
      "next": "c4-shift-5"
    },
    "c4-shift-5": {
      "art": "c4-job2",
      "mood": "joy",
      "speaker": "ゆい",
      "line": "このケースだけなら持てました。幕の人が来る前に、奥の白いテープの手前まで置いちゃっていいですか？",
      "next": "c4-shift-6"
    },
    "c4-shift-6": {
      "art": "c4-job2",
      "mood": "shock",
      "speaker": "新人",
      "line": "持てましたって、まだ台車の話してましたよね？ 僕、持ち手に手を掛けただけなのに、もう向こうのテープが見えます。",
      "next": "c4-shift-7"
    },
    "c4-shift-7": {
      "art": "c4-job2",
      "mood": "relief",
      "speaker": "先輩",
      "line": "そばの荷物も避けたね。こっちが動き出すより先に、通り道ができてる。今日、段取り表の方が遅刻してるぞ。",
      "next": "c4-shift-8"
    },
    "c4-shift-8": {
      "art": "c4-job2",
      "mood": "relief",
      "speaker": "ゆい",
      "line": "ケースが動くと急に人が横を通りますね。ちょっと待ちましょう。いま私が置き方を変えれば、幕を曲げなくて済みそう。",
      "next": "c4-shift-9"
    },
    "c4-shift-9": {
      "art": "c4-job3",
      "mood": "relief",
      "speaker": "新人",
      "line": "正面からは箱の裏、見えません。なのにガラス扉の側に立つと、裏の色まで見える。今ので隠せたと思いました。",
      "next": "c4-shift-10"
    },
    "c4-shift-10": {
      "art": "c4-job3",
      "mood": "relief",
      "speaker": "先輩",
      "line": "通路を空けても、見える所は別だね。会場写真は箱を入れずに撮って。ガラスの向こうまで写ると、裏方の荷物も表に出る。",
      "next": "c4-shift-11"
    },
    "c4-shift-11": {
      "art": "c4-job3",
      "mood": "relief",
      "speaker": "ゆい",
      "line": "使う範囲だけ朝いちばんに決めておけば、途中で見せてって言われても慌てないか。……あ、これ家の机でも同じだ。",
      "next": "c4-shift-12"
    },
    "c4-shift-12": {
      "art": "c4-job3",
      "mood": "relief",
      "speaker": "新人",
      "line": "今日はケースを片づけたし、次は撮る場所を決める係もやります。あっちで腕を振るので、ガラスに入ったら教えて！",
      "next": "c4-shift-13"
    },
    "c4-shift-13": {
      "art": "c4-job3",
      "mood": "relief",
      "speaker": "ゆい",
      "line": "入った。本人は見えてないのに、手だけ元気に映ってる！　角度だけ決めても、反射の確認は別にやるんですね。",
      "next": "c4-a"
    },
    "c4-shop-contin-1": {
      "art": "c4-day",
      "mood": "relief",
      "speaker": "ゆい",
      "line": "会場だとケースの側面が見えたけど、家の窓だと机も端末も映る。人がいないからって、画面の外に物がないわけじゃない。",
      "next": "c4-shop-contin-2"
    },
    "c4-shop-contin-2": {
      "art": "c4-day",
      "mood": "relief",
      "speaker": "店員",
      "line": "いつも置いてある側と、今日届いた物の側を決めてしまうといいです。スタンドは回すためにも、回さないためにも使えますよ。",
      "next": "c4-shop-contin-3"
    },
    "c4-shop-contin-3": {
      "art": "c4-day",
      "mood": "relief",
      "speaker": "ゆい",
      "line": "道具って何でも映すものだと思ってた。映したい所だけ撮りたくて探すなら、家の本に出番をあげてもいいな。",
      "next": "c4-c"
    },
    "c4-show-setup-1": {
      "art": "c4-live",
      "mood": "relief",
      "speaker": "みるく",
      "line": "今日は二人で準備した気分になりたい。私が映せる範囲を決めるから、みんなは画面の中の面白い物を探して！",
      "next": "c4-show-setup-2",
      "chat": [
        [
          "こはる餅",
          "カップの取っ手が耳"
        ],
        [
          "はる",
          "もう顔がみえる"
        ]
      ]
    },
    "c4-show-setup-2": {
      "art": "c4-live",
      "mood": "relief",
      "speaker": "みるく",
      "line": "耳ですか？　この角度だと持ち上げる所だったのに、そう言われると急にこっちを聴いてる。下手な声は出せないね。",
      "next": "c4-show-setup-3",
      "chat": [
        [
          "ツン",
          "カップに本気で話しかけてる"
        ],
        [
          "こむぎ",
          "いま来た。カップに？"
        ]
      ]
    },
    "c4-show-setup-3": {
      "art": "c4-live",
      "mood": "relief",
      "speaker": "みるく",
      "line": "ちょっと手を振ってみて。画面越しだから、もちろん見えないけど。私は窓に自分の手が映ってて、すぐ二人分になった。",
      "next": "c4-show-setup-4",
      "chat": [
        [
          "はる",
          "こっちも振ったよ"
        ],
        [
          "ねむポテ",
          "合わせて腕が三本以上"
        ]
      ]
    },
    "c4-show-setup-4": {
      "art": "c4-live",
      "mood": "relief",
      "speaker": "みるく",
      "line": "待って、カップの次は袋を閉じる道具。袋の中身は見せません。道具だけで何か当たったら、夕飯の名探偵です。",
      "next": "c4-show",
      "chat": [
        [
          "こはる餅",
          "いきなり肩書きがつく"
        ],
        [
          "ツン",
          "袋の中で賭けるな"
        ]
      ]
    },
    "c4-frame-talk-1": {
      "art": "c4-live2",
      "mood": "relief",
      "speaker": "みるく",
      "line": "後ろは雑じゃないって言いたいけど、寝る前に見たら私自身びっくりしそう。部屋を見ないで驚く方法、ほかにないかな。",
      "next": "c4-frame-talk-2",
      "chat": [
        [
          "ツン",
          "一瞬だけ引きは？"
        ],
        [
          "ねむポテ",
          "何か別角度がいい"
        ]
      ]
    },
    "c4-frame-talk-2": {
      "art": "c4-live2",
      "mood": "relief",
      "speaker": "みるく",
      "line": "道具の使い方は、みんなが当てるまで見ないで。斜めから机だけ映すなら、まだ答えを隠しつつ近づけそう。",
      "next": "c4-frame-talk-3",
      "chat": [
        [
          "はる",
          "手元でもカメラ回せるの？"
        ],
        [
          "ツン",
          "急に枠どうしで対決するなｗ"
        ]
      ]
    },
    "c4-frame-talk-3": {
      "art": "c4-live2",
      "mood": "relief",
      "speaker": "みるく",
      "line": "ケースに入れた物でも、ガラスに返ってくると見える。そう教わったから、触るのは少しだけ。どこまでならおもしろい？",
      "next": "c4-frame-talk-4",
      "chat": [
        [
          "こむぎ",
          "背景より道具の正体が気になる"
        ],
        [
          "通り雨",
          "窓まで入れて！"
        ],
        [
          "委員長たま",
          "詮索はやめて。以後この話禁止"
        ]
      ]
    },
    "c4-frame-talk-4": {
      "art": "c4-live2",
      "mood": "relief",
      "speaker": "みるく",
      "line": "見たいって聞くのはいいよ、範囲は私が決めます。先回りして全部禁止にしなくて大丈夫。今日はどれで驚いてもらおう。",
      "next": "c4-jam",
      "chat": [
        [
          "ツン",
          "引きだと新発見あるかも"
        ],
        [
          "こはる餅",
          "机の違う見え方も好き"
        ]
      ]
    },
    "c4-clip-turn-1": {
      "art": "c4-good1",
      "mood": "relief",
      "speaker": "みるく",
      "line": "閉じる所を撮りたいから、袋の端だけ出します。出来た。これだけで「カメラは勝った」顔できる。テレビ通販もきっと泣いてます。",
      "next": "c4-clip-turn-2",
      "chat": [
        [
          "はる",
          "泣くとしても安心感のせい"
        ],
        [
          "ツン",
          "賞品が増えてない"
        ]
      ]
    },
    "c4-clip-turn-2": {
      "art": "c4-good1",
      "mood": "relief",
      "speaker": "みるく",
      "line": "道具に顔があるって言った人、ほら、広げるとこっち。……怒ってる？ ずっと開いてる袋が許せないタイプかな。",
      "next": "c4-clip-turn-3",
      "chat": [
        [
          "ねむポテ",
          "みるくに閉めてもらって喜んでる"
        ],
        [
          "こむぎ",
          "名前は封印さん"
        ]
      ]
    },
    "c4-clip-turn-3": {
      "art": "c4-good1",
      "mood": "relief",
      "speaker": "みるく",
      "line": "じゃあ封印さん、今日は本名ふせていい？ 次また面白い物を一個選ぶから、狭い画面でも探偵は続けてね。",
      "next": "c4-good1b",
      "chat": [
        [
          "こはる餅",
          "名探偵、継続します"
        ]
      ]
    },
    "c4-cup-turn-1": {
      "art": "c4-good2",
      "mood": "relief",
      "speaker": "みるく",
      "line": "名前どうする？ みるくがカップを回すと「それ、初対面の人の距離じゃない」って言われたの、いまも根に持ってます。",
      "next": "c4-cup-turn-2",
      "chat": [
        [
          "ツン",
          "まだ三回しか会ってないカップ"
        ],
        [
          "はる",
          "取っ手もちょっと人見知り"
        ]
      ]
    },
    "c4-cup-turn-2": {
      "art": "c4-good2",
      "mood": "relief",
      "speaker": "みるく",
      "line": "顔を描いたんじゃなくて、最初から釉薬がこうなってたの。上からだとただのカップ。別角度まで待つと、初対面って変わるね。",
      "next": "c4-cup-turn-3",
      "chat": [
        [
          "こむぎ",
          "部屋見せてって言ったけど大満足"
        ],
        [
          "こはる餅",
          "カップがゲスト"
        ]
      ]
    },
    "c4-cup-turn-3": {
      "art": "c4-good2",
      "mood": "relief",
      "speaker": "みるく",
      "line": "これ以上引かなくても面白かったなら、よかった。今日の「見せて」は机の端で止めたけど、話まで止めることないね。",
      "next": "c4-good2b",
      "chat": [
        [
          "ねむポテ",
          "次もその端で待つね"
        ]
      ]
    },
    "c4-bad-confirm-1": {
      "art": "c4-bad2",
      "mood": "relief",
      "speaker": "みるく",
      "line": "いま見えたかもしれない部分を説明したら、説明の方がもっと親切に知らせちゃう。黙って切る。一回、内容は追いません。",
      "next": "c4-bad3a",
      "chat": [
        [
          "ねむポテ",
          "それでいいよ"
        ],
        [
          "ツン",
          "戻ってからでいい"
        ]
      ]
    },
    "c4-bad-wrap-1": {
      "art": "c4-bad3",
      "mood": "relief",
      "speaker": "みるく",
      "line": "スタンドはちゃんと仕事をした。回すって決めたのは私。次は見ない所の確認までしてから、カメラに触る。",
      "next": "c4-bad3",
      "chat": [
        [
          "こはる餅",
          "切ったのは正解だったよ"
        ]
      ]
    }
  }
};
