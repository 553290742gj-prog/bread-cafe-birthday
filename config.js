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
    { face: "default",       text: "叮铃——欢迎光临 Bread Café！今晚是圣诞季的特别营业，也是你的生日哦。" },
    { face: "listening",     text: "嗯？你问我为什么长得跟你这么像？" },
    { face: "encouragement", text: "嘿嘿，这个秘密……先看看第一份档案就知道啦。" },
    { face: "help",          text: "今晚店里准备了八道“菜”，要一道一道慢慢享用哦。" }
  ],

  // ---------- 每一章结束后，NPC 出来串场的台词 ----------
  interludes: [
    [ { face: "encouragement", text: "没错，我就是照着你做出来的！这家店的店长原型，就是你～" },
      { face: "help",          text: "那么第一道——日式圣诞草莓蛋糕，已经端上来了！" } ],
    [ { face: "listening",     text: "许了什么愿呀？……不说也没关系，我替你保密。" },
      { face: "wait",          text: "对了，刚刚有位客人托我转交一封信给你。" } ],
    [ { face: "default",       text: "信已经帮你好好收起来啦。" },
      { face: "listening",     text: "听说……你很想过一次东京的圣诞？" },
      { face: "encouragement", text: "那今晚，我们就先“云过”一次吧！" } ],
    [ { face: "encouragement", text: "东京的圣诞，好漂亮呀。" },
      { face: "default",       text: "接下来，我在店里翻到了一本《小面包的生日日记》，一起看看吧。" } ],
    [ { face: "encouragement", text: "每一页都好可爱！" },
      { face: "help",          text: "圣诞老人还在店里留了两个礼物卡包，拆开看看？" } ],
    [ { face: "default",       text: "抽到的券记得截图找叮当兑换哦，长期有效！" },
      { face: "listening",     text: "下一站有点安静……是你们的存档。" } ],
    [ { face: "wait",          text: "存档还没写完呢，明年还要继续更新。" },
      { face: "restart",       text: "最后，还有一份可以带走的礼物——" } ]
  ],

  // ---------- 云过东京圣诞 ----------
  tokyo: {
    intro: "你说你也好想过一次东京的圣诞。那今年，先在这里“云过”一次吧——点亮下面三个地方，就能收到一张东京圣诞明信片。",
    spots: [
      { icon: "🗼", name: "东京塔",     text: "圣诞夜的东京塔，会亮起暖暖的橙色灯光。" },
      { icon: "✨", name: "六本木灯饰", text: "榉树坂的蓝白灯饰一直亮到街的尽头，像走进一条星河。" },
      { icon: "🎪", name: "圣诞市集",   text: "木头小屋、热可可和姜饼人，还有一棵好大的圣诞树。" }
    ],
    postcard: "东京的圣诞，先在这里陪你过一次。\n下一次的圣诞没准就是一起过的啦",
    postcardSign: "—— 叮当 · 2026冬"
  },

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
  // glyph 是卡面上的小图标（只用 emoji，不放官方角色图）
  cards: [
    { rarity: "R",   glyph: "🐰", name: "美乐蒂",     title: "三丽鸥",   coupon: "甜品券",     desc: "请你吃一份甜品，想吃什么点什么。" },
    { rarity: "R",   glyph: "🍮", name: "布丁狗",     title: "三丽鸥",   coupon: "布丁券",     desc: "请你吃一个布丁，焦糖要多一点的那种。" },
    { rarity: "R",   glyph: "🐱", name: "小八",       title: "Chiikawa", coupon: "御用摄影券", desc: "帮你拍一组好看的照片，再负责修图。" },
    { rarity: "R",   glyph: "🐻‍❄️", name: "白熊",      title: "角落生物 · San-X", coupon: "冬日暖手券", desc: "天冷了，送你一个暖手宝。" },
    { rarity: "SR",  glyph: "☁️", name: "玉桂狗",     title: "三丽鸥",   coupon: "树洞券",     desc: "不开心的时候随时来吐槽，保证认真听完。" },
    { rarity: "SR",  glyph: "🖤", name: "库洛米",     title: "三丽鸥",   coupon: "坏心情退散券", desc: "心情不好的时候用它，负责把你逗笑。" },
    { rarity: "SR",  glyph: "🐰", name: "乌萨奇",     title: "Chiikawa", coupon: "跨国投喂券", desc: "呀哈！寄一箱家乡零食到你那边，解馋专用。" },
    { rarity: "SR",  glyph: "🐹", name: "吉伊卡哇",   title: "Chiikawa", coupon: "干饭券",     desc: "下次见面，请你吃一顿想吃的。" },
    { rarity: "SSR", glyph: "🎀", name: "凯蒂猫",     title: "三丽鸥",   coupon: "专属画像券", desc: "为你画一张专属头像，改到满意为止。" },
    { rarity: "UR",  glyph: "🍞", name: "小面包",     title: "千亿分之一", coupon: "今日主角券", desc: "八十亿人里只有一个你。今天一整天，你就是主角。", img: "assets/img/ill6_poster.webp" }
  ],

  // ---------- 片尾制作名单 ----------
  credits: [
    ["店长原型", "小面包"],
    ["策划 · 文案 · 写信的人", "叮当"],
    ["店长 NPC", "小面包（像素级还原）"],
    ["特别出演", "腰间的小熊挂件"],
    ["甜点师", "生日蛋糕 × 1"],
    ["卡池", "三丽鸥、San-X、Chiikawa 的小伙伴们（友情客串）"],
    ["背景音乐", "Jingle Bells Calm — Kevin MacLeod (incompetech.com · CC BY 4.0)"],
    ["鸣谢", "你出现在这个世界上"]
  ]
};
