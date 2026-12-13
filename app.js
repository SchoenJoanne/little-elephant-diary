/* =========================================================
   《小象成长记》核心养成状态机与全阶段互动小游戏逻辑
   ========================================================= */
(function () {
  'use strict';

  const STORAGE_KEY = 'little_elephant_diary_v1';
  const {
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
  } = window.ElephantData;

  const Art = window.ElephantArt;
  const SFX = window.SoundEngine;

  // 默认存档状态
  function createDefaultState() {
    return {
      stage: 'baby', // 'baby' | 'middle' | 'senior'
      unlockedStages: ['baby'],
      xp: { baby: 0, middle: 0, senior: 0 },
      hunger: 65,
      mood: 80,
      energy: 85,
      flowers: 2,
      accessory: 'none',
      ownedAccessories: ['none', 'flower'],
      friendsAffinity: { bunny: 1, bear: 1, fox: 1 },
      learnedChars: ['日', '月', '象'],
      mathSolved: 0,
      chineseSolved: 0,
      milkFedCount: 0,
      graduated: false,
      legacyGraduation: false,
      badges: [],
      soundEnabled: true
    };
  }

  let state = loadState();
  let original = null;
  const previewButton = document.getElementById('leave-preview');

  // 运行时 UI 状态
  const ui = {
    tab: 'main', // 'main' | 'friends' | 'school' | 'dress'
    activity: null, // null | 'milk' | 'bath' | 'sleep' | 'hide' | 'snack' | 'blocks' | 'math' | 'chinese' | 'hanzi_wall'
    mood: 'normal', // 'normal' | 'happy' | 'sleep' | 'drink' | 'star'
    moodTimer: null,
    sleepZzzTimer: null,
    // 喂奶状态
    milkLeft: 100,
    // 泡泡浴状态
    bubblesLeft: 0,
    // 捉迷藏状态
    hideRound: 0,
    hideTargetFriend: null,
    hideTargetSpot: null,
    // 分享点心状态
    snackFriendId: 'bunny',
    snackWantId: 'carrot',
    snackServed: 0,
    // 搭积木状态
    blocksTower: [],
    // 数学课状态
    mathLesson: null,
    // 语文课状态
    chineseLesson: null,
    // 舞台显示的好朋友
    stageFriends: []
  };

  // DOM 引用
  const els = {
    app: document.getElementById('app'),
    stageBadge: document.getElementById('btn-stage-badge'),
    stageIcon: document.getElementById('stage-icon'),
    stageName: document.getElementById('stage-name'),
    xpFill: document.getElementById('xp-bar-fill'),
    xpLabel: document.getElementById('xp-label'),
    promoteBtn: document.getElementById('btn-promote'),
    promoteBtnText: document.getElementById('promote-btn-text'),
    statHunger: document.getElementById('stat-hunger'),
    statMood: document.getElementById('stat-mood'),
    statEnergy: document.getElementById('stat-energy'),
    flowerCount: document.getElementById('flower-count'),
    btnAlbum: document.getElementById('btn-album'),
    btnCamera: document.getElementById('btn-camera'),
    btnSound: document.getElementById('btn-sound'),
    stageSection: document.getElementById('stage-section'),
    sceneBg: document.getElementById('scene-bg-layer'),
    stageBannerText: document.getElementById('stage-banner-text'),
    speechBubble: document.getElementById('speech-bubble'),
    speechText: document.getElementById('speech-text'),
    elephantWrap: document.getElementById('elephant-wrap'),
    elephantHost: document.getElementById('elephant-svg-host'),
    friendLeft: document.getElementById('friend-left'),
    friendRight: document.getElementById('friend-right'),
    interactiveLayer: document.getElementById('stage-interactive-layer'),
    fxLayer: document.getElementById('fx-layer'),
    stageHint: document.getElementById('stage-hint-bar'),
    panelTabs: document.getElementById('panel-tabs'),
    panelBody: document.getElementById('panel-body'),
    modalBackdrop: document.getElementById('modal-backdrop'),
    modalContent: document.getElementById('modal-content'),
    modalClose: document.getElementById('modal-close')
  };

  /* ==================== 存档与工具函数 ==================== */
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const defaults = createDefaultState();
      // 保留旧版已达到的毕业资格。
      if (parsed.legacyGraduation === undefined) parsed.legacyGraduation = parsed.xp?.senior === 100;
      if (!STAGE_ORDER.includes(parsed.stage)) parsed.stage = 'baby';
      for (const key of Object.keys(defaults)) {
        if (Array.isArray(defaults[key])) {
          parsed[key] = Array.isArray(parsed[key]) ? [...new Set(parsed[key].filter(v => typeof v === 'string'))] : defaults[key];
        } else if (typeof defaults[key] === 'number') {
          parsed[key] = Number.isSafeInteger(parsed[key]) ? Math.max(0, parsed[key]) : defaults[key];
        }
      }
      parsed.unlockedStages = [...new Set(['baby', parsed.stage, ...parsed.unlockedStages])];
      parsed.xp = Object.fromEntries(STAGE_ORDER.map(id => [id, clamp(Number(parsed.xp?.[id]) || 0)]));
      return Object.assign(defaults, parsed, {
        xp: Object.assign({ baby: 0, middle: 0, senior: 0 }, parsed.xp || {}),
        friendsAffinity: Object.assign({ bunny: 1, bear: 1, fox: 1 }, parsed.friendsAffinity || {})
      });
    } catch (e) {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      if (original) original.soundEnabled = state.soundEnabled;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(original || state));
    } catch (e) {
      els.stageHint.textContent = '设备无法保存进度，关闭页面后可能丢失。';
    }
  }

  function clamp(v, min = 0, max = 100) {
    return Math.max(min, Math.min(max, Math.round(v)));
  }

  function earnBadge(badgeId) {
    if (!state.badges.includes(badgeId)) {
      state.badges.push(badgeId);
      saveState();
      const b = BADGES.find(item => item.id === badgeId);
      if (b) {
        spawnParticles(['🏅', '✨', '🌟'], 7);
        setSpeech(`哇！获得新勋章【${b.icon} ${b.name}】啦！`);
      }
    }
  }

  function addRewards({ xp = 0, hunger = 0, mood = 0, energy = 0, flowers = 0 }) {
    const curStage = state.stage;
    const prevXp = state.xp[curStage] || 0;
    state.xp[curStage] = clamp(prevXp + xp, 0, 100);
    state.hunger = clamp(state.hunger + hunger);
    state.mood = clamp(state.mood + mood);
    state.energy = clamp(state.energy + energy);
    state.flowers = Math.max(0, state.flowers + flowers);
    saveState();
    renderTopBar();

    // 刚刚达到满成长值时提醒升班/毕业
    if (prevXp < 100 && state.xp[curStage] >= 100) {
      els.stageHint.textContent = curStage === 'senior' && missingLessons() ? '🎓 还要完成' + missingLessons() : '✨ 点顶部按钮，参加成长仪式！';
      SFX.playFanfare();
      spawnParticles(['🎉', '✨', '🌺', '⭐'], 14);
      if (curStage === 'baby') {
        setSpeech('耶！小象宝宝长壮壮啦！点上方「✨ 升入中一班」去上幼儿园吧！');
      } else if (curStage === 'middle') {
        setSpeech('太棒啦！我学会了交好朋友，点上方「✨ 升入大一班」升班吧！');
      } else if (!state.graduated) {
        setSpeech(missingLessons() ? '成长满啦！再完成' + missingLessons() + '就可以毕业了。' : '成长值满啦，点上方参加毕业典礼吧！');
      }
    }
  }

  function setSpeech(text, { speak = true } = {}) {
    els.speechText.textContent = text;
    els.speechBubble.classList.remove('pop');
    void els.speechBubble.offsetWidth;
    els.speechBubble.classList.add('pop');
    if (speak) {
      SFX.speak(text);
    }
  }

  function setTempMood(mood, ms = 1800) {
    ui.mood = mood;
    renderElephantActor();
    if (ui.moodTimer) clearTimeout(ui.moodTimer);
    if (ms > 0) {
      ui.moodTimer = setTimeout(() => {
        if (ui.activity !== 'sleep') {
          ui.mood = 'normal';
          renderElephantActor();
        }
      }, ms);
    }
  }

  function playElephantAnim(className, ms = 600) {
    els.elephantWrap.classList.remove('anim-bounce', 'anim-wiggle', 'anim-drink');
    void els.elephantWrap.offsetWidth;
    els.elephantWrap.classList.add(className);
    if (ms > 0) {
      setTimeout(() => els.elephantWrap.classList.remove(className), ms);
    }
  }

  function spawnParticles(emojis, count = 8, xPct = 50, yPct = 56) {
    for (let i = 0; i < count; i++) {
      const span = document.createElement('span');
      span.className = 'fx-particle';
      span.textContent = emojis[i % emojis.length];
      const jitterX = (Math.random() - 0.5) * 32;
      const jitterY = (Math.random() - 0.5) * 16;
      span.style.left = `${clamp(xPct + jitterX, 10, 90)}%`;
      span.style.top = `${clamp(yPct + jitterY, 15, 85)}%`;
      span.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 90)}px`);
      span.style.setProperty('--dy', `${-Math.round(55 + Math.random() * 85)}px`);
      span.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 50)}deg`);
      els.fxLayer.appendChild(span);
      setTimeout(() => span.remove(), 1200);
    }
  }

  /* ==================== 主渲染 ==================== */
  function missingLessons() {
    if (state.graduated || state.legacyGraduation) return '';
    return [['math_star','数学课'],['hanzi_star','语文课']]
      .filter(([id]) => !state.badges.includes(id)).map(([,name]) => name).join('和');
  }

  function renderTopBar() {
    const info = STAGES[state.stage];
    const xpVal = state.xp[state.stage] || 0;
    els.stageIcon.textContent = info.icon;
    els.stageName.textContent = info.name;
    els.xpFill.style.width = `${xpVal}%`;
    els.xpLabel.textContent = `${xpVal}/100`;

    // 升班/毕业提示按钮
    const canPromote =
      (state.stage === 'baby' && xpVal >= 100) ||
      (state.stage === 'middle' && xpVal >= 100) ||
      (state.stage === 'senior' && xpVal >= 100 && !missingLessons());

    if (canPromote) {
      els.promoteBtn.classList.remove('hidden');
      els.promoteBtnText.textContent =
        state.stage === 'senior' && state.graduated ? '毕业纪念礼' : info.promoteLabel;
    } else {
      els.promoteBtn.classList.add('hidden');
    }

    els.statHunger.style.width = `${state.hunger}%`;
    els.statMood.style.width = `${state.mood}%`;
    els.statEnergy.style.width = `${state.energy}%`;
    els.flowerCount.textContent = state.flowers;
    els.btnSound.textContent = state.soundEnabled ? '🔊' : '🔇';
    SFX.enabled = state.soundEnabled;
  }

  function renderStageScene() {
    const info = STAGES[state.stage];
    els.app.className = `app-shell stage-${state.stage}`;
    els.sceneBg.innerHTML = Art.renderScene(state.stage);
    els.stageBannerText.textContent = info.banner;
    renderElephantActor();
    renderStageFriends();
  }

  function renderElephantActor() {
    els.elephantHost.innerHTML = Art.renderElephant(state.stage, ui.mood, state.accessory);
  }

  function renderStageFriends() {
    els.friendLeft.classList.add('hidden');
    els.friendRight.classList.add('hidden');
    els.friendLeft.innerHTML = '';
    els.friendRight.innerHTML = '';

    if (ui.stageFriends.length >= 1) {
      const f1 = ui.stageFriends[0];
      els.friendLeft.classList.remove('hidden');
      els.friendLeft.innerHTML = `${f1.wantEmoji ? `<div class="friend-want-tag">${f1.wantEmoji}</div>` : ''}${Art.renderFriend(f1.id, f1.happy)}`;
    }
    if (ui.stageFriends.length >= 2) {
      const f2 = ui.stageFriends[1];
      els.friendRight.classList.remove('hidden');
      els.friendRight.innerHTML = `${f2.wantEmoji ? `<div class="friend-want-tag">${f2.wantEmoji}</div>` : ''}${Art.renderFriend(f2.id, f2.happy)}`;
    }
  }

  function stopSleepMode() {
    els.stageSection.classList.remove('is-sleeping');
    SFX.stopLullaby();
    if (ui.sleepZzzTimer) {
      clearInterval(ui.sleepZzzTimer);
      ui.sleepZzzTimer = null;
    }
  }

  // 每个活动最多有一个待处理的转场，退出时取消，防止回调串到新一局。
  function afterRound(callback, delay, finishSpeech = false) {
    clearTimeout(ui.transition);
    const line = finishSpeech && SFX.currentLine;
    const deadline = Date.now() + 6500;
    const advance = () => {
      if (line && SFX.currentLine === line && Date.now() < deadline) {
        ui.transition = setTimeout(advance, 100);
        return;
      }
      ui.transition = null;
      callback();
    };
    ui.transition = setTimeout(advance, delay);
  }

  function clearInteractiveOverlay() {
    clearTimeout(ui.transition);
    ui.transition = null;
    clearTimeout(ui.moodTimer);
    els.stageSection.removeAttribute('data-game');
    els.fxLayer.replaceChildren();
    stopSleepMode();
    els.elephantWrap.classList.remove('anim-drink');
    els.interactiveLayer.innerHTML = '';
    els.interactiveLayer.classList.remove('active-overlay');
    ui.stageFriends = [];
    renderStageFriends();
    if (ui.mood !== 'normal') {
      ui.mood = 'normal';
      renderElephantActor();
    }
  }

  /* ==================== 面板标签与菜单 ==================== */
  function getTabsForStage(stage) {
    if (stage === 'baby') {
      return [
        { id: 'main', label: '🍼 抚育宝宝' },
        { id: 'dress', label: '🎀 小装扮' }
      ];
    }
    if (stage === 'middle') {
      return [
        { id: 'main', label: '🌈 中一班玩法' },
        { id: 'friends', label: '🐰 好朋友' },
        { id: 'dress', label: '🎀 班服配饰' }
      ];
    }
    return [
      { id: 'main', label: '🏫 大一班课堂' },
      { id: 'friends', label: '🐰 课间交友' },
      { id: 'dress', label: '🎓 荣誉装扮' }
    ];
  }

  function renderPanelTabs() {
    const tabs = getTabsForStage(state.stage);
    if (!tabs.some(t => t.id === ui.tab)) {
      ui.tab = tabs[0].id;
    }
    els.panelTabs.innerHTML = tabs.map(t => `
      <button type="button" class="tab-btn ${ui.tab === t.id ? 'active' : ''}" data-tab="${t.id}">
        ${t.label}
      </button>
    `).join('');

    els.panelTabs.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        SFX.playClick();
        ui.tab = btn.dataset.tab;
        exitActivity(true);
        setSpeech(ui.tab === 'friends' ? '选一位好朋友，一起玩吧！' : ui.tab === 'dress' ? '选一件喜欢的装扮吧！小红花可以换新装扮哦。' : STAGES[state.stage].greeting);
        renderPanelTabs();
        renderPanelBody();
      });
    });
  }

  function exitActivity(resetPrompt = false) {
    if (resetPrompt) {
      SFX.stopSpeak();
      setSpeech(STAGES[state.stage].greeting, { speak: false });
    }
    els.panelBody.scrollTop = 0;
    ui.activity = null;
    clearInteractiveOverlay();
    els.stageHint.textContent = state.xp[state.stage] === 100 && !state.graduated
      ? (state.stage === 'senior' && missingLessons() ? '🎓 还要完成' + missingLessons() : '✨ 点击顶部按钮，参加成长仪式！')
      : '💡 点点小象，它会撒娇哦！';
  }

  function renderPanelBody() {
    if (ui.activity) {
      renderActiveMiniGame();
      return;
    }
    if (ui.tab === 'dress') {
      renderDressPanel();
      return;
    }
    if (ui.tab === 'friends') {
      renderFriendsPanel();
      return;
    }

    // 主菜单：根据三个阶段展示专属内容
    if (state.stage === 'baby') {
      els.panelBody.innerHTML = `
        <div class="action-grid">
          <button type="button" class="action-card theme-milk" data-act="milk">
            <span class="action-card-tag">+成长</span>
            <span class="action-card-ico">🍼</span>
            <span class="action-card-title">喂香香奶</span>
            <span class="action-card-sub">连点奶瓶咕嘟喝光光</span>
          </button>
          <button type="button" class="action-card theme-bath" data-act="bath">
            <span class="action-card-tag">+开心</span>
            <span class="action-card-ico">🛁</span>
            <span class="action-card-title">洗泡泡澡</span>
            <span class="action-card-sub">戳破彩色大泡泡</span>
          </button>
          <button type="button" class="action-card theme-sleep" data-act="sleep">
            <span class="action-card-tag">+精力</span>
            <span class="action-card-ico">🌙</span>
            <span class="action-card-title">哄睡摇篮曲</span>
            <span class="action-card-sub">听小星星乖乖睡觉</span>
          </button>
          <button type="button" class="action-card theme-play" data-act="rattle">
            <span class="action-card-ico">🧸</span>
            <span class="action-card-title">摇拨浪鼓</span>
            <span class="action-card-sub">逗小象宝宝咯咯笑</span>
          </button>
        </div>
      `;
    } else if (state.stage === 'middle') {
      els.panelBody.innerHTML = `
        <div class="action-grid">
          <button type="button" class="action-card theme-friend" data-act="hide">
            <span class="action-card-tag">好朋友</span>
            <span class="action-card-ico">🙈</span>
            <span class="action-card-title">操场捉迷藏</span>
            <span class="action-card-sub">找出藏起来的小伙伴</span>
          </button>
          <button type="button" class="action-card theme-play" data-act="snack">
            <span class="action-card-tag">爱分享</span>
            <span class="action-card-ico">🍓</span>
            <span class="action-card-title">分享小点心</span>
            <span class="action-card-sub">给好朋友递喜欢的零食</span>
          </button>
          <button type="button" class="action-card theme-bath" data-act="blocks">
            <span class="action-card-tag">+成长</span>
            <span class="action-card-ico">🧱</span>
            <span class="action-card-title">搭彩虹积木</span>
            <span class="action-card-sub">一起搭高高彩色城堡</span>
          </button>
          <button type="button" class="action-card theme-milk" data-act="milk">
            <span class="action-card-ico">🥛</span>
            <span class="action-card-title">喝课间牛奶</span>
            <span class="action-card-sub">咕嘟喝奶长高高</span>
          </button>
          <button type="button" class="action-card theme-sleep" data-act="sleep">
            <span class="action-card-ico">🛌</span>
            <span class="action-card-title">幼儿园午睡</span>
            <span class="action-card-sub">盖好小被子恢复精力</span>
          </button>
          <button type="button" class="action-card theme-chinese" data-act="rattle">
            <span class="action-card-ico">🎵</span>
            <span class="action-card-title">唱儿歌跳舞</span>
            <span class="action-card-sub">和小伙伴拍手唱歌</span>
          </button>
        </div>
      `;
    } else {
      // 大一班
      els.panelBody.innerHTML = `
        <div class="action-grid">
          <button type="button" class="action-card theme-math" data-act="math">
            <span class="action-card-tag">10以内</span>
            <span class="action-card-ico">🔢</span>
            <span class="action-card-title">上数学课</span>
            <span class="action-card-sub">看图数数与加减法</span>
          </button>
          <button type="button" class="action-card theme-chinese" data-act="chinese">
            <span class="action-card-tag">30汉字</span>
            <span class="action-card-ico">📖</span>
            <span class="action-card-title">上语文课</span>
            <span class="action-card-sub">听音看图认常用汉字</span>
          </button>
          <button type="button" class="action-card theme-friend" data-act="hanzi_wall">
            <span class="action-card-ico">🗂️</span>
            <span class="action-card-title">汉字卡片墙</span>
            <span class="action-card-sub">已认识 ${state.learnedChars.length}/${HANZI_BANK.length} 字 · 点字朗读</span>
          </button>
          <button type="button" class="action-card theme-milk" data-act="milk">
            <span class="action-card-ico">🥛</span>
            <span class="action-card-title">课间营养奶</span>
            <span class="action-card-sub">补充能量认真听课</span>
          </button>
          <button type="button" class="action-card theme-play" data-act="hide">
            <span class="action-card-ico">🙈</span>
            <span class="action-card-title">课间捉迷藏</span>
            <span class="action-card-sub">下课和好朋友放松一下</span>
          </button>
          <button type="button" class="action-card theme-grad" data-act="grad_preview">
            <span class="action-card-ico">🎓</span>
            <span class="action-card-title">${state.graduated ? '毕业纪念照' : '大班小目标'}</span>
            <span class="action-card-sub">${state.graduated ? '重温毕业典礼荣誉' : (missingLessons() ? '满100并完成' + missingLessons() : '成长满100解锁毕业礼')}</span>
          </button>
        </div>
      `;
    }

    els.panelBody.querySelectorAll('.action-card').forEach(card => {
      card.addEventListener('click', () => startActivity(card.dataset.act));
    });
  }

  /* ==================== 启动各项互动玩法 ==================== */
  function startActivity(act) {
    SFX.playClick();

    if (act === 'rattle') {
      SFX.playRattle();
      playElephantAnim('anim-bounce', 620);
      setTempMood('happy', 1800);
      spawnParticles(['🎵', '⭐', '💖', '🎈'], 9);
      addRewards({ xp: 12, mood: 16, energy: -4 });
      setSpeech(state.stage === 'baby'
        ? '叮铃铃～拨浪鼓真好玩，小象宝宝咯咯笑！'
        : '啦啦啦～小象拍拍手唱儿歌，好开心呀！');
      return;
    }

    if (act === 'grad_preview') {
      if ((state.xp.senior >= 100 && !missingLessons()) || state.graduated) {
        openPromotionModal('graduated');
      } else {
        setSpeech(missingLessons() ? '毕业前要完成' + missingLessons() + '，成长值也要满一百哦！' : '再获得' + (100-state.xp.senior) + '点成长值，就可以毕业啦！');
        playElephantAnim('anim-wiggle');
      }
      return;
    }

    clearInteractiveOverlay();
    ui.activity = act;
    els.stageSection.dataset.game = act;
    els.panelBody.scrollTop = 0;

    if (act === 'milk') startMilkGame();
    else if (act === 'bath') startBathGame();
    else if (act === 'sleep') startSleepMode();
    else if (act === 'hide') startHideAndSeek();
    else if (act === 'snack') startSnackGame();
    else if (act === 'blocks') startBlocksGame();
    else if (act === 'math') startMathLesson();
    else if (act === 'chinese') startChineseLesson();
    else if (act === 'hanzi_wall') {
      setSpeech('点一点汉字，听我读一读吧！');
      renderPanelBody();
    }
  }

  function renderActiveMiniGame() {
    switch (ui.activity) {
      case 'milk': renderMilkPanel(); break;
      case 'bath': renderBathPanel(); break;
      case 'sleep': renderSleepPanel(); break;
      case 'hide': renderHidePanel(); break;
      case 'snack': renderSnackPanel(); break;
      case 'blocks': renderBlocksPanel(); break;
      case 'math': renderMathPanel(); break;
      case 'chinese': renderChinesePanel(); break;
      case 'hanzi_wall': renderHanziWallPanel(); break;
      default: exitActivity(); renderPanelBody();
    }
  }

  /* -------------------- 1. 喂奶瓶互动（宝宝核心 + 全阶段喝奶） -------------------- */
  function startMilkGame() {
    ui.milkLeft = 100;
    ui.mood = 'drink';
    renderElephantActor();
    setSpeech(state.stage === 'baby'
      ? '咕嘟咕嘟～快点点奶瓶，小象宝宝饿啦！'
      : '课间喝温热的鲜牛奶，长高又强壮！');
    els.stageHint.textContent = '🍼 点击奶瓶或下方按钮，一口一口把奶喝光光！';
    renderMilkStageWidget();
    renderMilkPanel();
  }

  function renderMilkStageWidget() {
    els.interactiveLayer.innerHTML = `
      <div class="milk-stage-widget">
        <button type="button" class="milk-bottle-btn" id="stage-milk-btn" title="喂一口奶">
          ${Art.renderMilkBottle(ui.milkLeft)}
          <div class="milk-meter"><div class="milk-meter-fill" style="width:${ui.milkLeft}%"></div></div>
        </button>
      </div>
    `;
    const btn = document.getElementById('stage-milk-btn');
    if (btn) btn.addEventListener('click', feedOneSip);
  }

  function renderMilkPanel() {
    const title = state.stage === 'baby' ? '🍼 给小象宝宝喂奶' : '🥛 喝营养牛奶';
    els.panelBody.innerHTML = `
      <div class="mini-game-card">
        <div class="mini-header">
          <span class="mini-title">${title}</span>
          <button type="button" class="mini-back-btn" id="btn-back">返回</button>
        </div>
        <p class="mini-desc">剩余奶量：<strong>${ui.milkLeft}%</strong>（连点喂奶按钮，每次喝 20%，喝完奖励小红花！）</p>
        <button type="button" class="big-cta-btn" id="btn-sip-milk">🍼 喂小象喝一口！</button>
      </div>
    `;
    document.getElementById('btn-back').addEventListener('click', () => { exitActivity(true); renderPanelBody(); });
    document.getElementById('btn-sip-milk').addEventListener('click', feedOneSip);
  }

  function feedOneSip() {
    if (ui.milkLeft <= 0) return;
    SFX.playGulp();
    ui.milkLeft = Math.max(0, ui.milkLeft - 20);
    playElephantAnim('anim-drink', 420);
    spawnParticles(['🥛', '💖', '✨'], 4, 52, 54);

    const bottleBtn = document.getElementById('stage-milk-btn');
    if (bottleBtn) bottleBtn.classList.add('tilted');

    if (ui.milkLeft <= 0) {
      renderMilkStageWidget();
      renderMilkPanel();
      document.getElementById('btn-sip-milk').textContent = '喝光啦！';
      state.milkFedCount += 1;
      SFX.playCorrect();
      spawnParticles(['🌺', '💖', '⭐', '🥛'], 10);
      addRewards({ xp: 25, hunger: 32, mood: 14, energy: 8, flowers: 1 });
      if (state.stage === 'baby') earnBadge('milk_master');
      ui.mood = 'happy';
      renderElephantActor();
      setSpeech('嗝～一整瓶香香的奶全部喝光光啦！小象又长大一点点！');
      afterRound(() => {
        if (ui.activity === 'milk') {
          exitActivity();
          renderPanelBody();
        }
      }, 1100);
    } else {
      setSpeech(['咕嘟咕嘟～好香呀！', '真好喝，再来一口！', '肚肚暖暖的～', '快喝完啦，加油！'][Math.floor(Math.random() * 4)]);
      renderMilkStageWidget();
      renderMilkPanel();
    }
  }

  /* -------------------- 2. 泡泡澡互动 -------------------- */
  function startBathGame() {
    const total = 8;
    ui.bubblesLeft = total;
    ui.mood = 'happy';
    renderElephantActor();
    setSpeech('哗啦啦～快用小手指把彩色泡泡全部戳破吧！');
    els.stageHint.textContent = '🫧 点破舞台上飘浮的泡泡，给小象洗香香！';

    els.interactiveLayer.innerHTML = '';
    els.interactiveLayer.classList.add('active-overlay');

    for (let i = 0; i < total; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'bath-bubble';
      const size = 44 + Math.floor(Math.random() * 9);
      b.style.width = `${size}px`;
      b.style.height = `${size}px`;
      b.style.left = `${12.5 + (i % 4) * 25}%`;
      b.style.top = `${41 + Math.floor(i / 4) * 28}%`;
      b.style.animationDelay = `${(i * 0.25).toFixed(2)}s`;
      b.textContent = i % 2 === 0 ? '🫧' : '✨';
      b.addEventListener('click', () => {
        if (b.classList.contains('popped')) return;
        b.classList.add('popped');
        SFX.playPop(total - ui.bubblesLeft);
        ui.bubblesLeft -= 1;
        playElephantAnim('anim-wiggle', 380);
        spawnParticles(['✨', '🫧'], 3, parseFloat(b.style.left), parseFloat(b.style.top));
        renderBathPanel();
        if (ui.bubblesLeft <= 0) {
          SFX.playCorrect();
          spawnParticles(['🌸', '✨', '💖', '🌺'], 10);
          addRewards({ xp: 24, mood: 26, energy: 6, flowers: 1 });
          earnBadge('bubble_clean');
          setSpeech('哇～洗完泡泡澡香喷喷亮晶晶，最喜欢洗澡啦！');
          afterRound(() => {
            if (ui.activity === 'bath') {
              exitActivity();
              renderPanelBody();
            }
          }, 1100);
        }
      });
      els.interactiveLayer.appendChild(b);
    }
    renderBathPanel();
  }

  function renderBathPanel() {
    els.panelBody.innerHTML = `
      <div class="mini-game-card">
        <div class="mini-header">
          <span class="mini-title">🛁 快乐泡泡浴</span>
          <button type="button" class="mini-back-btn" id="btn-back">返回</button>
        </div>
        <p class="mini-desc">舞台上还有 <strong>${ui.bubblesLeft}</strong> 个彩色泡泡，点破它们就能洗得香喷喷！</p>
        <button type="button" class="big-cta-btn secondary" id="btn-pop-one">🫧 帮小象搓一个泡泡</button>
      </div>
    `;
    document.getElementById('btn-back').addEventListener('click', () => { exitActivity(true); renderPanelBody(); });
    document.getElementById('btn-pop-one').addEventListener('click', () => {
      const target = els.interactiveLayer.querySelector('.bath-bubble:not(.popped)');
      if (target) target.click();
    });
  }

  /* -------------------- 3. 哄睡摇篮曲 -------------------- */
  function startSleepMode() {
    els.stageSection.classList.add('is-sleeping');
    ui.mood = 'sleep';
    renderElephantActor();
    SFX.playLullaby();
    setSpeech('呼～呼～听着小星星摇篮曲，小象乖乖睡觉啦…');
    els.stageHint.textContent = '🌙 晚安小象，睡饱后点太阳起床吧！';

    ui.sleepZzzTimer = setInterval(() => {
      const z = document.createElement('span');
      z.className = 'fx-zzz';
      z.textContent = Math.random() < 0.5 ? 'Zzz' : '⭐';
      z.style.left = `${54 + Math.random() * 12}%`;
      z.style.top = `${42 + Math.random() * 8}%`;
      els.fxLayer.appendChild(z);
      setTimeout(() => z.remove(), 2100);
    }, 650);

    renderSleepPanel();
  }

  function renderSleepPanel() {
    els.panelBody.innerHTML = `
      <div class="mini-game-card">
        <div class="mini-header">
          <span class="mini-title">🌙 甜甜梦乡中</span>
          <button type="button" class="mini-back-btn" id="btn-wake">叫醒小象</button>
        </div>
        <p class="mini-desc">小象盖好被子正在香甜入睡，一觉睡醒精力满满，还能长高高！</p>
        <button type="button" class="big-cta-btn secondary" id="btn-finish-sleep">☀️ 睡饱啦，伸个懒腰起床！</button>
      </div>
    `;
    document.getElementById('btn-wake').addEventListener('click', () => {
      exitActivity();
      setSpeech('揉揉眼睛，小象醒来啦！');
      renderPanelBody();
    });
    document.getElementById('btn-finish-sleep').addEventListener('click', () => {
      SFX.playCorrect();
      exitActivity();
      playElephantAnim('anim-bounce');
      setTempMood('happy', 1800);
      spawnParticles(['☀️', '⚡', '✨', '💖'], 9);
      addRewards({ xp: 22, energy: 40, mood: 12, flowers: 1 });
      setSpeech('哇！睡得好香呀，又有精神啦！');
      renderPanelBody();
    });
  }

  /* -------------------- 4. 中一班/课间：操场捉迷藏 -------------------- */
  function startHideAndSeek() {
    ui.hideRound = 1;
    setupHideRound();
  }

  function setupHideRound() {
    els.stageSection.dataset.game = 'hide';
    const f = FRIENDS[Math.floor(Math.random() * FRIENDS.length)];
    const s = HIDE_SPOTS[Math.floor(Math.random() * HIDE_SPOTS.length)];
    ui.hideTargetFriend = f;
    ui.hideTargetSpot = s;

    setSpeech(`第 ${ui.hideRound}/3 轮：${f.name}藏起来啦！看看哪个地方在偷偷晃动？`);
    els.stageHint.textContent = '🙈 点一点正在晃动的藏身处，找到好朋友！';

    els.interactiveLayer.classList.add('active-overlay');
    els.interactiveLayer.innerHTML = `
      <div class="hide-spots-grid">
        ${HIDE_SPOTS.map(spot => {
          const isTarget = spot.id === s.id;
          return `
            <button type="button" class="hide-spot-btn ${isTarget ? 'has-peek' : ''}" data-spot="${spot.id}">
              ${isTarget ? `<span class="peek-ear">${f.peekIcon}</span>` : ''}
              <span style="font-size:34px;line-height:1">${spot.emoji}</span>
              <span style="font-size:13px;font-weight:800">${spot.name}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;

    els.interactiveLayer.querySelectorAll('.hide-spot-btn').forEach(btn => {
      btn.addEventListener('click', () => handleHidePick(btn.dataset.spot));
    });
    renderHidePanel();
  }

  function handleHidePick(spotId) {
    if (ui.transition) return;
    const f = ui.hideTargetFriend;
    if (spotId === ui.hideTargetSpot.id) {
      SFX.playCorrect();
      playElephantAnim('anim-bounce');
      setTempMood('star', 1200);
      spawnParticles(['🎉', f.emoji, '💖', '⭐'], 9);
      state.friendsAffinity[f.id] = (state.friendsAffinity[f.id] || 1) + 1;
      saveState();
      els.interactiveLayer.replaceChildren();
      els.stageSection.removeAttribute('data-game');
      ui.stageFriends = [{ id: f.id, happy: true }];
      renderStageFriends();
      setSpeech(`找到${f.name}啦！${f.name}说：「${f.lines[2]}」`);

      if (ui.hideRound >= 3) {
        addRewards({ xp: 28, mood: 24, energy: -8, flowers: 2 });
        earnBadge('best_friend');
        afterRound(() => {
          if (ui.activity === 'hide') {
            exitActivity();
            setSpeech('三轮捉迷藏全赢啦！和好朋友一起玩最快乐！');
            renderPanelBody();
          }
        }, 1200);
      } else {
        ui.hideRound += 1;
        afterRound(() => {
          if (ui.activity === 'hide') {
            ui.stageFriends = [];
            renderStageFriends();
            setupHideRound();
          }
        }, 1050, true);
      }
    } else {
      SFX.playGentleTry();
      setSpeech(`这里空空的哦～再仔细看看哪一个藏身处露出了${f.name}的小耳朵！`);
    }
  }

  function renderHidePanel() {
    const f = ui.hideTargetFriend;
    els.panelBody.innerHTML = `
      <div class="mini-game-card">
        <div class="mini-header">
          <span class="mini-title">🙈 操场捉迷藏 (${ui.hideRound}/3)</span>
          <button type="button" class="mini-back-btn" id="btn-back">返回</button>
        </div>
        <p class="mini-desc">好朋友 <strong>${f.emoji} ${f.name}</strong> 躲在舞台上的某个角落里，快点击上面晃动的藏身处找出来吧！</p>
      </div>
    `;
    document.getElementById('btn-back').addEventListener('click', () => { exitActivity(true); renderPanelBody(); });
  }

  /* -------------------- 5. 中一班：分享小点心 -------------------- */
  function startSnackGame() {
    ui.snackServed = 0;
    nextSnackOrder();
  }

  function nextSnackOrder() {
    const f = FRIENDS[ui.snackServed % FRIENDS.length];
    const want = SNACKS.find(s => s.id === f.favSnack) || SNACKS[0];
    ui.snackFriendId = f.id;
    ui.snackWantId = want.id;
    ui.stageFriends = [{ id: f.id, happy: false, wantEmoji: want.emoji }];
    renderStageFriends();
    setSpeech(`${f.name}想吃「${want.emoji} ${want.name}」啦，快分享给它吧！`);
    els.stageHint.textContent = '🍓 点选小伙伴头顶气泡里想吃的小点心！';
    renderSnackPanel();
  }

  function renderSnackPanel() {
    const f = FRIENDS.find(item => item.id === ui.snackFriendId);
    const want = SNACKS.find(s => s.id === ui.snackWantId);
    els.panelBody.innerHTML = `
      <div class="mini-game-card">
        <div class="mini-header">
          <span class="mini-title">🍓 分享小点心 (${ui.snackServed + 1}/3)</span>
          <button type="button" class="mini-back-btn" id="btn-back">返回</button>
        </div>
        <p class="mini-desc"><strong>${f.emoji} ${f.name}</strong> 想要：<strong>${want.emoji} ${want.name}</strong>，请选出来递给它！</p>
        <div class="snack-grid">
          ${SNACKS.map(s => `
            <button type="button" class="snack-btn" data-snack="${s.id}">
              <span>${s.emoji}</span><span>${s.name}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
    document.getElementById('btn-back').addEventListener('click', () => { exitActivity(true); renderPanelBody(); });
    els.panelBody.querySelectorAll('.snack-btn').forEach(btn => {
      btn.addEventListener('click', () => handleGiveSnack(btn.dataset.snack));
    });
  }

  function handleGiveSnack(snackId) {
    if (ui.transition) return;
    const f = FRIENDS.find(item => item.id === ui.snackFriendId);
    if (snackId === ui.snackWantId) {
      SFX.playCorrect();
      playElephantAnim('anim-bounce');
      state.friendsAffinity[f.id] = (state.friendsAffinity[f.id] || 1) + 1;
      saveState();
      ui.stageFriends = [{ id: f.id, happy: true, wantEmoji: '💖' }];
      renderStageFriends();
      spawnParticles(['💖', '✨', '🍓'], 8);
      setSpeech(`${f.name}吃得真开心：「${f.lines[1]}」`);
      ui.snackServed += 1;

      if (ui.snackServed >= 3) {
        addRewards({ xp: 26, hunger: 18, mood: 22, flowers: 2 });
        earnBadge('best_friend');
        afterRound(() => {
          if (ui.activity === 'snack') {
            exitActivity();
            setSpeech('好朋友都吃饱饱啦，学会分享的小象最棒！');
            renderPanelBody();
          }
        }, 1150);
      } else {
        afterRound(() => {
          if (ui.activity === 'snack') nextSnackOrder();
        }, 950, true);
      }
    } else {
      SFX.playGentleTry();
      setSpeech(`哎呀，再看看${f.name}头顶气泡里想要哪一种小点心呀？`);
    }
  }

  /* -------------------- 6. 中一班：搭彩虹积木 -------------------- */
  function startBlocksGame() {
    ui.blocksTower = [];
    ui.stageFriends = [{ id: 'bear', happy: true }];
    renderStageFriends();
    setSpeech('和布丁熊一起搭一座 5 层高的彩虹积木城堡吧！');
    els.stageHint.textContent = '🧱 选择喜欢的彩色积木一块块叠上去！';
    renderBlocksStage();
    renderBlocksPanel();
  }

  function renderBlocksStage() {
    els.interactiveLayer.innerHTML = `
      <div class="blocks-tower-stage">
        ${ui.blocksTower.map(b => `
          <div class="block-piece" style="background:${b.color};width:${b.width}px;height:${b.height}px;">
            ${b.label}
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderBlocksPanel() {
    els.panelBody.innerHTML = `
      <div class="mini-game-card">
        <div class="mini-header">
          <span class="mini-title">🧱 搭彩虹积木 (${ui.blocksTower.length}/5 层)</span>
          <button type="button" class="mini-back-btn" id="btn-back">返回</button>
        </div>
        <p class="mini-desc">点选下面的彩色积木，一块一块叠出漂亮的小城堡！</p>
        <div class="block-picker-grid">
          ${BLOCKS.map(b => `
            <button type="button" class="block-choice-btn" data-block="${b.id}" style="background:${b.color}">
              ${b.label} ${b.name}
            </button>
          `).join('')}
        </div>
      </div>
    `;
    document.getElementById('btn-back').addEventListener('click', () => { exitActivity(true); renderPanelBody(); });
    els.panelBody.querySelectorAll('.block-choice-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const b = BLOCKS.find(item => item.id === btn.dataset.block);
        if (!b || ui.blocksTower.length >= 5) return;
        ui.blocksTower.push(b);
        SFX.playBlockDrop(ui.blocksTower.length);
        renderBlocksStage();
        playElephantAnim('anim-wiggle', 350);

        if (ui.blocksTower.length >= 5) {
          renderBlocksPanel();
          SFX.playFanfare();
          spawnParticles(['🧱', '⭐', '🎉', '🌺'], 12);
          addRewards({ xp: 25, mood: 20, energy: -6, flowers: 2 });
          setSpeech('哇！5 层彩虹积木城堡搭好啦，小象和布丁熊击掌庆祝！');
          afterRound(() => {
            if (ui.activity === 'blocks') {
              exitActivity();
              renderPanelBody();
            }
          }, 1300);
        } else {
          renderBlocksPanel();
        }
      });
    });
  }

  /* -------------------- 7. 大一班：上数学课（10 以内算术） -------------------- */
  function startMathLesson() {
    ui.mathLesson = {
      total: 5,
      index: 0,
      locked: false,
      question: createMathQuestion(),
      feedback: '',
      warn: false
    };
    setSpeech('叮铃铃～大一班数学课开始啦！看图数一数，算算 10 以内加减法！', { speak: false });
    els.stageHint.textContent = '🔢 算对 5 道数学题，就能拿小红花大礼包哦！';
    renderMathPanel();
    SFX.speak('大一班数学课开始啦！', ui.mathLesson.question.spoken);
  }

  function renderMathVisual(q) {
    if (q.type === 'count') {
      const items = Array.from({ length: q.a }, () => `<span>${q.emoji}</span>`).join('');
      return `<div class="math-visual-box"><div class="math-group">${items}</div></div>`;
    }
    if (q.type === 'add') {
      const g1 = Array.from({ length: q.a }, () => `<span>${q.emoji}</span>`).join('');
      const g2 = Array.from({ length: q.b }, () => `<span>${q.emoji}</span>`).join('');
      return `
        <div class="math-visual-box">
          <div class="math-group">${g1}</div>
          <strong style="font-size:24px;color:#FFE066">+</strong>
          <div class="math-group">${g2}</div>
        </div>`;
    }
    // sub: 展示总数，后面 b 个用半透明划掉表示拿走
    const keep = Array.from({ length: q.answer }, () => `<span class="math-item">${q.emoji}</span>`).join('');
    const gone = Array.from({ length: q.b }, () => `<span class="math-item crossed">${q.emoji}</span>`).join('');
    return `
      <div class="math-visual-box">
        <div class="math-group">${keep}${gone}</div>
      </div>`;
  }

  function renderMathPanel() {
    const lesson = ui.mathLesson;
    const q = lesson.question;
    els.panelBody.scrollTop = 0;
    setSpeech(q.spoken, { speak: false });
    const dots = Array.from({ length: lesson.total }, (_, i) => {
      const cls = i < lesson.index ? 'done' : (i === lesson.index ? 'current' : '');
      return `<div class="lesson-dot ${cls}"></div>`;
    }).join('');

    els.panelBody.innerHTML = `
      <div class="mini-game-card">
        <div class="mini-header">
          <span class="mini-title">🔢 数学课 · 第 ${lesson.index + 1}/${lesson.total} 题</span>
          <button type="button" class="mini-back-btn" id="btn-back">下课</button>
        </div>
        <div class="lesson-progress">${dots}</div>
        <div class="chalkboard-box">
          <button type="button" class="speak-btn" id="btn-speak-math" title="再听一遍">🔊</button>
          <div class="chalk-prompt">${q.type === 'sub' ? '划掉的表示拿走啦，还剩几个？' : (q.type === 'add' ? '合起来一共有几个？' : '仔细数一数哦！')}</div>
          <div class="chalk-equation">${q.equation}</div>
          ${renderMathVisual(q)}
        </div>
        <div class="quiz-options">
          ${q.options.map(num => `
            <button type="button" class="quiz-opt-btn" data-ans="${num}">${num}</button>
          `).join('')}
        </div>
        <div class="lesson-feedback ${lesson.warn ? 'warn' : ''}">${lesson.feedback}</div>
      </div>
    `;

    document.getElementById('btn-back').addEventListener('click', () => { exitActivity(true); renderPanelBody(); });
    document.getElementById('btn-speak-math').addEventListener('click', () => SFX.speak(q.spoken));
    els.panelBody.querySelectorAll('.quiz-opt-btn').forEach(btn => {
      btn.addEventListener('click', () => handleMathAnswer(Number(btn.dataset.ans), btn));
    });
  }

  function rewardCompletedLesson(lesson, badge) {
    if (lesson.index + 1 !== lesson.total) return;
    earnBadge(badge);
    addRewards({ xp: 34, mood: 18, energy: -8, flowers: 3 });
  }

  function handleMathAnswer(choice, btnEl) {
    const lesson = ui.mathLesson;
    if (lesson.locked) return;
    if (choice === lesson.question.answer) {
      lesson.locked = true;
      btnEl.classList.add('correct');
      SFX.playCorrect();
      playElephantAnim('anim-bounce');
      setTempMood('star', 1000);
      spawnParticles(['⭐', '🌺', '✨'], 7);
      state.mathSolved += 1;
      rewardCompletedLesson(lesson, 'math_star');
      saveState();
      lesson.feedback = `答对啦！就是 ${choice}，真聪明！`;
      lesson.warn = false;
      els.panelBody.querySelector('.lesson-feedback').classList.remove('warn');
      els.panelBody.querySelector('.lesson-feedback').textContent = lesson.feedback;
      SFX.speak(lesson.feedback);

      afterRound(() => {
        if (ui.activity !== 'math') return;
        lesson.index += 1;
        if (lesson.index >= lesson.total) {
          SFX.playFanfare();
          exitActivity();
          setSpeech('耶！数学课 5 题全部完成，老师发了 3 朵小红花！');
          renderPanelBody();
        } else {
          lesson.question = createMathQuestion();
          lesson.locked = false;
          lesson.feedback = '';
          renderMathPanel();
          SFX.speak(lesson.question.spoken);
        }
      }, 2000, true);
    } else {
      btnEl.classList.add('wrong');
      SFX.playGentleTry();
      lesson.feedback = '差一点点哦，数一数黑板上的小图案再试试吧！';
      lesson.warn = true;
      SFX.speak(lesson.feedback);
      const fb = els.panelBody.querySelector('.lesson-feedback');
      if (fb) {
        fb.classList.add('warn');
        fb.textContent = lesson.feedback;
      }
      setTimeout(() => btnEl.classList.remove('wrong'), 450);
    }
  }

  /* -------------------- 8. 大一班：上语文课（常用汉字认字） -------------------- */
  function startChineseLesson() {
    const firstQ = createChineseQuestion([]);
    ui.chineseLesson = {
      total: 5,
      index: 0,
      usedChars: [firstQ.target.char],
      locked: false,
      question: firstQ,
      feedback: '',
      warn: false
    };
    setSpeech('叮铃铃～大一班语文识字课开始啦！听声音、看图画，一起认识常用汉字吧！', { speak: false });
    els.stageHint.textContent = '📖 点击小喇叭可以反复听汉字标准读音哦！';
    renderChinesePanel();
    SFX.speak('语文识字课开始啦！', firstQ.spoken);
  }

  function renderChinesePanel() {
    const lesson = ui.chineseLesson;
    const q = lesson.question;
    els.panelBody.scrollTop = 0;
    setSpeech(q.spoken, { speak: false });
    const dots = Array.from({ length: lesson.total }, (_, i) => {
      const cls = i < lesson.index ? 'done' : (i === lesson.index ? 'current' : '');
      return `<div class="lesson-dot ${cls}"></div>`;
    }).join('');

    const boardHtml = q.mode === 'pic_to_char'
      ? `
        <div class="chalk-prompt">看图找一找，哪个字读 ${q.target.pinyin}？</div>
        <div class="hanzi-pic-large">${Art.renderHanziIcon(q.target.icon)}</div>
      `
      : `
        <div class="chalk-prompt">认一认这个字，选出对应的图画！</div>
        <div class="hanzi-pinyin">${q.target.pinyin}</div>
        <div class="hanzi-big">${q.target.char}</div>
      `;

    const optsHtml = q.mode === 'pic_to_char'
      ? q.options.map(item => `
          <button type="button" class="quiz-opt-btn" data-char="${item.char}">
            <span>${item.char}</span>
            <span class="quiz-opt-sub">${item.pinyin}</span>
          </button>
        `).join('')
      : q.options.map(item => `
          <button type="button" class="quiz-opt-btn" data-char="${item.char}">
            <div class="quiz-opt-svg">${Art.renderHanziIcon(item.icon)}</div>
            <span class="quiz-opt-sub">${item.word}</span>
          </button>
        `).join('');

    els.panelBody.innerHTML = `
      <div class="mini-game-card">
        <div class="mini-header">
          <span class="mini-title">📖 语文课 · 第 ${lesson.index + 1}/${lesson.total} 题</span>
          <button type="button" class="mini-back-btn" id="btn-back">下课</button>
        </div>
        <div class="lesson-progress">${dots}</div>
        <div class="chalkboard-box">
          <button type="button" class="speak-btn" id="btn-speak-cn" title="再听一遍">🔊</button>
          ${boardHtml}
        </div>
        <div class="quiz-options">${optsHtml}</div>
        <div class="lesson-feedback ${lesson.warn ? 'warn' : ''}">${lesson.feedback}</div>
      </div>
    `;

    document.getElementById('btn-back').addEventListener('click', () => { exitActivity(true); renderPanelBody(); });
    document.getElementById('btn-speak-cn').addEventListener('click', () => SFX.speak(q.spoken));
    els.panelBody.querySelectorAll('.quiz-opt-btn').forEach(btn => {
      btn.addEventListener('click', () => handleChineseAnswer(btn.dataset.char, btn));
    });
  }

  function handleChineseAnswer(charChoice, btnEl) {
    const lesson = ui.chineseLesson;
    if (lesson.locked) return;
    const target = lesson.question.target;

    if (charChoice === target.char) {
      lesson.locked = true;
      btnEl.classList.add('correct');
      SFX.playCorrect();
      playElephantAnim('anim-bounce');
      setTempMood('star', 1000);
      spawnParticles(['📖', '🌺', '✨'], 7);

      state.chineseSolved += 1;
      rewardCompletedLesson(lesson, 'hanzi_star');
      if (!state.learnedChars.includes(target.char)) {
        state.learnedChars.push(target.char);
      }
      saveState();

      lesson.feedback = `棒极啦！${target.char}（${target.pinyin}），${target.word}！`;
      lesson.warn = false;
      els.panelBody.querySelector('.lesson-feedback').classList.remove('warn');
      els.panelBody.querySelector('.lesson-feedback').textContent = lesson.feedback;
      SFX.speak(`棒极啦！${target.char}，${target.word}！`);

      afterRound(() => {
        if (ui.activity !== 'chinese') return;
        lesson.index += 1;
        if (lesson.index >= lesson.total) {
          SFX.playFanfare();
          exitActivity();
          setSpeech(`哇！语文识字课满星完成，小象已经认识 ${state.learnedChars.length} 个汉字啦！`);
          renderPanelBody();
        } else {
          const nextQ = createChineseQuestion(lesson.usedChars);
          lesson.usedChars.push(nextQ.target.char);
          lesson.question = nextQ;
          lesson.locked = false;
          lesson.feedback = '';
          renderChinesePanel();
          SFX.speak(nextQ.spoken);
        }
      }, 2400, true);
    } else {
      btnEl.classList.add('wrong');
      SFX.playGentleTry();
      lesson.feedback = '没关系，点右上角小喇叭再听一遍提示吧！';
      lesson.warn = true;
      SFX.speak('没关系，再听一遍哦。', lesson.question.spoken);
      const fb = els.panelBody.querySelector('.lesson-feedback');
      if (fb) {
        fb.classList.add('warn');
        fb.textContent = lesson.feedback;
      }
      setTimeout(() => btnEl.classList.remove('wrong'), 450);
    }
  }

  /* -------------------- 9. 汉字卡片墙（点读复习） -------------------- */
  function renderHanziWallPanel() {
    els.panelBody.innerHTML = `
      <div class="mini-game-card">
        <div class="mini-header">
          <span class="mini-title">🗂️ 汉字墙 (<span id="learned-count">${state.learnedChars.length}</span>/${HANZI_BANK.length})</span>
          <button type="button" class="mini-back-btn" id="btn-back">返回</button>
        </div>
        <p class="mini-desc">绿色边框是已经学过的汉字，点任意卡片听标准读音！</p>
        <div class="hanzi-wall-grid">
          ${HANZI_BANK.map(item => {
            const learned = state.learnedChars.includes(item.char);
            return `
              <button type="button" class="hanzi-wall-card ${learned ? 'learned' : ''}" data-char="${item.char}">
                <span class="hanzi-wall-py">${item.pinyin}</span>
                <span class="hanzi-wall-char">${item.char}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
    document.getElementById('btn-back').addEventListener('click', () => { exitActivity(true); renderPanelBody(); });
    els.panelBody.querySelectorAll('.hanzi-wall-card').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = HANZI_BANK.find(h => h.char === btn.dataset.char);
        if (!item) return;
        SFX.playClick();
        setSpeech(`「${item.char}」（${item.pinyin}）—— ${item.word}，${item.hint}！`, { speak: false });
        SFX.speak(`${item.char}，${item.word}，${item.hint}`);
        playElephantAnim('anim-wiggle', 400);
        if (!state.learnedChars.includes(item.char)) {
          state.learnedChars.push(item.char);
          saveState();
          btn.classList.add('learned');
          document.getElementById('learned-count').textContent = state.learnedChars.length;
        }
      });
    });
  }

  /* -------------------- 10. 好朋友标签页 -------------------- */
  function renderFriendsPanel() {
    els.panelBody.innerHTML = `
      <div class="mini-game-card">
        <div class="mini-header">
          <span class="mini-title">🌈 幼儿园好朋友</span>
        </div>
        <p class="mini-desc">点一位小伙伴请它走上舞台和小象一起玩！</p>
        <div class="friend-grid">
          ${FRIENDS.map(f => {
            const level = state.friendsAffinity[f.id] || 1;
            const onStage = ui.stageFriends.some(sf => sf.id === f.id);
            return `
              <button type="button" class="friend-card ${onStage ? 'selected' : ''}" data-fid="${f.id}">
                <div class="friend-avatar-box">${Art.renderFriend(f.id, true)}</div>
                <span class="friend-name">${f.name}</span>
                <span class="friend-hearts">💖 亲密 Lv.${level}</span>
              </button>
            `;
          }).join('')}
        </div>
        <div class="action-grid">
          <button type="button" class="action-card theme-friend" id="btn-friend-hide">
            <span class="action-card-ico">🙈</span>
            <span class="action-card-title">玩捉迷藏</span>
          </button>
          <button type="button" class="action-card theme-play" id="btn-friend-snack">
            <span class="action-card-ico">🍓</span>
            <span class="action-card-title">分享点心</span>
          </button>
        </div>
      </div>
    `;

    els.panelBody.querySelectorAll('.friend-card').forEach(btn => {
      btn.addEventListener('click', () => {
        const f = FRIENDS.find(item => item.id === btn.dataset.fid);
        if (!f) return;
        SFX.playGiggle();
        ui.stageFriends = [{ id: f.id, happy: true }];
        renderStageFriends();
        playElephantAnim('anim-bounce');
        spawnParticles(['💖', f.emoji, '✨'], 7);
        state.friendsAffinity[f.id] = (state.friendsAffinity[f.id] || 1) + 1;
        addRewards({ xp: 10, mood: 14 });
        setSpeech(`${f.name}跑过来啦！「${f.lines[0]}」`);
        renderFriendsPanel();
      });
    });

    document.getElementById('btn-friend-hide').addEventListener('click', () => startActivity('hide'));
    document.getElementById('btn-friend-snack').addEventListener('click', () => startActivity('snack'));
  }

  /* -------------------- 11. 装扮配饰标签页 -------------------- */
  function renderDressPanel() {
    els.panelBody.innerHTML = `
      <div class="mini-game-card">
        <div class="mini-header">
          <span class="mini-title">🎀 小象装扮盒</span>
          <span style="font-size:13px;font-weight:800;color:#d94173">🌺 现有 ${state.flowers} 朵</span>
        </div>
        <p class="mini-desc">用赚到的小红花给小象解锁可爱的发饰、帽子和围巾！</p>
        <div class="acc-grid">
          ${ACCESSORIES.map(acc => {
            const owned = state.ownedAccessories.includes(acc.id);
            const active = state.accessory === acc.id;
            return `
              <button type="button" class="acc-btn ${active ? 'active' : ''} ${owned ? '' : 'locked'}" data-acc="${acc.id}">
                <span class="acc-ico">${acc.emoji}</span>
                <span class="acc-name">${acc.name}</span>
                <span class="acc-cost">${active ? '已佩戴' : (owned ? '点击戴上' : `🌺 ${acc.cost} 朵解锁`)}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;

    els.panelBody.querySelectorAll('.acc-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const acc = ACCESSORIES.find(a => a.id === btn.dataset.acc);
        if (!acc) return;
        const owned = state.ownedAccessories.includes(acc.id);
        if (!owned) {
          if (state.flowers < acc.cost) {
            SFX.playGentleTry();
            setSpeech(`小红花还差 ${acc.cost - state.flowers} 朵哦，喝奶、和好朋友玩或上课都能赢小红花！`);
            return;
          }
          state.flowers -= acc.cost;
          state.ownedAccessories.push(acc.id);
          SFX.playCorrect();
          spawnParticles(['✨', acc.emoji, '💖'], 9);
        } else {
          SFX.playClick();
        }
        state.accessory = acc.id;
        saveState();
        renderTopBar();
        renderElephantActor();
        playElephantAnim('anim-bounce');
        setSpeech(acc.id === 'none' ? '轻装上阵也很可爱！' : `哇！戴上【${acc.name}】真漂亮呀！`);
        renderDressPanel();
      });
    });
  }

  /* ==================== 升班仪式 & 毕业典礼 ==================== */
  function openPromotionModal(target) {
    if (target === 'graduated' && missingLessons()) return;
    if (state.xp[state.stage] < 100 && !(state.graduated && target === 'graduated')) return;
    exitActivity();
    renderPanelBody();
    SFX.playFanfare();
    spawnParticles(['🎉', '✨', '🌺', '⭐'], 16);

    if (target === 'middle' || target === 'senior') {
      const nextInfo = STAGES[target];
      if (!state.unlockedStages.includes(target)) {
        state.unlockedStages.push(target);
      }
      state.stage = target;
      saveState();
      if (target === 'middle') earnBadge('mid_student');
      if (target === 'senior') earnBadge('sen_student');
      setSpeech(nextInfo.greeting, { speak: false });

      exitActivity();
      ui.tab = 'main';
      renderTopBar();
      renderStageScene();
      renderPanelTabs();
      renderPanelBody();

      els.modalContent.innerHTML = `
        <h2 class="modal-title">🎉 恭喜升入【${nextInfo.icon} ${nextInfo.name}】！</h2>
        <div style="width:170px;height:170px;margin:0 auto 10px;">
          ${Art.renderElephant(target, 'star', state.accessory)}
        </div>
        <p style="text-align:center;font-size:15px;font-weight:700;line-height:1.5;margin:0 0 14px;">
          ${target === 'middle'
            ? '小象宝宝长成胖乎乎的中一班小朋友啦！<br>解锁新玩法：<strong>操场捉迷藏、分享点心、搭彩虹积木、好朋友系统</strong>！'
            : '中一班小象长高站起来，升入大一班啦！<br>解锁新玩法：<strong>10 以内数学课、30 个常用汉字语文课、汉字点读墙</strong>！'
          }
        </p>
        <button type="button" class="big-cta-btn" id="btn-promo-ok">✨ 太棒啦，去新班级玩！</button>
      `;
      openModal();
      SFX.speak(
        target === 'middle'
          ? '恭喜小象宝宝升入中一班！现在可以和好朋友玩捉迷藏、分享点心和搭积木啦！'
          : '恭喜小象升入大一班！现在可以上数学课和语文识字课啦！'
      );
      document.getElementById('btn-promo-ok').addEventListener('click', closeModal);
      return;
    }

    // 大一班毕业典礼
    state.graduated = true;
    if (!state.ownedAccessories.includes('gradcap')) {
      state.ownedAccessories.push('gradcap');
    }
    state.accessory = 'gradcap';
    earnBadge('graduate');
    setSpeech('毕业啦！快来拍张纪念照吧！', { speak: false });
    saveState();
    renderTopBar();
    renderElephantActor();

    els.modalContent.innerHTML = `
      <h2 class="modal-title">🎓 阳光幼儿园大一班 · 毕业典礼！</h2>
      <div style="display:flex;align-items:flex-end;justify-content:center;gap:4px;margin:4px auto 12px;">
        <div style="width:82px;height:88px">${Art.renderFriend('bunny', true)}</div>
        <div style="width:155px;height:155px">${Art.renderElephant('senior', 'star', 'gradcap')}</div>
        <div style="width:82px;height:88px">${Art.renderFriend('bear', true)}</div>
      </div>
      <p style="text-align:center;font-size:15px;font-weight:700;line-height:1.55;margin:0 0 12px;">
        祝贺小象从软萌宝宝一路成长为优秀的【大一班毕业生】！<br>
        已答对 <strong>${state.mathSolved}</strong> 道数学题 · 认识 <strong>${state.learnedChars.length}</strong> 个汉字 · 收获 <strong>${state.flowers}</strong> 朵小红花！<br>
        已免费获赠【🎓 毕业博士帽】！
      </p>
      <div class="modal-btn-row">
        <button type="button" class="big-cta-btn" id="btn-grad-photo">📷 保存毕业纪念照</button>
        <button type="button" class="big-cta-btn secondary" id="btn-grad-ok">继续留在教室玩</button>
      </div>
    `;
    openModal();
    SFX.speak('祝贺小象从阳光幼儿园大一班光荣毕业啦！免费获赠毕业博士帽，快来拍毕业纪念照吧！');
    document.getElementById('btn-grad-photo').addEventListener('click', () => {
      closeModal();
      openPhotoExport();
    });
    document.getElementById('btn-grad-ok').addEventListener('click', closeModal);
  }

  /* ==================== 成长册（三阶段原图进化路线 + 体验切换 + 勋章） ==================== */
  function openAlbumModal() {
    SFX.playClick();
    const evoHtml = STAGE_ORDER.map((sid, idx) => {
      const info = STAGES[sid];
      const unlocked = state.unlockedStages.includes(sid);
      const isCurrent = state.stage === sid;
      const node = `
        <button type="button" class="evo-node ${isCurrent ? 'current' : ''} ${unlocked ? '' : 'locked'}" data-jump="${sid}">
          <div class="evo-thumb">${Art.renderElephant(sid, isCurrent ? 'happy' : 'normal', isCurrent ? state.accessory : 'none')}</div>
          <strong style="font-size:13px">${info.icon} ${info.name}</strong>
          <span style="font-size:11px;color:#887f74">${isCurrent ? '当前阶段' : (unlocked ? '点此切换' : '点此提前体验')}</span>
        </button>
      `;
      return idx < STAGE_ORDER.length - 1 ? `${node}<div class="evo-arrow">➜</div>` : node;
    }).join('');

    const badgeHtml = BADGES.map(b => {
      const got = state.badges.includes(b.id);
      return `
        <div class="badge-item ${got ? 'earned' : 'dim'}" title="${b.desc}">
          <span style="font-size:24px">${b.icon}</span>
          <span>${b.name}</span>
          <span style="font-size:10px;color:#8b8278;font-weight:600">${b.desc}</span>
        </div>
      `;
    }).join('');

    els.modalContent.innerHTML = `
      <h2 class="modal-title">📖 小象成长册</h2>
      <div class="evo-strip">${evoHtml}</div>
      <p style="font-size:13px;color:#6f685f;margin:0 0 10px;font-weight:700;">
        已升入的班级可以随时回顾。提前试玩不影响成长记录，点顶部返回。
      </p>
      <div style="font-size:14px;font-weight:900;margin-bottom:8px;">🏅 成长勋章（${state.badges.length}/${BADGES.length}）</div>
      <div class="badge-list">${badgeHtml}</div>
      <div style="font-size:13px;color:#6f685f;font-weight:700;margin-bottom:10px;">
        统计：喂奶 ${state.milkFedCount} 瓶 · 数学答对 ${state.mathSolved} 题 · 已认汉字 ${state.learnedChars.length}/${HANZI_BANK.length} 个
      </div>
      <div class="modal-btn-row">
        <button type="button" class="mini-back-btn" id="btn-reset-save" style="padding:10px 14px;background:#ffeaea;border-color:#d95d5d;color:#a82424;">🔄 重新领养小象宝宝</button>
      </div>
    `;
    openModal();

    els.modalContent.querySelectorAll('.evo-node').forEach(btn => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.jump;
        if (original) state = original;
        original = null;
        if (!state.unlockedStages.includes(sid)) {
          original = state;
          state = JSON.parse(JSON.stringify(original));
        }
        previewButton.hidden = !original;
        state.stage = sid;
        saveState();
        exitActivity();
        ui.tab = 'main';
        renderTopBar();
        renderStageScene();
        renderPanelTabs();
        renderPanelBody();
        setSpeech(STAGES[sid].greeting);
        closeModal();
        SFX.playGiggle();
      });
    });

    document.getElementById('btn-reset-save').hidden = Boolean(original);
    document.getElementById('btn-reset-save').addEventListener('click', () => {
      const btn = document.getElementById('btn-reset-save');
      if (btn.dataset.confirm !== 'yes') {
        btn.dataset.confirm = 'yes';
        btn.textContent = '⚠️ 再点一次确认重新开始';
        return;
      }
      state = createDefaultState();
      saveState();
      exitActivity();
      ui.tab = 'main';
      renderTopBar();
      renderStageScene();
      renderPanelTabs();
      renderPanelBody();
      setSpeech(STAGES.baby.greeting);
      closeModal();
    });
  }

  /* ==================== 拍照留念（Canvas 合成拍立得 PNG 纪念卡） ==================== */
  function svgToImage(svgString) {
    return new Promise((resolve, reject) => {
      const size = svgString.includes('800 520') ? [636, 560] : svgString.includes('180 190') ? [190, 200] : [360, 360];
      svgString = svgString.replace('<svg ', '<svg width="' + size[0] + '" height="' + size[1] + '" ');
      const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = err => {
        URL.revokeObjectURL(url);
        reject(err);
      };
      img.src = url;
    });
  }

  async function openPhotoExport() {
    SFX.playClick();
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 720;
      canvas.height = 860;
      const ctx = canvas.getContext('2d');

      // 拍立得奶油相纸底
      ctx.fillStyle = '#FFFDF7';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#383645';
      ctx.lineWidth = 8;
      ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

      // 画面裁切区
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(42, 46, 636, 560, 24);
      ctx.clip();

      const bgImg = await svgToImage(Art.renderScene(state.stage));
      ctx.drawImage(bgImg, 42, 46, 636, 560);

      // 如果有好朋友在舞台上也一起拍进去
      if (ui.stageFriends.length >= 1) {
        const f1Img = await svgToImage(Art.renderFriend(ui.stageFriends[0].id, true));
        ctx.drawImage(f1Img, 72, 355, 190, 200);
      }
      if (ui.stageFriends.length >= 2) {
        const f2Img = await svgToImage(Art.renderFriend(ui.stageFriends[1].id, true));
        ctx.drawImage(f2Img, 460, 355, 190, 200);
      }

      const eleImg = await svgToImage(Art.renderElephant(state.stage, ui.mood === 'sleep' ? 'sleep' : 'happy', state.accessory));
      ctx.drawImage(eleImg, 180, 225, 360, 360);
      ctx.restore();

      ctx.strokeStyle = '#383645';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(42, 46, 636, 560, 24);
      ctx.stroke();

      // 底部纪念文字
      const stageInfo = STAGES[state.stage];
      ctx.fillStyle = '#383645';
      ctx.font = '900 34px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`小象成长记 · ${stageInfo.icon} ${stageInfo.name}`, 360, 672);

      ctx.fillStyle = '#6B6478';
      ctx.font = '700 22px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText(
        `🌺 小红花 ${state.flowers} 朵   🔢 数学 ${state.mathSolved} 题   📖 识字 ${state.learnedChars.length} 个`,
        360,
        724
      );

      ctx.fillStyle = '#E67355';
      ctx.font = '800 20px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText(
        state.graduated ? '🎓 荣获「阳光幼儿园大一班优秀毕业生」称号！' : '✨ 每天都在快乐长大一点点 ✨',
        360,
        782
      );

      const dataUrl = canvas.toDataURL('image/png');
      els.modalContent.innerHTML = `
        <h2 class="modal-title">📷 小象成长纪念照</h2>
        <img class="photo-preview-img" src="${dataUrl}" alt="小象成长纪念照" />
        <div class="modal-btn-row">
          <a href="${dataUrl}" download="小象成长记-${stageInfo.name}.png" style="text-decoration:none;flex:1;">
            <button type="button" class="big-cta-btn">💾 保存到相册 / 下载图片</button>
          </a>
        </div>
      `;
      openModal();
    } catch (e) {
      setSpeech('拍照稍微卡了一下，再点一次相机试试哦！');
    }
  }

  /* ==================== 弹窗控制 ==================== */
  function openModal() {
    document.getElementById('modal-card').scrollTop = 0;
    els.modalBackdrop.classList.remove('hidden');
  }

  function closeModal() {
    els.modalBackdrop.classList.add('hidden');
  }

  /* ==================== 事件绑定与初始化 ==================== */
  function bindEvents() {
    // 首次触摸/点击立即解锁 iOS/iPad Safari 音频和语音朗读
    const unlockOnce = () => {
      SFX.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('touchstart', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('touchstart', unlockOnce, { passive: true });

    // 语音朗读中给对话框加脉冲光效
    SFX.onSpeakStateChange = isSpeaking => {
      els.speechBubble.classList.toggle('is-speaking', Boolean(isSpeaking));
    };

    // 点击小象对话气泡随时重听语音
    els.speechBubble.addEventListener('click', () => {
      SFX.unlock();
      const text = els.speechText.textContent.replace(/（[^）]*）/g, '');
      if (text) SFX.speak(text);
    });

    // 直接戳一戳小象互动
    els.elephantWrap.addEventListener('click', () => {
      if (ui.activity && ui.activity !== 'sleep') return;
      if (ui.activity === 'sleep') {
        setSpeech('嘘～小象正在香甜睡觉哦！');
        return;
      }
      SFX.playGiggle();
      playElephantAnim('anim-bounce');
      setTempMood('happy', 1500);
      spawnParticles(['💖', '✨', '🌸'], 6, 50, 50);
      const lines = STAGES[state.stage].petLines;
      setSpeech(lines[Math.floor(Math.random() * lines.length)]);
      addRewards({ mood: 5 });
    });

    previewButton.addEventListener('click', () => {
      if (!original) return;
      state = original;
      original = null;
      previewButton.hidden = true;
      exitActivity(true);
      ui.tab = 'main';
      renderTopBar();
      renderStageScene();
      renderPanelTabs();
      renderPanelBody();
      setSpeech(STAGES[state.stage].greeting);
    });
    els.stageBadge.addEventListener('click', openAlbumModal);
    els.btnAlbum.addEventListener('click', openAlbumModal);
    els.btnCamera.addEventListener('click', openPhotoExport);

    els.btnSound.addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      SFX.enabled = state.soundEnabled;
      saveState();
      renderTopBar();
      if (state.soundEnabled) {
        SFX.unlock();
        SFX.playClick();
        if (ui.activity === 'sleep') SFX.playLullaby();
        SFX.speak(els.speechText.textContent);
      } else {
        SFX.silence();
      }
    });

    els.promoteBtn.addEventListener('click', () => {
      const info = STAGES[state.stage];
      openPromotionModal(info.nextStage);
    });

    els.modalClose.addEventListener('click', closeModal);
    els.modalBackdrop.addEventListener('click', e => {
      if (e.target === els.modalBackdrop) closeModal();
    });
  }

  function init() {
    bindEvents();
    renderTopBar();
    renderStageScene();
    renderPanelTabs();
    renderPanelBody();
    // 首次加载不强行自动播放（避免被浏览器拦截），点击气泡或任意按钮即自动朗读
    setSpeech(STAGES[state.stage].greeting, { speak: false });
  }

  init();
})();
