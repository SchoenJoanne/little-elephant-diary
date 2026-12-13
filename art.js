/* =========================================================
   《小象成长记》2D 暖色绘本风 SVG 美术库
   忠实致敬小朋友手绘的三阶段小象（宝宝 -> 中一班坐姿 -> 大一班站立）
   ========================================================= */
(function (global) {
  'use strict';

  const INK = '#363544';
  const ELE_MAIN = '#96A3BA';
  const ELE_DARK = '#7E8CA6';
  const ELE_LIGHT = '#B5C1D6';
  const ELE_EAR_IN = '#B9C3D4';
  const CHEEK = '#FF86A6';

  /**
   * 绘制小象表情（眼睛）
   */
  function renderEyes(mood, lx, rx, y) {
    if (mood === 'sleep') {
      return `
        <path d="M${lx - 7} ${y} Q${lx} ${y + 6} ${lx + 7} ${y}" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M${rx - 7} ${y} Q${rx} ${y + 6} ${rx + 7} ${y}" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
      `;
    }
    if (mood === 'happy' || mood === 'drink') {
      return `
        <path d="M${lx - 7} ${y + 2} Q${lx} ${y - 6} ${lx + 7} ${y + 2}" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
        <path d="M${rx - 7} ${y + 2} Q${rx} ${y - 6} ${rx + 7} ${y + 2}" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
      `;
    }
    if (mood === 'star') {
      return `
        <g fill="#FFB800" stroke="${INK}" stroke-width="2" stroke-linejoin="round">
          <polygon points="${lx},${y - 9} ${lx + 3},${y - 3} ${lx + 9},${y - 2} ${lx + 4},${y + 3} ${lx + 6},${y + 9} ${lx},${y + 5} ${lx - 6},${y + 9} ${lx - 4},${y + 3} ${lx - 9},${y - 2} ${lx - 3},${y - 3}"/>
          <polygon points="${rx},${y - 9} ${rx + 3},${y - 3} ${rx + 9},${y - 2} ${rx + 4},${y + 3} ${rx + 6},${y + 9} ${rx},${y + 5} ${rx - 6},${y + 9} ${rx - 4},${y + 3} ${rx - 9},${y - 2} ${rx - 3},${y - 3}"/>
        </g>
      `;
    }
    // 默认：原图同款萌萌黑豆眼 + 小白点高光
    return `
      <circle cx="${lx}" cy="${y}" r="5" fill="${INK}"/>
      <circle cx="${lx - 1.6}" cy="${y - 1.7}" r="1.7" fill="#FFFFFF"/>
      <circle cx="${rx}" cy="${y}" r="5" fill="${INK}"/>
      <circle cx="${rx - 1.6}" cy="${y - 1.7}" r="1.7" fill="#FFFFFF"/>
    `;
  }

  /**
   * 绘制小象头顶/胸前配饰
   */
  function renderAccessory(accId, stage) {
    if (!accId || accId === 'none') return '';
    // 根据阶段定位头顶 y 坐标与缩放
    const headTopY = stage === 'baby' ? 116 : (stage === 'middle' ? 68 : 54);
    const scale = stage === 'baby' ? 0.85 : 1;

    switch (accId) {
      case 'flower':
        return `
          <g transform="translate(178, ${headTopY + 12}) scale(${scale}) rotate(14)">
            <circle cx="0" cy="-10" r="8" fill="#FF6B93" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="9.5" cy="-3" r="8" fill="#FF6B93" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="6" cy="8" r="8" fill="#FF6B93" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="-6" cy="8" r="8" fill="#FF6B93" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="-9.5" cy="-3" r="8" fill="#FF6B93" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="0" cy="0" r="6" fill="#FFD94A" stroke="${INK}" stroke-width="2.4"/>
          </g>`;
      case 'bow':
        return `
          <g transform="translate(150, ${headTopY - 2}) scale(${scale})">
            <path d="M-4 0 L-24 -12 Q-28 0 -24 12 Z" fill="#FF7CA8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
            <path d="M4 0 L24 -12 Q28 0 24 12 Z" fill="#FF7CA8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
            <circle cx="0" cy="0" r="7" fill="#FF4F8B" stroke="${INK}" stroke-width="3"/>
          </g>`;
      case 'hat':
        return `
          <g transform="translate(150, ${headTopY + 4}) scale(${scale})">
            <ellipse cx="0" cy="4" rx="44" ry="11" fill="#FFD447" stroke="${INK}" stroke-width="3.5"/>
            <path d="M-28 3 C-28 -26 28 -26 28 3 Z" fill="#FFE066" stroke="${INK}" stroke-width="3.5"/>
            <rect x="-26" y="-5" width="52" height="8" rx="4" fill="#FF7B54" stroke="${INK}" stroke-width="2.5"/>
          </g>`;
      case 'crown':
        return `
          <g transform="translate(150, ${headTopY + 2}) scale(${scale})">
            <path d="M-24 6 L-28 -16 L-10 -4 L0 -22 L10 -4 L28 -16 L24 6 Z" fill="#FFD645" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
            <circle cx="0" cy="-5" r="4" fill="#FF5D8F"/>
            <circle cx="-14" cy="-1" r="3" fill="#63C5FF"/>
            <circle cx="14" cy="-1" r="3" fill="#63C5FF"/>
          </g>`;
      case 'scarf': {
        const neckY = stage === 'baby' ? 214 : (stage === 'middle' ? 174 : 162);
        return `
          <g transform="translate(150, ${neckY}) scale(${scale})">
            <path d="M-34 -4 Q0 12 34 -4 L30 10 Q0 24 -30 10 Z" fill="#FF6B6B" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
            <path d="M12 8 L24 30 L8 28 L4 12 Z" fill="#FF5252" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
            <circle cx="10" cy="8" r="6" fill="#FFD94A" stroke="${INK}" stroke-width="2.5"/>
          </g>`;
      }
      case 'gradcap':
        return `
          <g transform="translate(150, ${headTopY + 2}) scale(${scale})">
            <polygon points="0,-24 44,-8 0,6 -44,-8" fill="#3B4259" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
            <path d="M-22 -2 L-22 10 Q0 18 22 10 L22 -2" fill="#2D3347" stroke="${INK}" stroke-width="3"/>
            <path d="M0 -8 Q26 -2 34 18" fill="none" stroke="#FFD645" stroke-width="3.5" stroke-linecap="round"/>
            <circle cx="34" cy="20" r="5" fill="#FFD645" stroke="${INK}" stroke-width="2"/>
          </g>`;
      default:
        return '';
    }
  }

  /**
   * 主角小象 3 阶段完整 SVG（viewBox 0 0 300 300）
   * stage: 'baby' | 'middle' | 'senior'
   * mood: 'normal' | 'happy' | 'sleep' | 'drink' | 'star'
   */
  function renderElephant(stage = 'baby', mood = 'normal', accId = 'none') {
    const trunkCurl = (mood === 'happy' || mood === 'star')
      ? 'M141 180 C140 202 128 214 114 205 C106 199 114 188 122 194'
      : null;

    if (stage === 'baby') {
      // 👶 宝宝期：致敬原图最左迷你软萌大耳象宝宝 + 温馨云朵小软垫与小围兜
      return `
        <svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="eleBabyBody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${ELE_LIGHT}"/>
              <stop offset="55%" stop-color="${ELE_MAIN}"/>
              <stop offset="100%" stop-color="${ELE_DARK}"/>
            </linearGradient>
          </defs>
          <!-- 云朵软垫 -->
          <ellipse cx="150" cy="252" rx="92" ry="22" fill="#FFF2C2" stroke="${INK}" stroke-width="3.5"/>
          <ellipse cx="150" cy="248" rx="76" ry="14" fill="#FFF9E2"/>
          <!-- 小巧软萌婴儿小身子（包裹奶黄小肚兜/小纸尿裤） -->
          <path d="M118 206 C112 232 122 252 150 252 C178 252 188 232 182 206 Z" fill="url(#eleBabyBody)" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/>
          <!-- 奶黄色小婴儿围兜 -->
          <path d="M126 206 Q150 236 174 206 Q150 214 126 206 Z" fill="#FFE680" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
          <circle cx="150" cy="217" r="4" fill="#FF8DA1"/>
          <!-- 小短脚丫 -->
          <ellipse cx="122" cy="242" rx="14" ry="10" fill="${ELE_MAIN}" stroke="${INK}" stroke-width="3.8"/>
          <ellipse cx="178" cy="242" rx="14" ry="10" fill="${ELE_MAIN}" stroke="${INK}" stroke-width="3.8"/>
          <!-- 大圆耳朵（致敬原图：大耳朵 + 耳内双弧线） -->
          <g class="ele-ears">
            <path d="M108 144 C64 114 48 158 64 192 C76 216 106 206 112 184" fill="${ELE_MAIN}" stroke="${INK}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M96 154 C74 140 68 168 78 186 C86 198 100 190 102 180" fill="${ELE_EAR_IN}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
            <path d="M84 166 L93 166 M84 174 L92 174" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>

            <path d="M192 144 C236 114 252 158 236 192 C224 216 194 206 188 184" fill="${ELE_MAIN}" stroke="${INK}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M204 154 C226 140 232 168 222 186 C214 198 200 190 198 180" fill="${ELE_EAR_IN}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
            <path d="M216 166 L207 166 M216 174 L208 174" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
          </g>
          <!-- 圆滚滚小象宝宝脑袋 -->
          <ellipse cx="150" cy="166" rx="48" ry="43" fill="url(#eleBabyBody)" stroke="${INK}" stroke-width="4.6"/>
          <!-- 头顶呆毛 -->
          <path d="M148 123 Q150 112 158 114 M150 123 Q142 113 138 117" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
          <!-- 眼睛 -->
          ${renderEyes(mood, 130, 170, 166)}
          <!-- 原图同款粉红圆腮红 -->
          <ellipse cx="118" cy="179" rx="7.5" ry="5" fill="${CHEEK}" opacity="0.88"/>
          <ellipse cx="182" cy="179" rx="7.5" ry="5" fill="${CHEEK}" opacity="0.88"/>
          <!-- 软萌小短鼻（带原图弯曲和横纹） -->
          ${mood === 'drink'
            ? `<path d="M143 176 C142 192 145 202 154 202 C161 202 162 194 157 188 C155 184 157 179 157 176" fill="${ELE_MAIN}" stroke="${INK}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>`
            : `<path d="M143 175 C142 196 136 206 128 208 C122 209 121 202 126 198 C132 195 135 189 136 178" fill="${ELE_MAIN}" stroke="${INK}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
               <path d="M139 187 Q143 189 145 187 M136 195 Q140 197 142 195" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`
          }
          ${mood === 'drink' ? `<circle cx="159" cy="201" r="6" fill="#FFFFFF" stroke="${INK}" stroke-width="2.5"/>` : ''}
          ${renderAccessory(accId, 'baby')}
        </svg>
      `;
    }

    if (stage === 'middle') {
      // 🎒 中一班：致敬原图中间胖乎乎坐姿小象 + 幼儿园小名牌
      return `
        <svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="eleMidBody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${ELE_LIGHT}"/>
              <stop offset="55%" stop-color="${ELE_MAIN}"/>
              <stop offset="100%" stop-color="${ELE_DARK}"/>
            </linearGradient>
          </defs>
          <!-- 地面柔影 -->
          <ellipse cx="150" cy="264" rx="88" ry="16" fill="rgba(56,54,69,0.12)"/>
          <!-- 胖乎乎坐姿身体（原图经典坐姿轮廓） -->
          <path d="M104 166 C88 206 86 244 108 256 C126 264 174 264 192 256 C214 244 212 206 196 166 Z" fill="url(#eleMidBody)" stroke="${INK}" stroke-width="4.8" stroke-linejoin="round"/>
          <!-- 柔软浅色小肚子 -->
          <ellipse cx="150" cy="218" rx="34" ry="30" fill="${ELE_LIGHT}" opacity="0.55"/>
          <!-- 两侧盘坐胖胖腿与小脚丫（忠实原图左右外撇坐姿！） -->
          <path d="M106 218 C82 222 68 238 74 254 C80 266 106 264 118 252" fill="${ELE_MAIN}" stroke="${INK}" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M84 256 C86 248 92 248 94 256 M96 258 C98 250 104 250 106 258" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>

          <path d="M194 218 C218 222 232 238 226 254 C220 266 194 264 182 252" fill="${ELE_MAIN}" stroke="${INK}" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M216 256 C214 248 208 248 206 256 M204 258 C202 250 196 250 194 258" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
          <!-- 中间搭在肚肚上的两只可爱小前蹄 -->
          <path d="M116 196 C112 224 118 248 132 252 C140 254 144 244 140 226" fill="${ELE_MAIN}" stroke="${INK}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M184 196 C188 224 182 248 168 252 C160 254 156 244 160 226" fill="${ELE_MAIN}" stroke="${INK}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
          <!-- 中一班小名牌 -->
          <g transform="translate(150, 200)">
            <rect x="-24" y="-11" width="48" height="22" rx="8" fill="#FFE169" stroke="${INK}" stroke-width="2.6"/>
            <text x="0" y="4" text-anchor="middle" font-size="11" font-weight="900" fill="${INK}">中一班</text>
          </g>
          <!-- 大圆耳朵 -->
          <path d="M98 106 C46 72 30 124 48 162 C62 190 94 178 102 154" fill="${ELE_MAIN}" stroke="${INK}" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M84 118 C60 104 54 138 66 154 C74 166 88 160 92 148" fill="${ELE_EAR_IN}" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M72 132 L83 132 M72 141 L82 141" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>

          <path d="M202 106 C254 72 270 124 252 162 C238 190 206 178 198 154" fill="${ELE_MAIN}" stroke="${INK}" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M216 118 C240 104 246 138 234 154 C226 166 212 160 208 148" fill="${ELE_EAR_IN}" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M228 132 L217 132 M228 141 L218 141" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
          <!-- 圆润脑袋 -->
          <ellipse cx="150" cy="128" rx="58" ry="52" fill="url(#eleMidBody)" stroke="${INK}" stroke-width="4.8"/>
          <!-- 眼睛 -->
          ${renderEyes(mood, 126, 174, 128)}
          <!-- 粉红腮红 -->
          <ellipse cx="112" cy="144" rx="8.5" ry="5.5" fill="${CHEEK}" opacity="0.88"/>
          <ellipse cx="188" cy="144" rx="8.5" ry="5.5" fill="${CHEEK}" opacity="0.88"/>
          <!-- 弯曲小长鼻（忠实原图向左微翘的弯曲长鼻 + 纹路） -->
          <path d="M142 138 C140 166 131 180 116 182 C108 183 107 172 115 168 C124 164 128 156 130 142" fill="${ELE_MAIN}" stroke="${INK}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M135 154 Q140 156 143 153 M130 164 Q135 166 138 163 M122 173 Q127 175 130 172" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
          ${trunkCurl ? `<circle cx="107" cy="166" r="5" fill="#FF9EB5" opacity="0.85"/>` : ''}
          ${renderAccessory(accId, 'middle')}
        </svg>
      `;
    }

    // 🎓 大一班：致敬原图最右骄傲站立小象 + 幼儿园大一班向日葵徽章 & 小书包肩带
    return `
      <svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="eleSenBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${ELE_LIGHT}"/>
            <stop offset="50%" stop-color="${ELE_MAIN}"/>
            <stop offset="100%" stop-color="${ELE_DARK}"/>
          </linearGradient>
        </defs>
        <!-- 地面柔影 -->
        <ellipse cx="150" cy="272" rx="70" ry="13" fill="rgba(56,54,69,0.13)"/>
        <!-- 背后的小书包轮廓（隐约露出可爱一角） -->
        <rect x="96" y="160" width="108" height="62" rx="22" fill="#FF8C5A" stroke="${INK}" stroke-width="4.2"/>
        <!-- 站立身体与两条小腿（忠实原图最右站立廓形！） -->
        <path d="M112 158
                 L90 202 C86 212 97 220 106 212 L114 196
                 L112 262 C112 270 138 270 138 262 L138 238
                 L162 238 L162 262 C162 270 188 270 188 262 L186 196
                 L194 212 C203 220 214 212 210 202 L188 158 Z"
              fill="url(#eleSenBody)" stroke="${INK}" stroke-width="4.8" stroke-linejoin="round" stroke-linecap="round"/>
        <!-- 书包黄色背带 -->
        <path d="M120 158 Q116 188 122 210" fill="none" stroke="#FFD645" stroke-width="7.5" stroke-linecap="round"/>
        <path d="M120 158 Q116 188 122 210" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M180 158 Q184 188 178 210" fill="none" stroke="#FFD645" stroke-width="7.5" stroke-linecap="round"/>
        <path d="M180 158 Q184 188 178 210" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
        <!-- 大一班荣誉小徽章 -->
        <g transform="translate(150, 198)">
          <rect x="-25" y="-12" width="50" height="24" rx="10" fill="#70D6B2" stroke="${INK}" stroke-width="2.8"/>
          <text x="0" y="4" text-anchor="middle" font-size="11.5" font-weight="900" fill="#FFFFFF">大一班</text>
        </g>
        <!-- 大圆耳朵 -->
        <path d="M98 92 C48 60 34 112 52 148 C66 174 96 164 104 142" fill="${ELE_MAIN}" stroke="${INK}" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M84 104 C62 92 56 124 68 140 C76 150 90 144 94 134" fill="${ELE_EAR_IN}" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M74 118 L84 118 M74 127 L83 127" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>

        <path d="M202 92 C252 60 266 112 248 148 C234 174 204 164 196 142" fill="${ELE_MAIN}" stroke="${INK}" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M216 104 C238 92 244 124 232 140 C224 150 210 144 206 134" fill="${ELE_EAR_IN}" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M226 118 L216 118 M226 127 L217 127" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
        <!-- 脑袋 -->
        <ellipse cx="150" cy="114" rx="56" ry="50" fill="url(#eleSenBody)" stroke="${INK}" stroke-width="4.8"/>
        <!-- 眼睛 -->
        ${renderEyes(mood, 127, 173, 114)}
        <!-- 粉红腮红 -->
        <ellipse cx="114" cy="130" rx="8.5" ry="5.5" fill="${CHEEK}" opacity="0.88"/>
        <ellipse cx="186" cy="130" rx="8.5" ry="5.5" fill="${CHEEK}" opacity="0.88"/>
        <!-- 弯曲小长鼻 -->
        <path d="M142 124 C140 150 132 165 118 167 C110 168 109 158 117 154 C125 150 129 142 131 128" fill="${ELE_MAIN}" stroke="${INK}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M135 140 Q140 142 143 139 M130 150 Q135 152 138 149" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
        ${renderAccessory(accId, 'senior')}
      </svg>
    `;
  }

  /**
   * 3 位幼儿园动物好朋友 SVG
   */
  function renderFriend(friendId, happy = false) {
    const eyes = happy
      ? `<path d="M68 92 Q74 86 80 92 M100 92 Q106 86 112 92" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`
      : `<circle cx="74" cy="92" r="4.5" fill="${INK}"/><circle cx="106" cy="92" r="4.5" fill="${INK}"/><circle cx="72.5" cy="90.5" r="1.5" fill="#fff"/><circle cx="104.5" cy="90.5" r="1.5" fill="#fff"/>`;

    if (friendId === 'bunny') {
      // 小白兔棉花糖
      return `
        <svg viewBox="0 0 180 190" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="90" cy="176" rx="46" ry="9" fill="rgba(56,54,69,0.12)"/>
          <!-- 长耳朵 -->
          <ellipse cx="70" cy="40" rx="14" ry="34" transform="rotate(-10 70 40)" fill="#FFFDF9" stroke="${INK}" stroke-width="4"/>
          <ellipse cx="70" cy="42" rx="7" ry="22" transform="rotate(-10 70 42)" fill="#FFB8CE"/>
          <ellipse cx="110" cy="40" rx="14" ry="34" transform="rotate(10 110 40)" fill="#FFFDF9" stroke="${INK}" stroke-width="4"/>
          <ellipse cx="110" cy="42" rx="7" ry="22" transform="rotate(10 110 42)" fill="#FFB8CE"/>
          <!-- 小裙子身体 -->
          <path d="M62 122 L50 168 Q90 178 130 168 L118 122 Z" fill="#FF9EC0" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <!-- 脑袋 -->
          <ellipse cx="90" cy="94" rx="40" ry="35" fill="#FFFDF9" stroke="${INK}" stroke-width="4"/>
          ${eyes}
          <ellipse cx="64" cy="102" rx="6" ry="4" fill="#FF92B4" opacity="0.8"/>
          <ellipse cx="116" cy="102" rx="6" ry="4" fill="#FF92B4" opacity="0.8"/>
          <path d="M86 101 Q90 106 94 101" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
          <circle cx="90" cy="98" r="3" fill="#FF7CA8"/>
        </svg>`;
    }

    if (friendId === 'bear') {
      // 小熊布丁
      return `
        <svg viewBox="0 0 180 190" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="90" cy="176" rx="48" ry="9" fill="rgba(56,54,69,0.12)"/>
          <!-- 圆耳朵 -->
          <circle cx="58" cy="64" r="16" fill="#C98A55" stroke="${INK}" stroke-width="4"/>
          <circle cx="58" cy="64" r="8" fill="#F2C89B"/>
          <circle cx="122" cy="64" r="16" fill="#C98A55" stroke="${INK}" stroke-width="4"/>
          <circle cx="122" cy="64" r="8" fill="#F2C89B"/>
          <!-- 背带裤身体 -->
          <path d="M60 120 Q52 172 90 172 Q128 172 120 120 Z" fill="#6BB6FF" stroke="${INK}" stroke-width="4"/>
          <rect x="74" y="136" width="32" height="20" rx="6" fill="#FFE066" stroke="${INK}" stroke-width="2.5"/>
          <!-- 脑袋 -->
          <ellipse cx="90" cy="94" rx="42" ry="37" fill="#C98A55" stroke="${INK}" stroke-width="4"/>
          <ellipse cx="90" cy="104" rx="18" ry="14" fill="#F7DEC0"/>
          ${eyes}
          <ellipse cx="64" cy="104" rx="6" ry="4" fill="#FF8C94" opacity="0.75"/>
          <ellipse cx="116" cy="104" rx="6" ry="4" fill="#FF8C94" opacity="0.75"/>
          <ellipse cx="90" cy="99" rx="5" ry="3.5" fill="${INK}"/>
          <path d="M84 106 Q90 112 96 106" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
        </svg>`;
    }

    // 小狐狸橘子
    return `
      <svg viewBox="0 0 180 190" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="90" cy="176" rx="46" ry="9" fill="rgba(56,54,69,0.12)"/>
        <!-- 蓬松尾巴 -->
        <path d="M122 152 Q156 144 152 118 Q138 112 126 132" fill="#FF8C42" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <!-- 尖耳朵 -->
        <polygon points="56,74 48,34 82,58" fill="#FF8C42" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <polygon points="60,68 55,44 74,58" fill="#FFF3D6"/>
        <polygon points="124,74 132,34 98,58" fill="#FF8C42" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <polygon points="120,68 125,44 106,58" fill="#FFF3D6"/>
        <!-- 绿毛衣身体 -->
        <path d="M62 122 L54 168 Q90 176 126 168 L118 122 Z" fill="#6AD19E" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <!-- 脑袋 -->
        <ellipse cx="90" cy="94" rx="42" ry="35" fill="#FF8C42" stroke="${INK}" stroke-width="4"/>
        <path d="M52 100 Q72 94 90 118 Q108 94 128 100 Q120 128 90 128 Q60 128 52 100 Z" fill="#FFF8EB"/>
        ${eyes}
        <ellipse cx="64" cy="105" rx="6" ry="4" fill="#FF7CA8" opacity="0.7"/>
        <ellipse cx="116" cy="105" rx="6" ry="4" fill="#FF7CA8" opacity="0.7"/>
        <circle cx="90" cy="101" r="4" fill="${INK}"/>
        <path d="M85 108 Q90 113 95 108" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
      </svg>`;
  }

  /**
   * 3 个阶段的 2D 绘本风全铺满舞台场景（preserveAspectRatio="xMidYMid slice"）
   */
  function renderScene(stage) {
    if (stage === 'baby') {
      // 温暖婴儿房
      return `
        <svg viewBox="0 0 800 520" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="babyWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FFF4DC"/>
              <stop offset="100%" stop-color="#FFEAD0"/>
            </linearGradient>
            <linearGradient id="babyFloor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#F7D5A8"/>
              <stop offset="100%" stop-color="#EAC08E"/>
            </linearGradient>
          </defs>
          <!-- 暖奶油墙面 -->
          <rect width="800" height="365" fill="url(#babyWall)"/>
          <!-- 墙纸淡星星点点 -->
          <g fill="#FFD59E" opacity="0.65">
            <circle cx="80" cy="70" r="5"/><circle cx="170" cy="130" r="4"/><circle cx="640" cy="80" r="6"/>
            <circle cx="720" cy="160" r="5"/><circle cx="560" cy="145" r="4"/><circle cx="110" cy="210" r="4"/>
          </g>
          <!-- 弧形晴空窗户 -->
          <g transform="translate(260, 48)">
            <rect x="0" y="0" width="280" height="190" rx="28" fill="#B5E5FF" stroke="#FFFFFF" stroke-width="12"/>
            <circle cx="222" cy="52" r="24" fill="#FFE169"/>
            <g fill="#FFFFFF" opacity="0.92">
              <ellipse cx="86" cy="72" rx="34" ry="18"/>
              <ellipse cx="112" cy="64" rx="24" ry="15"/>
              <ellipse cx="190" cy="126" rx="32" ry="14"/>
            </g>
            <line x1="140" y1="0" x2="140" y2="190" stroke="#FFFFFF" stroke-width="8"/>
            <line x1="0" y1="98" x2="280" y2="98" stroke="#FFFFFF" stroke-width="8"/>
          </g>
          <!-- 彩色三角小彩旗 -->
          <path d="M0 32 Q200 76 400 32 Q600 76 800 32" fill="none" stroke="#E0B084" stroke-width="3"/>
          <polygon points="70,45 96,49 81,74" fill="#FF8FA3"/>
          <polygon points="150,55 178,56 164,82" fill="#FFD166"/>
          <polygon points="615,56 643,54 629,82" fill="#70D6B2"/>
          <polygon points="695,48 723,44 711,72" fill="#8CC5FF"/>
          <!-- 木质地板 -->
          <rect y="365" width="800" height="155" fill="url(#babyFloor)"/>
          <line x1="0" y1="365" x2="800" y2="365" stroke="#D9A874" stroke-width="5"/>
          <!-- 柔软圆形粉蓝地毯 -->
          <ellipse cx="400" cy="436" rx="240" ry="52" fill="#FFFDF6" stroke="#FFB8CE" stroke-width="6"/>
          <ellipse cx="400" cy="436" rx="204" ry="38" fill="#FFF4F7"/>
          <!-- 左侧小星星夜灯柜 -->
          <g transform="translate(62, 260)">
            <rect x="0" y="34" width="102" height="84" rx="14" fill="#FFFFFF" stroke="#D9B48B" stroke-width="4"/>
            <rect x="14" y="50" width="74" height="22" rx="6" fill="#FFF3DC"/>
            <rect x="14" y="82" width="74" height="22" rx="6" fill="#FFF3DC"/>
            <circle cx="51" cy="61" r="4" fill="#E6A15C"/><circle cx="51" cy="93" r="4" fill="#E6A15C"/>
            <!-- 星星夜灯 -->
            <polygon points="51,-12 58,4 76,6 62,17 66,34 51,25 36,34 40,17 26,6 44,4" fill="#FFE169" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
          </g>
          <!-- 右侧奶瓶玩具小架 -->
          <g transform="translate(646, 276)">
            <rect x="0" y="18" width="96" height="82" rx="14" fill="#FFE6C7" stroke="#D9A874" stroke-width="4"/>
            <rect x="18" y="-12" width="22" height="30" rx="8" fill="#FFFFFF" stroke="${INK}" stroke-width="3"/>
            <rect x="21" y="-19" width="16" height="9" rx="4" fill="#FF9EBC" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="68" cy="4" r="14" fill="#8CC5FF" stroke="${INK}" stroke-width="3"/>
          </g>
        </svg>
      `;
    }

    if (stage === 'middle') {
      // 阳光幼儿园·中一班
      return `
        <svg viewBox="0 0 800 520" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="midSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#C6ECFF"/>
              <stop offset="100%" stop-color="#EBF8FF"/>
            </linearGradient>
            <linearGradient id="midWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FFFBE8"/>
              <stop offset="100%" stop-color="#FFF2CC"/>
            </linearGradient>
          </defs>
          <!-- 明亮幼儿园教室墙面 -->
          <rect width="800" height="358" fill="url(#midWall)"/>
          <!-- 彩虹墙贴 -->
          <g transform="translate(105, 165)" opacity="0.88">
            <path d="M-70 0 A70 70 0 0 1 70 0" fill="none" stroke="#FF85A1" stroke-width="12"/>
            <path d="M-56 0 A56 56 0 0 1 56 0" fill="none" stroke="#FFD166" stroke-width="12"/>
            <path d="M-42 0 A42 42 0 0 1 42 0" fill="none" stroke="#70D6B2" stroke-width="12"/>
            <path d="M-28 0 A28 28 0 0 1 28 0" fill="none" stroke="#7DC4FF" stroke-width="12"/>
          </g>
          <!-- 落地大窗（看到外面的蓝天草地和彩虹滑梯） -->
          <g transform="translate(230, 86)">
            <rect width="340" height="196" rx="22" fill="url(#midSky)" stroke="#FFFFFF" stroke-width="12"/>
            <circle cx="290" cy="44" r="22" fill="#FFD94A"/>
            <path d="M0 154 Q95 132 180 152 Q265 170 340 144 L340 196 L0 196 Z" fill="#8EE08A"/>
            <!-- 窗外小滑梯 -->
            <path d="M72 166 L72 114 L106 114 L148 166" fill="none" stroke="#FF7B54" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
            <line x1="170" y1="0" x2="170" y2="196" stroke="#FFFFFF" stroke-width="7"/>
          </g>
          <!-- 居中安全区「中一班」可爱云朵班牌（任意屏宽永不裁切） -->
          <g transform="translate(400, 44)">
            <rect x="-72" y="-26" width="144" height="52" rx="18" fill="#FFE066" stroke="${INK}" stroke-width="4"/>
            <text x="0" y="9" text-anchor="middle" font-size="25" font-weight="900" fill="${INK}">🌈 中一班</text>
          </g>
          <!-- 木地板 + 绿色游戏垫 -->
          <rect y="358" width="800" height="162" fill="#F2CFA0"/>
          <line x1="0" y1="358" x2="800" y2="358" stroke="#D7AA72" stroke-width="5"/>
          <ellipse cx="400" cy="436" rx="290" ry="58" fill="#D5F6E5" stroke="#6CD3A4" stroke-width="6"/>
          <!-- 右侧积木玩具柜 -->
          <g transform="translate(632, 246)">
            <rect width="124" height="114" rx="14" fill="#FFFFFF" stroke="#D9A874" stroke-width="4"/>
            <rect x="14" y="18" width="42" height="34" rx="8" fill="#FF92B4"/>
            <rect x="66" y="18" width="42" height="34" rx="8" fill="#7DC4FF"/>
            <rect x="14" y="64" width="42" height="34" rx="8" fill="#FFD166"/>
            <rect x="66" y="64" width="42" height="34" rx="8" fill="#70D6B2"/>
          </g>
        </svg>
      `;
    }

    // 🎓 大一班教室
    return `
      <svg viewBox="0 0 800 520" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="senWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#F1F9FF"/>
            <stop offset="100%" stop-color="#E2F2FF"/>
          </linearGradient>
        </defs>
        <!-- 清新教室墙面 -->
        <rect width="800" height="358" fill="url(#senWall)"/>
        <!-- 中央大黑板 -->
        <g transform="translate(182, 46)">
          <rect width="436" height="202" rx="18" fill="#2F6153" stroke="#C98F50" stroke-width="12"/>
          <text x="218" y="62" text-anchor="middle" font-size="28" font-weight="900" fill="#FFF8CF">大 一 班 课 堂</text>
          <text x="112" y="120" text-anchor="middle" font-size="22" font-weight="800" fill="#BEEFD9">1 + 2 = 3</text>
          <text x="322" y="120" text-anchor="middle" font-size="22" font-weight="800" fill="#FFE08A">日 月 山 水</text>
          <text x="218" y="168" text-anchor="middle" font-size="18" font-weight="700" fill="#DDF7EB">★ 爱学习 · 爱交友 · 天天向上 ★</text>
          <!-- 粉笔槽 -->
          <rect x="140" y="196" width="156" height="10" rx="5" fill="#E3B375"/>
        </g>
        <!-- 左侧小红花光荣榜 -->
        <g transform="translate(34, 72)">
          <rect width="112" height="150" rx="14" fill="#FFFDF6" stroke="#FF92B4" stroke-width="4"/>
          <text x="56" y="30" text-anchor="middle" font-size="15" font-weight="900" fill="#D94173">小红花榜</text>
          <text x="56" y="72" text-anchor="middle" font-size="24">🌺🌺🌺</text>
          <text x="56" y="108" text-anchor="middle" font-size="24">⭐⭐⭐</text>
        </g>
        <!-- 右侧晴空小窗 -->
        <g transform="translate(652, 72)">
          <rect width="112" height="150" rx="14" fill="#BCE8FF" stroke="#FFFFFF" stroke-width="8"/>
          <circle cx="80" cy="40" r="16" fill="#FFD94A"/>
          <ellipse cx="42" cy="76" rx="22" ry="12" fill="#FFFFFF"/>
          <rect x="0" y="114" width="112" height="36" fill="#89DD86"/>
        </g>
        <!-- 教室地板 -->
        <rect y="358" width="800" height="162" fill="#EED2A8"/>
        <line x1="0" y1="358" x2="800" y2="358" stroke="#CFA56E" stroke-width="5"/>
        <ellipse cx="400" cy="440" rx="270" ry="52" fill="#FFF8E6" stroke="#8BC6FF" stroke-width="5"/>
      </svg>
    `;
  }

  /**
   * 可爱奶瓶 SVG（带实时奶量百分比）
   */
  function renderMilkBottle(percent = 100) {
    const p = Math.max(0, Math.min(100, percent));
    const milkH = Math.round((p / 100) * 54);
    const milkY = 92 - milkH;
    return `
      <svg viewBox="0 0 80 112" width="66" height="88" xmlns="http://www.w3.org/2000/svg">
        <!-- 奶嘴 -->
        <path d="M32 22 C32 8 48 8 48 22 Z" fill="#FFD166" stroke="${INK}" stroke-width="3.2"/>
        <!-- 瓶盖环 -->
        <rect x="22" y="21" width="36" height="12" rx="6" fill="#FF8AB4" stroke="${INK}" stroke-width="3.2"/>
        <!-- 瓶身 -->
        <rect x="18" y="33" width="44" height="68" rx="14" fill="#F2F9FF" stroke="${INK}" stroke-width="3.4"/>
        <!-- 温热牛奶 -->
        <clipPath id="bottleClip">
          <rect x="21" y="36" width="38" height="62" rx="11"/>
        </clipPath>
        <g opacity="${p ? 1 : 0}" clip-path="url(#bottleClip)">
          <rect x="20" y="${milkY}" width="40" height="${milkH + 10}" fill="#FFF9E0"/>
          <ellipse cx="40" cy="${milkY}" rx="20" ry="4" fill="#FFFFFF"/>
        </g>
        <!-- 刻度线 -->
        <line x1="25" y1="52" x2="34" y2="52" stroke="#9CB5CC" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="25" y1="66" x2="38" y2="66" stroke="#9CB5CC" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="25" y1="80" x2="34" y2="80" stroke="#9CB5CC" stroke-width="2.5" stroke-linecap="round"/>
      </svg>
    `;
  }

  /**
   * 30 个学前常用汉字的可爱 2D 矢量插画图标（用于语文课看图识字/看字找图）
   */
  function renderHanziIcon(key) {
    const icons = {
      sun: `<circle cx="50" cy="50" r="22" fill="#FFD447" stroke="${INK}" stroke-width="4"/><g stroke="#FF9B42" stroke-width="4.5" stroke-linecap="round"><line x1="50" y1="12" x2="50" y2="21"/><line x1="50" y1="79" x2="50" y2="88"/><line x1="12" y1="50" x2="21" y2="50"/><line x1="79" y1="50" x2="88" y2="50"/><line x1="23" y1="23" x2="30" y2="30"/><line x1="70" y1="70" x2="77" y2="77"/><line x1="77" y1="23" x2="70" y2="30"/><line x1="30" y1="70" x2="23" y2="77"/></g>`,
      moon: `<path d="M62 20 A30 30 0 1 0 78 68 A23 23 0 1 1 62 20 Z" fill="#FFE066" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="72" cy="30" r="4" fill="#FF9EB5"/>`,
      water: `<path d="M50 16 C32 42 22 56 22 66 A28 28 0 0 0 78 66 C78 56 68 42 50 16 Z" fill="#6EC6FF" stroke="${INK}" stroke-width="4"/><path d="M36 66 Q40 76 50 76" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>`,
      fire: `<path d="M50 14 C72 34 78 52 74 68 C70 80 61 86 50 86 C36 86 24 76 26 60 C27 48 34 40 36 32 C42 40 46 30 50 14 Z" fill="#FF6B4A" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M50 44 C60 54 60 72 50 76 C40 72 40 56 50 44 Z" fill="#FFD94A"/>`,
      mountain: `<polygon points="10,82 40,26 70,82" fill="#6CC98B" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><polygon points="44,82 68,38 92,82" fill="#4DB374" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><polygon points="32,42 40,26 48,42 44,45 40,41 36,45" fill="#FFFFFF"/>`,
      tree: `<rect x="43" y="56" width="14" height="30" rx="4" fill="#B57B4C" stroke="${INK}" stroke-width="4"/><circle cx="50" cy="40" r="24" fill="#68CC82" stroke="${INK}" stroke-width="4"/><circle cx="34" cy="48" r="14" fill="#68CC82" stroke="${INK}" stroke-width="3.5"/><circle cx="66" cy="48" r="14" fill="#68CC82" stroke="${INK}" stroke-width="3.5"/>`,
      flower: `<line x1="50" y1="54" x2="50" y2="88" stroke="#53B872" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="28" r="13" fill="#FF7CA8" stroke="${INK}" stroke-width="3.5"/><circle cx="67" cy="40" r="13" fill="#FF7CA8" stroke="${INK}" stroke-width="3.5"/><circle cx="60" cy="58" r="13" fill="#FF7CA8" stroke="${INK}" stroke-width="3.5"/><circle cx="40" cy="58" r="13" fill="#FF7CA8" stroke="${INK}" stroke-width="3.5"/><circle cx="33" cy="40" r="13" fill="#FF7CA8" stroke="${INK}" stroke-width="3.5"/><circle cx="50" cy="44" r="10" fill="#FFE066" stroke="${INK}" stroke-width="3.5"/>`,
      grass: `<path d="M26 84 Q24 44 16 32 Q36 46 38 84 Z" fill="#6BD184" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M44 84 Q50 36 50 20 Q58 42 58 84 Z" fill="#52BD6D" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M62 84 Q68 46 84 34 Q78 58 74 84 Z" fill="#6BD184" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`,
      bird: `<ellipse cx="48" cy="56" rx="24" ry="18" fill="#7AC8FF" stroke="${INK}" stroke-width="4"/><circle cx="64" cy="42" r="14" fill="#7AC8FF" stroke="${INK}" stroke-width="4"/><polygon points="77,40 90,45 77,50" fill="#FFB347" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="67" cy="39" r="3" fill="${INK}"/><path d="M38 56 Q48 44 58 58" fill="#B5E3FF" stroke="${INK}" stroke-width="3"/>`,
      fish: `<polygon points="24,52 10,34 10,70" fill="#FF926B" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="54" cy="52" rx="30" ry="20" fill="#FF926B" stroke="${INK}" stroke-width="4"/><circle cx="68" cy="48" r="3.5" fill="${INK}"/><path d="M48 40 Q56 52 48 64" fill="none" stroke="#FFE066" stroke-width="4" stroke-linecap="round"/>`,
      elephant: `<circle cx="24" cy="48" r="15" fill="${ELE_MAIN}" stroke="${INK}" stroke-width="3.5"/><circle cx="76" cy="48" r="15" fill="${ELE_MAIN}" stroke="${INK}" stroke-width="3.5"/><circle cx="50" cy="50" r="24" fill="${ELE_MAIN}" stroke="${INK}" stroke-width="4"/><circle cx="42" cy="48" r="3.2" fill="${INK}"/><circle cx="58" cy="48" r="3.2" fill="${INK}"/><circle cx="35" cy="56" r="4" fill="${CHEEK}"/><circle cx="65" cy="56" r="4" fill="${CHEEK}"/><path d="M48 56 C48 70 42 78 36 74" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
      rabbit: `<ellipse cx="40" cy="28" rx="8" ry="20" fill="#FFFDF9" stroke="${INK}" stroke-width="3.5"/><ellipse cx="60" cy="28" rx="8" ry="20" fill="#FFFDF9" stroke="${INK}" stroke-width="3.5"/><circle cx="50" cy="58" r="24" fill="#FFFDF9" stroke="${INK}" stroke-width="4"/><circle cx="42" cy="56" r="3.2" fill="${INK}"/><circle cx="58" cy="56" r="3.2" fill="${INK}"/><circle cx="50" cy="63" r="3" fill="#FF7CA8"/>`,
      cat: `<polygon points="28,44 26,18 46,32" fill="#FFD180" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/><polygon points="72,44 74,18 54,32" fill="#FFD180" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/><circle cx="50" cy="56" r="25" fill="#FFD180" stroke="${INK}" stroke-width="4"/><circle cx="41" cy="54" r="3.2" fill="${INK}"/><circle cx="59" cy="54" r="3.2" fill="${INK}"/><path d="M44 63 Q50 68 56 63" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
      dog: `<ellipse cx="26" cy="52" rx="10" ry="20" fill="#C98A55" stroke="${INK}" stroke-width="3.8"/><ellipse cx="74" cy="52" rx="10" ry="20" fill="#C98A55" stroke="${INK}" stroke-width="3.8"/><circle cx="50" cy="54" r="24" fill="#E8B986" stroke="${INK}" stroke-width="4"/><circle cx="42" cy="50" r="3.2" fill="${INK}"/><circle cx="58" cy="50" r="3.2" fill="${INK}"/><ellipse cx="50" cy="58" rx="5" ry="3.5" fill="${INK}"/>`,
      person: `<circle cx="50" cy="26" r="14" fill="#FFE0C2" stroke="${INK}" stroke-width="4"/><path d="M28 84 Q34 50 50 50 Q66 50 72 84" fill="#7AC8FF" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="45" cy="25" r="2.5" fill="${INK}"/><circle cx="55" cy="25" r="2.5" fill="${INK}"/>`,
      big: `<circle cx="42" cy="52" r="28" fill="#FF92B4" stroke="${INK}" stroke-width="4"/><circle cx="78" cy="68" r="11" fill="#D8D4CC" stroke="${INK}" stroke-width="3"/><text x="42" y="60" text-anchor="middle" font-size="22" font-weight="900" fill="#fff">大</text>`,
      small: `<circle cx="34" cy="52" r="24" fill="#D8D4CC" stroke="${INK}" stroke-width="3.5"/><circle cx="72" cy="64" r="14" fill="#6AD19E" stroke="${INK}" stroke-width="4"/><text x="72" y="69" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">小</text>`,
      hand: `<path d="M34 54 L34 24 A5 5 0 0 1 44 24 L44 46 L44 18 A5 5 0 0 1 54 18 L54 46 L54 22 A5 5 0 0 1 64 22 L64 48 L64 32 A5 5 0 0 1 74 32 L74 62 C74 78 62 86 48 86 C34 86 24 74 24 58 L24 44 A5 5 0 0 1 34 44 Z" fill="#FFE0C2" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>`,
      mouth: `<path d="M22 46 Q50 38 78 46 Q74 78 50 78 Q26 78 22 46 Z" fill="#FF7CA8" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M36 68 Q50 60 64 68" fill="#FF4D79"/>`,
      eye: `<path d="M14 50 Q50 20 86 50 Q50 80 14 50 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="50" r="14" fill="#5D8BF4" stroke="${INK}" stroke-width="3.5"/><circle cx="50" cy="50" r="7" fill="${INK}"/><circle cx="46" cy="46" r="3" fill="#FFFFFF"/>`,
      ear: `<path d="M58 20 C34 20 26 42 32 62 C36 74 44 84 56 82 C66 80 68 68 62 60 C56 54 68 48 70 36 C72 26 66 20 58 20 Z" fill="#FFE0C2" stroke="${INK}" stroke-width="4"/><path d="M54 34 C44 36 42 50 48 60" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`,
      sky: `<rect x="12" y="16" width="76" height="68" rx="16" fill="#8CD4FF" stroke="${INK}" stroke-width="4"/><circle cx="68" cy="34" r="10" fill="#FFE066"/><ellipse cx="40" cy="56" rx="18" ry="11" fill="#FFFFFF"/><ellipse cx="54" cy="52" rx="12" ry="9" fill="#FFFFFF"/>`,
      cloud: `<path d="M28 70 H72 A16 16 0 0 0 74 38 A22 22 0 0 0 32 34 A18 18 0 0 0 28 70 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
      rain: `<path d="M26 48 H74 A13 13 0 0 0 75 24 A18 18 0 0 0 34 22 A14 14 0 0 0 26 48 Z" fill="#B5DCFF" stroke="${INK}" stroke-width="3.8"/><line x1="34" y1="60" x2="30" y2="76" stroke="#4DA6FF" stroke-width="4.5" stroke-linecap="round"/><line x1="52" y1="60" x2="48" y2="78" stroke="#4DA6FF" stroke-width="4.5" stroke-linecap="round"/><line x1="70" y1="60" x2="66" y2="76" stroke="#4DA6FF" stroke-width="4.5" stroke-linecap="round"/>`,
      star: `<polygon points="50,12 61,36 88,39 68,57 73,84 50,71 27,84 32,57 12,39 39,36" fill="#FFD645" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
      fruit: `<path d="M50 28 Q56 14 68 18" fill="none" stroke="#53B872" stroke-width="4.5" stroke-linecap="round"/><circle cx="50" cy="58" r="26" fill="#FF5D6C" stroke="${INK}" stroke-width="4"/><ellipse cx="40" cy="48" rx="6" ry="10" transform="rotate(-20 40 48)" fill="#FFFFFF" opacity="0.5"/>`,
      book: `<path d="M16 26 Q34 20 50 30 Q66 20 84 26 V76 Q66 70 50 80 Q34 70 16 76 Z" fill="#FFFDF6" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><line x1="50" y1="30" x2="50" y2="80" stroke="${INK}" stroke-width="3.5"/><line x1="24" y1="42" x2="42" y2="42" stroke="#7DC4FF" stroke-width="3.5" stroke-linecap="round"/><line x1="58" y1="42" x2="76" y2="42" stroke="#FF92B4" stroke-width="3.5" stroke-linecap="round"/>`,
      paint: `<rect x="18" y="20" width="64" height="58" rx="10" fill="#FFF8E6" stroke="${INK}" stroke-width="4"/><circle cx="38" cy="40" r="7" fill="#FF6B93"/><circle cx="62" cy="40" r="7" fill="#FFD166"/><circle cx="38" cy="60" r="7" fill="#6AD19E"/><circle cx="62" cy="60" r="7" fill="#7DC4FF"/>`,
      love: `<path d="M50 82 C24 64 16 48 18 34 C20 22 32 18 42 24 C46 26 48 30 50 33 C52 30 54 26 58 24 C68 18 80 22 82 34 C84 48 76 64 50 82 Z" fill="#FF6692" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
      home: `<polygon points="14,50 50,18 86,50" fill="#FF8C5A" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><rect x="24" y="48" width="52" height="36" rx="4" fill="#FFF4D6" stroke="${INK}" stroke-width="4"/><rect x="42" y="60" width="16" height="24" rx="4" fill="#8CC5FF" stroke="${INK}" stroke-width="3.5"/>`
    };
    const body = icons[key] || icons.star;
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  }

  global.ElephantArt = {
    renderElephant,
    renderFriend,
    renderScene,
    renderMilkBottle,
    renderHanziIcon
  };
})(window);
