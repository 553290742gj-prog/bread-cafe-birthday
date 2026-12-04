/* ============================================================
 *  这里是你要改的内容（只改引号里的文字就行）
 * ============================================================ */
window.GIFT = {
  // 她的称呼 / 你的署名
  toName: "小面包",
  fromName: "叮当",

  // 生日零点（北京时间），到点之前页面只显示倒计时
  // 想自己提前预览：在网址后面加 ?preview=1   想从头再看一遍：加 ?reset=1
  unlockAt: "2026-12-05T00:00:00+08:00",

  // ---------- 手写信 ----------
  // 每一项是一段。用 [[ ]] 括起来的词会变成可以点的小贴纸（点一下会冒出小面包）。
  letter: {
    greeting: "",
    paragraphs: [
      "祝世界上最好的主包生日快乐！！很遗憾今年的生日叮当也没法给主包过，但是我相信有阿姨和叔叔陪着的生日也会是一个[[超级完美的生日]]！",
      "新的一岁，我也会一如既往得给主包带来快乐与幸福，主包只管享受就好！",
      "再一次祝我最最最喜欢的主包生日快乐🎂🎂我会如真的太阳那般永恒，继续当一个独属于主包的[[小太阳]]🌅。"
    ],
    sign: "主包的小叮当",
    date: "2026.12.05"
  },

  // ---------- 开场 NPC 台词 ----------
  // face 可选：default / listening / encouragement / help / wait / not_ready / restart
  intro: [
    { face: "default",       text: "叮铃——欢迎光临 Bread Café！今天是特别营业日哦。" },
    { face: "listening",     text: "嗯？你问我为什么长得跟你这么像？" },
    { face: "encouragement", text: "嘿嘿，这个秘密……先看看第一份档案就知道啦。" },
    { face: "help",          text: "今天店里准备了七道“菜”，要一道一道慢慢享用哦。" }
  ],

  // ---------- 每一章结束后，NPC 出来串场的台词 ----------
  interludes: [
    [ { face: "encouragement", text: "没错，我就是照着你做出来的！这家店的店长原型，就是你～" },
      { face: "help",          text: "那么第一道——生日蛋糕，已经端上来了！" } ],
    [ { face: "listening",     text: "许了什么愿呀？……不说也没关系，我替你保密。" },
      { face: "wait",          text: "对了，刚刚有位客人托我转交一封信给你。" } ],
    [ { face: "not_ready",     text: "（偷偷擦眼泪）……我才没有偷看信的内容呢！" },
      { face: "default",       text: "接下来，我在店里翻到了一本《小面包的生日日记》，一起看看吧。" } ],
    [ { face: "encouragement", text: "每一页都好可爱！" },
      { face: "help",          text: "今天店里还到了一批限定卡包，送你两包，试试手气？" } ],
    [ { face: "default",       text: "抽到的券记得截图找叮当兑换哦，长期有效！" },
      { face: "listening",     text: "下一站有点安静……是你们的存档。" } ],
    [ { face: "wait",          text: "存档还没写完呢，明年还要继续更新。" },
      { face: "restart",       text: "最后，还有一份可以带走的礼物——" } ]
  ],

  // ---------- 插图（生日日记） ----------
  illustrations: [
    { src: "assets/img/ill1_cake.webp",   caption: "许个愿，再一口气吹灭它" },
    { src: "assets/img/ill2_bake.webp",   caption: "今日特供：小熊生日面包" },
    { src: "assets/img/ill3_gift.webp",   caption: "拆礼物的时候最开心了" },
    { src: "assets/img/ill4_window.webp", caption: "在很远的地方，也有烟花为你放" }
  ],

  // ---------- 合照 ----------
  photos: [
    { src: "assets/img/photo_instax.webp", caption: "毕业那天的拍立得" },
    { src: "assets/img/photo_cap.webp",    caption: "帽子要戴正哦" },
    { src: "assets/img/photo_shelf.webp",  caption: "一起拍的大头贴" }
  ],

  // ---------- 卡包：生日券 ----------
  // rarity: R / SR / SSR / UR ； 第一包最后一张 UR 是保底
  cards: [
    { rarity: "R",   glyph: "骞", name: "张骞",   title: "凿空西域", coupon: "跨国投喂券", desc: "寄一箱家乡零食到你那边，解馋专用。" },
    { rarity: "R",   glyph: "羽", name: "陆羽",   title: "茶圣",     coupon: "奶茶券",     desc: "请你喝一杯奶茶，甜度随你挑。" },
    { rarity: "R",   glyph: "冲", name: "祖冲之", title: "精算大师", coupon: "作业救援券", desc: "帮你检查一次作业 / 排一次 PPT。" },
    { rarity: "R",   glyph: "迁", name: "司马迁", title: "史家之绝唱", coupon: "御用摄影券", desc: "帮你拍一组好看的照片，再负责修图。" },
    { rarity: "SR",  glyph: "轼", name: "苏轼",   title: "首席美食家", coupon: "干饭券",   desc: "下次见面，请你吃一顿想吃的。" },
    { rarity: "SR",  glyph: "白", name: "李白",   title: "斗酒诗百篇", coupon: "打油诗券", desc: "现场为你写一首生日打油诗，不好听不收钱。" },
    { rarity: "SR",  glyph: "亮", name: "诸葛亮", title: "锦囊妙计", coupon: "锦囊券",     desc: "遇到难题的时候，找我出主意一次。" },
    { rarity: "SR",  glyph: "和", name: "郑和",   title: "七下西洋", coupon: "旅行攻略券", desc: "想去哪儿玩，帮你做一份完整攻略。" },
    { rarity: "SSR", glyph: "达", name: "达·芬奇", title: "全能画师", coupon: "专属画像券", desc: "为你画一张专属头像，改到满意为止。" },
    { rarity: "UR",  glyph: "面", name: "小面包", title: "千亿分之一", coupon: "今日主角券", desc: "八十亿人里只有一个你。今天一整天，你就是主角。", img: "assets/img/ill6_poster.webp" }
  ],

  // ---------- 片尾制作名单 ----------
  credits: [
    ["店长原型", "小面包"],
    ["策划 · 文案 · 写信的人", "叮当"],
    ["店长 NPC", "小面包（像素级还原）"],
    ["特别出演", "腰间的小熊挂件"],
    ["甜点师", "生日蛋糕 × 1"],
    ["卡池设计", "十位历史名人（友情客串）"],
    ["背景音乐", "BossaBossa — Kevin MacLeod"],
    ["鸣谢", "你出现在这个世界上"]
  ]
};
