/* =========================================================
   《小象成长记》数据配置：阶段、好友、点心、装扮、汉字库、数学题生成器
   ========================================================= */
(function (global) {
  'use strict';

  const STAGES = {
    baby: {
      id: 'baby',
      order: 0,
      name: '宝宝期',
      icon: '👶',
      banner: '🍼 温暖婴儿房',
      nextStage: 'middle',
      promoteLabel: '升入中一班!',
      targetXp: 100,
      greeting: '咿呀～我是小象宝宝，给我喝香香的奶吧！',
      petLines: [
        '咯咯咯～好痒呀！',
        '大耳朵扇一扇，真舒服～',
        '麻麻抱抱，我还想喝奶！',
        '小鼻子卷起来啦，嘿嘿～'
      ]
    },
    middle: {
      id: 'middle',
      order: 1,
      name: '中一班',
      icon: '🎒',
      banner: '🌈 阳光幼儿园 · 中一班',
      nextStage: 'senior',
      promoteLabel: '升入大一班!',
      targetXp: 100,
      greeting: '耶！我上中一班啦，快来和好朋友一起玩吧！',
      petLines: [
        '中一班有好多好朋友真开心！',
        '我们来玩捉迷藏好不好呀？',
        '分享点心是最棒的小朋友！',
        '看我胖乎乎的坐姿酷不酷～'
      ]
    },
    senior: {
      id: 'senior',
      order: 2,
      name: '大一班',
      icon: '🎓',
      banner: '🏫 阳光幼儿园 · 大一班教室',
      nextStage: 'graduated',
      promoteLabel: '参加毕业典礼!',
      targetXp: 100,
      greeting: '我是大一班的大朋友啦！今天先上数学课还是语文课呢？',
      petLines: [
        '我能站得直直的啦，是不是长高了？',
        '10 以内加减法难不倒我！',
        '今天又认识了好多新汉字！',
        '下课后我们去找小伙伴玩吧！'
      ]
    }
  };

  const STAGE_ORDER = ['baby', 'middle', 'senior'];

  const FRIENDS = [
    {
      id: 'bunny',
      name: '棉花糖',
      species: '小白兔',
      emoji: '🐰',
      favSnack: 'carrot',
      peekIcon: '🐰',
      lines: ['小象你好呀，我们一起玩吧！', '最喜欢甜甜的胡萝卜蛋糕啦！', '你找到我啦，真厉害！']
    },
    {
      id: 'bear',
      name: '布丁熊',
      species: '小熊',
      emoji: '🐻',
      favSnack: 'honey',
      peekIcon: '🐻',
      lines: ['嗨小象！要不要一起搭高高积木？', '蜂蜜饼干闻起来真香呀！', '哈哈，小象眼睛真尖！']
    },
    {
      id: 'fox',
      name: '橘子狐',
      species: '小狐狸',
      emoji: '🦊',
      favSnack: 'berry',
      peekIcon: '🦊',
      lines: ['今天操场阳光真好呀！', '草莓甜甜的，谢谢小象分享！', '嘘～下次我藏得更隐蔽哦！']
    }
  ];

  const SNACKS = [
    { id: 'carrot', name: '胡萝卜蛋糕', emoji: '🥕' },
    { id: 'honey', name: '蜂蜜饼干', emoji: '🍯' },
    { id: 'berry', name: '甜草莓', emoji: '🍓' },
    { id: 'milk', name: '热牛奶', emoji: '🥛' }
  ];

  const HIDE_SPOTS = [
    { id: 'bush', name: '小灌木丛', emoji: '🌿' },
    { id: 'slide', name: '彩虹滑梯', emoji: '🛝' },
    { id: 'box', name: '玩具纸箱', emoji: '📦' },
    { id: 'flower', name: '向日葵花坛', emoji: '🌻' }
  ];

  const BLOCKS = [
    { id: 'red', name: '红方块', color: '#FF7B7B', width: 96, height: 28, label: '★' },
    { id: 'yellow', name: '黄积木', color: '#FFD15C', width: 88, height: 26, label: '●' },
    { id: 'mint', name: '绿积木', color: '#5CC9A7', width: 82, height: 26, label: '▲' },
    { id: 'sky', name: '蓝积木', color: '#6CB8F7', width: 74, height: 26, label: '◆' },
    { id: 'pink', name: '粉屋顶', color: '#FF8AB4', width: 66, height: 28, label: '♥' },
    { id: 'purple', name: '紫星星', color: '#A98DF7', width: 56, height: 28, label: '👑' }
  ];

  const ACCESSORIES = [
    { id: 'none', name: '不戴饰品', emoji: '🐘', cost: 0 },
    { id: 'flower', name: '小红花', emoji: '🌺', cost: 0 },
    { id: 'bow', name: '粉蝴蝶结', emoji: '🎀', cost: 2 },
    { id: 'hat', name: '幼儿园黄帽', emoji: '👒', cost: 4 },
    { id: 'scarf', name: '暖暖红围巾', emoji: '🧣', cost: 6 },
    { id: 'crown', name: '闪亮小皇冠', emoji: '👑', cost: 8 },
    { id: 'gradcap', name: '毕业博士帽', emoji: '🎓', cost: 10 }
  ];

  // 30 个学龄前常用核心汉字
  const HANZI_BANK = [
    { char: '日', pinyin: 'rì', word: '太阳', icon: 'sun', hint: '天上暖暖的大太阳' },
    { char: '月', pinyin: 'yuè', word: '月亮', icon: 'moon', hint: '晚上弯弯的小月亮' },
    { char: '水', pinyin: 'shuǐ', word: '清水', icon: 'water', hint: '哗啦啦的小水滴' },
    { char: '火', pinyin: 'huǒ', word: '火苗', icon: 'fire', hint: '红彤彤的小火苗' },
    { char: '山', pinyin: 'shān', word: '高山', icon: 'mountain', hint: '高高大大的青山' },
    { char: '木', pinyin: 'mù', word: '大树', icon: 'tree', hint: '绿油油的大树木' },
    { char: '花', pinyin: 'huā', word: '鲜花', icon: 'flower', hint: '香喷喷的小花朵' },
    { char: '草', pinyin: 'cǎo', word: '小草', icon: 'grass', hint: '地上绿绿的小草' },
    { char: '鸟', pinyin: 'niǎo', word: '小鸟', icon: 'bird', hint: '叽叽喳喳的小蓝鸟' },
    { char: '鱼', pinyin: 'yú', word: '小鱼', icon: 'fish', hint: '水里游来游去的小鱼' },
    { char: '象', pinyin: 'xiàng', word: '小象', icon: 'elephant', hint: '大耳朵长鼻子的小象' },
    { char: '兔', pinyin: 'tù', word: '白兔', icon: 'rabbit', hint: '长耳朵蹦蹦跳的小兔' },
    { char: '猫', pinyin: 'māo', word: '小猫', icon: 'cat', hint: '喵喵叫的可爱小猫' },
    { char: '狗', pinyin: 'gǒu', word: '小狗', icon: 'dog', hint: '汪汪叫的忠诚小狗' },
    { char: '人', pinyin: 'rén', word: '大人', icon: 'person', hint: '开心微笑的小朋友' },
    { char: '大', pinyin: 'dà', word: '大小', icon: 'big', hint: '圆圆大大的气球' },
    { char: '小', pinyin: 'xiǎo', word: '小小', icon: 'small', hint: '迷你可爱的小圆球' },
    { char: '手', pinyin: 'shǒu', word: '小手', icon: 'hand', hint: '拍拍手、挥挥小手' },
    { char: '口', pinyin: 'kǒu', word: '嘴巴', icon: 'mouth', hint: '爱唱歌的小嘴巴' },
    { char: '目', pinyin: 'mù', word: '眼睛', icon: 'eye', hint: '亮晶晶的大眼睛' },
    { char: '耳', pinyin: 'ěr', word: '耳朵', icon: 'ear', hint: '认真听故事的小耳朵' },
    { char: '天', pinyin: 'tiān', word: '蓝天', icon: 'sky', hint: '蓝蓝高高的天空' },
    { char: '云', pinyin: 'yún', word: '白云', icon: 'cloud', hint: '软绵绵的棉花白云' },
    { char: '雨', pinyin: 'yǔ', word: '下雨', icon: 'rain', hint: '滴答滴答的小雨滴' },
    { char: '星', pinyin: 'xīng', word: '星星', icon: 'star', hint: '一闪一闪亮晶晶' },
    { char: '果', pinyin: 'guǒ', word: '苹果', icon: 'fruit', hint: '红彤彤的甜苹果' },
    { char: '书', pinyin: 'shū', word: '绘本', icon: 'book', hint: '翻开读故事的绘本书' },
    { char: '画', pinyin: 'huà', word: '画画', icon: 'paint', hint: '五颜六色的画板' },
    { char: '爱', pinyin: 'ài', word: '爱心', icon: 'love', hint: '甜甜暖暖的大爱心' },
    { char: '家', pinyin: 'jiā', word: '回家', icon: 'home', hint: '温暖幸福的小房子' }
  ];

  const MATH_EMOJIS = ['🍎', '🍓', '⭐', '🎈', '🍌', '🍪', '🌸', '🧁'];

  const BADGES = [
    { id: 'milk_master', icon: '🍼', name: '干奶小能手', desc: '给宝宝喝完 1 瓶奶' },
    { id: 'bubble_clean', icon: '🛁', name: '香喷喷宝宝', desc: '洗完 1 次泡泡澡' },
    { id: 'mid_student', icon: '🎒', name: '中一班之星', desc: '成功升入中一班' },
    { id: 'best_friend', icon: '🤝', name: '人气小伙伴', desc: '和好朋友玩耍互动' },
    { id: 'sen_student', icon: '🏫', name: '大一班队长', desc: '成功升入大一班' },
    { id: 'math_star', icon: '🔢', name: '数学小达人', desc: '完成 1 节数学课' },
    { id: 'hanzi_star', icon: '📖', name: '识字小博士', desc: '完成 1 节语文课' },
    { id: 'graduate', icon: '🎓', name: '优秀毕业生', desc: '参加大一班毕业典礼' }
  ];

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  /**
   * 生成 1 道 10 以内算术题（加法 / 减法 / 看图数数）
   */
  function createMathQuestion() {
    const emoji = MATH_EMOJIS[Math.floor(Math.random() * MATH_EMOJIS.length)];
    const roll = Math.random();
    let type = 'add';
    let a = 2;
    let b = 3;
    let answer = 5;
    let equation = '';
    let spoken = '';

    if (roll < 0.45) {
      // 10 以内加法
      type = 'add';
      answer = 2 + Math.floor(Math.random() * 9); // 2..10
      a = 1 + Math.floor(Math.random() * (answer - 1));
      b = answer - a;
      equation = `${a} + ${b} = ?`;
      spoken = `${a} 加 ${b} 等于几呀？`;
    } else if (roll < 0.82) {
      // 10 以内减法
      type = 'sub';
      a = 3 + Math.floor(Math.random() * 8); // 3..10
      b = 1 + Math.floor(Math.random() * (a - 1));
      answer = a - b;
      equation = `${a} - ${b} = ?`;
      spoken = `${a} 减 ${b} 等于几呀？`;
    } else {
      // 看图数一数（3..10）
      type = 'count';
      answer = 3 + Math.floor(Math.random() * 8);
      a = answer;
      b = 0;
      equation = `数一数，一共有几个？`;
      spoken = `请你数一数，一共有几个呀？`;
    }

    // 生成 4 个不重复选项（范围 0..10）
    const opts = new Set([answer]);
    const candidates = shuffle([answer - 2, answer - 1, answer + 1, answer + 2, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    for (const c of candidates) {
      if (opts.size >= 4) break;
      if (c >= 0 && c <= 10) opts.add(c);
    }

    return {
      type,
      a,
      b,
      answer,
      emoji,
      equation,
      spoken,
      options: shuffle(Array.from(opts))
    };
  }

  /**
   * 生成 1 道学前语文识字题（看图找字 / 看字找图）
   */
  function createChineseQuestion(excludeChars = []) {
    let pool = HANZI_BANK.filter(item => !excludeChars.includes(item.char));
    if (pool.length < 4) pool = HANZI_BANK.slice();
    const target = pool[Math.floor(Math.random() * pool.length)];
    const distractors = shuffle(HANZI_BANK.filter(item => item.char !== target.char)).slice(0, 3);
    const mode = Math.random() < 0.55 ? 'pic_to_char' : 'char_to_pic';
    const options = shuffle([target, ...distractors]);

    const spoken = mode === 'pic_to_char'
      ? `${target.word}的${target.char}，哪一个是${target.char}字呀？`
      : `请找出${target.char}，${target.word}的${target.char}对应的图片吧！`;

    return {
      mode,
      target,
      options,
      spoken
    };
  }

  global.ElephantData = {
    STAGES,
    STAGE_ORDER,
    FRIENDS,
    SNACKS,
    HIDE_SPOTS,
    BLOCKS,
    ACCESSORIES,
    HANZI_BANK,
    BADGES,
    shuffle,
    createMathQuestion,
    createChineseQuestion
  };
})(window);
