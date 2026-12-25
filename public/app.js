/**
 * VASENTRA — CORE INTERACTIVE JAVASCRIPT ENGINE & STUDY LAB
 * Features:
 * - Interactive Study Lab: Level-Wise Vocabulary Vault with Native Audio
 * - Sentence Formation Studio: Word Block Assembly with Instant Verification & Grammar Insights
 * - Speech Synthesis Lab (Web Speech API + Web Audio Fallback)
 * - Five Words of the Day (new set daily at 11:59 PM) & Audio
 * - Multilingual Switcher (EN, ZH)
 * - FAQ Accordion
 * - Direct WhatsApp Lead Routing (+91 96199 99497)
 */

// ==========================================================================
// 1. VOCABULARY VAULT DATABASE (Level-Wise Words with Audio & Examples)
// ==========================================================================
const VAULT_DATABASE = [
  // HSK 1
  {
    hanzi: "你好",
    pinyin: "nǐ hǎo",
    meaning: "Hello / Hi",
    level: "HSK 1",
    example: "你好！很高兴认识你。(Nǐ hǎo! Hěn gāoxìng rènshí nǐ.) — Hello! Nice to meet you."
  },
  {
    hanzi: "谢谢",
    pinyin: "xièxie",
    meaning: "Thank you / Thanks",
    level: "HSK 1",
    example: "太谢谢你的帮助了。(Tài xièxie nǐ de bāngzhù le.) — Thank you so much for your help."
  },
  {
    hanzi: "老师",
    pinyin: "lǎoshī",
    meaning: "Teacher",
    level: "HSK 1",
    example: "王老师是中国人。(Wáng lǎoshī shì Zhōngguórén.) — Teacher Wang is Chinese."
  },
  {
    hanzi: "朋友",
    pinyin: "péngyou",
    meaning: "Friend",
    level: "HSK 1",
    example: "我们是好朋友。(Wǒmen shì hǎo péngyou.) — We are good friends."
  },
  {
    hanzi: "学习",
    pinyin: "xuéxí",
    meaning: "To study / To learn",
    level: "HSK 1",
    example: "我每天学习中文。(Wǒ měitiān xuéxí Zhōngwén.) — I study Chinese every day."
  },
  {
    hanzi: "中国",
    pinyin: "Zhōngguó",
    meaning: "China",
    level: "HSK 1",
    example: "我想去中国留学。(Wǒ xiǎng qù Zhōngguó liúxué.) — I want to study in China."
  },

  // HSK 2
  {
    hanzi: "准备",
    pinyin: "zhǔnbèi",
    meaning: "To prepare / Ready",
    level: "HSK 2",
    example: "你准备好去机场了吗？(Nǐ zhǔnbèi hǎo qù jīchǎng le ma?) — Are you ready to go to the airport?"
  },
  {
    hanzi: "机场",
    pinyin: "jīchǎng",
    meaning: "Airport",
    level: "HSK 2",
    example: "飞机两点到机场。(Fēijī liǎng diǎn dào jīchǎng.) — The flight arrives at the airport at 2:00."
  },
  {
    hanzi: "便宜",
    pinyin: "piányi",
    meaning: "Cheap / Inexpensive",
    level: "HSK 2",
    example: "这件衣服很漂亮，也很便宜。(Zhè jiàn yīfu hěn piàoliang, yě hěn piányi.) — This clothing is pretty and cheap."
  },
  {
    hanzi: "帮助",
    pinyin: "bāngzhù",
    meaning: "To help / Assistance",
    level: "HSK 2",
    example: "谢谢你的帮助。(Xièxie nǐ de bāngzhù.) — Thank you for your assistance."
  },
  {
    hanzi: "时间",
    pinyin: "shíjiān",
    meaning: "Time",
    level: "HSK 2",
    example: "你明天有时间吗？(Nǐ míngtiān yǒu shíjiān ma?) — Do you have time tomorrow?"
  },
  {
    hanzi: "开始",
    pinyin: "kāishǐ",
    meaning: "To start / To begin",
    level: "HSK 2",
    example: "会议马上开始。(Huìyì mǎshàng kāishǐ.) — The meeting is starting right now."
  },

  // HSK 3
  {
    hanzi: "虽然...但是...",
    pinyin: "suīrán... dànshì...",
    meaning: "Although... but...",
    level: "HSK 3",
    example: "虽然汉语很难，但是很有趣。(Suīrán Hànyǔ hěn nán, dànshì hěn yǒuqù.) — Although Chinese is hard, it is interesting."
  },
  {
    hanzi: "解决",
    pinyin: "jiějué",
    meaning: "To solve / Settle",
    level: "HSK 3",
    example: "我们需要解决这个问题。(Wǒmen xūyào jiějué zhège wèntí.) — We need to resolve this problem."
  },
  {
    hanzi: "提高",
    pinyin: "tígāo",
    meaning: "To improve / Enhance",
    level: "HSK 3",
    example: "学习可以提高口语水平。(Xuéxí kěyǐ tígāo kǒuyǔ shuǐpíng.) — Studying can improve spoken fluency."
  },
  {
    hanzi: "参加",
    pinyin: "cānjiā",
    meaning: "To participate / Join",
    level: "HSK 3",
    example: "我要参加下个月的HSK考试。(Wǒ yào cānjiā xià gè yuè de HSK kǎoshì.) — I will take next month's HSK exam."
  },
  {
    hanzi: "机会",
    pinyin: "jīhuì",
    meaning: "Opportunity / Chance",
    level: "HSK 3",
    example: "这是一个难得的机会。(Zhè shì yí gè nándé de jīhuì.) — This is a rare opportunity."
  },
  {
    hanzi: "影响",
    pinyin: "yǐngxiǎng",
    meaning: "Influence / Impact",
    level: "HSK 3",
    example: "环境对人有很大影响。(Huánjìng duì rén yǒu hěn dà yǐngxiǎng.) — Environment has a huge impact on people."
  },

  // Business & Trade
  {
    hanzi: "合作",
    pinyin: "hézuò",
    meaning: "Cooperation / Partnership",
    level: "Business",
    example: "期待我们长期的友好合作。(Qīdài wǒmen chángqī de yǒuhǎo hézuò.) — Looking forward to our long-term partnership."
  },
  {
    hanzi: "价格",
    pinyin: "jiàgé",
    meaning: "Price / Quotation",
    level: "Business",
    example: "这个价格可以再便宜一点吗？(Zhège jiàgé kěyǐ zài piányi yìdiǎn ma?) — Can this price be a bit lower?"
  },
  {
    hanzi: "工厂",
    pinyin: "gōngchǎng",
    meaning: "Factory / Plant",
    level: "Business",
    example: "我们明天去义乌看工厂。(Wǒmen míngtiān qù Yìwū kàn gōngchǎng.) — Tomorrow we visit the factory in Yiwu."
  },
  {
    hanzi: "样品",
    pinyin: "yàngpǐn",
    meaning: "Sample",
    level: "Business",
    example: "请尽快给我们寄样品。(Qǐng jǐnkuài gěi wǒmen jì yàngpǐn.) — Please send us the sample as soon as possible."
  },
  {
    hanzi: "起订量",
    pinyin: "qǐdìngliàng",
    meaning: "Minimum Order Quantity (MOQ)",
    level: "Business",
    example: "这款产品的起订量是多少？(Zhè kuǎn chǎnpǐn de qǐdìngliàng shì duōshao?) — What is the MOQ for this product?"
  },
  {
    hanzi: "合同",
    pinyin: "hétong",
    meaning: "Contract / Agreement",
    level: "Business",
    example: "双方已经签署了采购合同。(Shuāngfāng yǐjīng qiānshǔ le cǎigòu hétong.) — Both parties signed the purchase contract."
  }
];

let activeVaultLevel = "HSK 1";
let vaultSearchQuery = "";
let vaultCumulative = true;   // HSK 2 / HSK 3 include the words of earlier levels
let vaultDeck = [];
let vaultIndex = 0;
let vaultFlipped = false;
let vaultDailyWord = "";      // hanzi of today's "word of the day" in the current deck
const VAULT_ORDER = ["HSK 1", "HSK 2", "HSK 3"];

// Curated example sentences, matched to deck words by hanzi
const VAULT_EXAMPLES = {};
VAULT_DATABASE.forEach(w => { VAULT_EXAMPLES[w.hanzi] = w.example; });

function vaultSourceWords(level) {
  const decks = window.VOCAB_DECKS || {};
  if (!decks[level]) {
    return VAULT_DATABASE.filter(w => w.level === level)
      .map(w => ({ h: w.hanzi, p: w.pinyin, m: w.meaning, x: w.example, lv: level }));
  }
  let levels = [level];
  if (vaultCumulative && VAULT_ORDER.includes(level)) {
    levels = VAULT_ORDER.slice(0, VAULT_ORDER.indexOf(level) + 1);
  }
  return levels.flatMap(lv => decks[lv].map(w => ({ ...w, lv, x: w.x || VAULT_EXAMPLES[w.h] })));
}

function buildVaultDeck() {
  const q = vaultSearchQuery.toLowerCase();
  vaultDeck = vaultSourceWords(activeVaultLevel).filter(w => !q ||
    w.h.includes(vaultSearchQuery) ||
    w.p.toLowerCase().includes(q) ||
    w.p.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().includes(q) ||
    w.m.toLowerCase().includes(q));
  vaultIndex = 0;
  vaultDailyWord = "";
  if (!q && vaultDeck.length) {
    // Word of the day: same card for everyone on a given (local) date, moves on at midnight.
    // In "all words up to this level" decks, pick from this level's own new words.
    let pool = vaultDeck.map((w, i) => (w.lv === activeVaultLevel ? i : -1)).filter(i => i >= 0);
    if (!pool.length) pool = vaultDeck.map((_, i) => i);
    vaultIndex = pool[vaultDayNumber() % pool.length];
    vaultDailyWord = vaultDeck[vaultIndex].h;
  }
  vaultFlipped = false;
}

function vaultDayNumber() {
  const d = new Date();
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function renderVaultCards() {
  const stage = document.getElementById("vaultStage");
  if (!stage) return;
  const scope = document.getElementById("vaultScope");
  if (scope) scope.hidden = !VAULT_ORDER.includes(activeVaultLevel) || activeVaultLevel === "HSK 1";

  if (vaultDeck.length === 0) {
    stage.innerHTML = `<div class="flash-empty">No vocabulary words found matching "${escapeHtml(vaultSearchQuery)}".</div>`;
    updateVaultMeta();
    return;
  }
  const w = vaultDeck[vaultIndex];
  const isPhrase = /[a-z?！？。]/i.test(w.h) || w.h.length > 4;
  const tag = w.c ? (currentLang === "zh" ? w.cz : w.c) : w.lv;
  stage.innerHTML = `
    <div class="vcard${vaultFlipped ? " flipped" : ""}" id="vcard" role="button" tabindex="0"
         aria-label="Flashcard: press to turn over" onclick="flipVaultCard()" onkeydown="if(event.key==='Enter'){event.preventDefault();flipVaultCard();}">
      <div class="flash-inner">
        <div class="flash-face flash-front">
          <span class="flash-tag">${escapeHtml(tag)}</span>
          ${vaultDailyWord && w.h === vaultDailyWord ? `<span class="flash-daily">${currentLang === "zh" ? "今日一词" : "Word of the day"}</span>` : ""}
          <span class="flash-hanzi${isPhrase ? " is-phrase" : ""}" translate="no">${escapeHtml(w.h)}</span>
          <span class="flash-hint">Tap the card to see pinyin and meaning</span>
        </div>
        <div class="flash-face flash-back">
          <span class="flash-tag">${escapeHtml(tag)}</span>
          <span class="flash-hanzi-sm" translate="no">${escapeHtml(w.h)}</span>
          <span class="flash-pinyin" translate="no">${escapeHtml(w.p)}</span>
          <span class="flash-meaning" data-no-i18n>${escapeHtml(w.m)}</span>
          ${w.x ? `<p class="flash-example"><strong>Example</strong> ${escapeHtml(w.x)}</p>` : ""}
        </div>
      </div>
    </div>`;
  updateVaultMeta();
}

function updateVaultMeta() {
  const total = vaultDeck.length;
  const counter = document.getElementById("vaultCounter");
  const bar = document.getElementById("vaultProgress");
  const count = document.getElementById("vaultDeckCount");
  if (counter) counter.textContent = total ? `${vaultIndex + 1} / ${total}` : "0 / 0";
  if (bar) bar.style.width = total ? `${((vaultIndex + 1) / total) * 100}%` : "0%";
  if (count) {
    const n = total.toLocaleString();
    count.textContent = vaultSearchQuery ? `${n} matching words` : `${n} words in this deck`;
  }
  document.querySelectorAll(".flash-nav").forEach(b => { b.disabled = total < 2; });
}

function flipVaultCard() {
  vaultFlipped = !vaultFlipped;
  const card = document.getElementById("vcard");
  if (card) card.classList.toggle("flipped", vaultFlipped);
}

function moveVaultCard(step) {
  if (!vaultDeck.length) return;
  vaultIndex = (vaultIndex + step + vaultDeck.length) % vaultDeck.length;
  vaultFlipped = false;
  renderVaultCards();
}

function shuffleVaultDeck() {
  for (let i = vaultDeck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [vaultDeck[i], vaultDeck[j]] = [vaultDeck[j], vaultDeck[i]];
  }
  vaultIndex = 0;
  vaultFlipped = false;
  renderVaultCards();
}

function speakVaultCard() {
  const w = vaultDeck[vaultIndex];
  if (w) speakMandarin(w.h, w.p);
}

function filterVaultLevel(level) {
  activeVaultLevel = level;
  document.querySelectorAll(".vault-btn").forEach(btn => {
    btn.classList.toggle("active", btn.getAttribute("data-vlevel") === level);
  });
  buildVaultDeck();
  renderVaultCards();
}

function setVaultScope(cumulative) {
  vaultCumulative = cumulative;
  document.querySelectorAll(".scope-btn").forEach(b => b.classList.toggle("active", (b.dataset.scope === "all") === cumulative));
  buildVaultDeck();
  renderVaultCards();
}

function handleVaultSearch(e) {
  vaultSearchQuery = e.target.value.trim();
  buildVaultDeck();
  renderVaultCards();
}

function initVaultKeys() {
  document.addEventListener("keydown", e => {
    const panel = document.getElementById("labWordsPanel");
    if (!panel || !panel.classList.contains("active")) return;
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")) return;
    const r = panel.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    if (e.key === "ArrowRight") { moveVaultCard(1); e.preventDefault(); }
    else if (e.key === "ArrowLeft") { moveVaultCard(-1); e.preventDefault(); }
    else if (e.key === " " && document.activeElement?.id !== "vcard" && document.activeElement?.tagName !== "BUTTON") { flipVaultCard(); e.preventDefault(); }
  });
}

// ==========================================================================
// 2. SENTENCE FORMATION PRACTICE STUDIO
// ==========================================================================
const SENTENCE_CHALLENGES = [
  {
    level: "HSK 1",
    english: "I am Indian.",
    targetSentence: "我是印度人。",
    targetPinyin: "Wǒ shì Yìndùrén.",
    chips: ["我是", "印度人", "中国", "喜欢"],
    solutionOrder: ["我是", "印度人"],
    explanation: "Grammar Rule: Subject (我 - I) + Verb (是 - to be) + Nationality (印度人 - Indian). In Chinese, no articles ('a'/'an') are needed."
  },
  {
    level: "HSK 1",
    english: "I like learning Chinese.",
    targetSentence: "我喜欢学中文。",
    targetPinyin: "Wǒ xǐhuān xué Zhōngwén.",
    chips: ["我", "喜欢", "学", "中文", "老师", "不去"],
    solutionOrder: ["我", "喜欢", "学", "中文"],
    explanation: "Grammar Rule: Subject (我) + Modal Verb (喜欢 - like) + Action Verb (学 - study) + Object (中文 - Chinese)."
  },
  {
    level: "HSK 2",
    english: "I want to travel to China.",
    targetSentence: "我想去中国旅游。",
    targetPinyin: "Wǒ xiǎng qù Zhōngguó lǚyóu.",
    chips: ["我想", "去", "中国", "旅游", "昨天", "买东西"],
    solutionOrder: ["我想", "去", "中国", "旅游"],
    explanation: "Grammar Rule: Subject (我) + Desire (想 - want to) + Motion Verb (去 - go) + Place (中国) + Purpose Action (旅游 - travel)."
  },
  {
    level: "HSK 2",
    english: "Excuse me, where is the airport?",
    targetSentence: "请问机场在哪里？",
    targetPinyin: "Qǐngwèn jīchǎng zài nǎlǐ?",
    chips: ["请问", "机场", "在", "哪里？", "很远", "几点"],
    solutionOrder: ["请问", "机场", "在", "哪里？"],
    explanation: "Grammar Rule: Politeness (请问 - Excuse me) + Topic (机场 - airport) + Preposition/Verb (在 - located at) + Question Word (哪里 - where)."
  },
  {
    level: "HSK 3",
    english: "Although Chinese is hard, it is very useful.",
    targetSentence: "虽然汉语很难，但是很有用。",
    targetPinyin: "Suīrán Hànyǔ hěn nán, dànshì hěn yǒuyòng.",
    chips: ["虽然", "汉语很难，", "但是", "很有用。", "所以", "不难"],
    solutionOrder: ["虽然", "汉语很难，", "但是", "很有用。"],
    explanation: "Grammar Rule: Paired Conjunction (虽然...但是... - Although... but...). Notice that unlike English, Chinese requires both words in the pair."
  }
];

let currentSentenceIndex = 0;
let assembledChips = [];
let availableChips = [];
let completedScore = 0;

function loadSentenceChallenge(index) {
  const challenge = SENTENCE_CHALLENGES[index];
  if (!challenge) return;

  document.getElementById("sentenceLevelTag").textContent = `${challenge.level} • Challenge ${index + 1} of ${SENTENCE_CHALLENGES.length}`;
  document.getElementById("targetSentenceEn").textContent = `"${challenge.english}"`;
  document.getElementById("studioScore").textContent = `Score: ${completedScore} / ${SENTENCE_CHALLENGES.length}`;

  // Reset chips state
  assembledChips = [];
  // Shuffle chips for fairness
  availableChips = [...challenge.chips].sort(() => 0.5 - Math.random());

  renderAssembledChips();
  renderSourceChips();

  // Reset feedback & buttons
  const feedbackBox = document.getElementById("sentenceFeedbackBox");
  if (feedbackBox) {
    feedbackBox.style.display = "none";
    feedbackBox.className = "sentence-feedback-box";
  }
  document.getElementById("btnNextSentence").style.display = "none";
  document.getElementById("btnCheckSentence").style.display = "inline-flex";
}

function renderAssembledChips() {
  const container = document.getElementById("assembledChipsContainer");
  const placeholder = document.getElementById("zonePlaceholder");
  if (!container || !placeholder) return;

  if (assembledChips.length === 0) {
    placeholder.style.display = "block";
    container.innerHTML = "";
  } else {
    placeholder.style.display = "none";
    container.innerHTML = assembledChips.map((chip, idx) => `
      <div class="assembled-chip" onclick="removeAssembledChip(${idx})">
        <span>${chip}</span>
        <span class="chip-remove-x">✕</span>
      </div>
    `).join("");
  }
}

function renderSourceChips() {
  const container = document.getElementById("sourceChipsContainer");
  if (!container) return;

  container.innerHTML = availableChips.map((chip, idx) => {
    const isUsed = assembledChips.includes(chip);
    return `
      <button class="word-chip ${isUsed ? 'used' : ''}" onclick="addChipToSentence('${chip}')" ${isUsed ? 'disabled' : ''}>
        ${chip}
      </button>
    `;
  }).join("");
}

function addChipToSentence(chip) {
  assembledChips.push(chip);
  renderAssembledChips();
  renderSourceChips();
}

function removeAssembledChip(index) {
  assembledChips.splice(index, 1);
  renderAssembledChips();
  renderSourceChips();
}

function resetCurrentSentence() {
  assembledChips = [];
  renderAssembledChips();
  renderSourceChips();
  const feedbackBox = document.getElementById("sentenceFeedbackBox");
  if (feedbackBox) {
    feedbackBox.style.display = "none";
  }
}

function checkSentenceSolution() {
  const challenge = SENTENCE_CHALLENGES[currentSentenceIndex];
  const feedbackBox = document.getElementById("sentenceFeedbackBox");
  if (!feedbackBox) return;

  const isMatch = assembledChips.length === challenge.solutionOrder.length &&
    assembledChips.every((val, index) => val === challenge.solutionOrder[index]);

  feedbackBox.style.display = "block";

  if (isMatch) {
    feedbackBox.className = "sentence-feedback-box correct";
    feedbackBox.innerHTML = `
      <strong>🎉 Perfect! 太棒了！</strong><br>
      <span>${challenge.targetSentence} (${challenge.targetPinyin})</span><br>
      <span style="font-size:12px; margin-top:4px; display:block;">${challenge.explanation}</span>
    `;
    speakMandarin(challenge.targetSentence, challenge.targetPinyin);
    completedScore++;
    document.getElementById("studioScore").textContent = `Score: ${completedScore} / ${SENTENCE_CHALLENGES.length}`;
    document.getElementById("btnCheckSentence").style.display = "none";
    document.getElementById("btnNextSentence").style.display = "inline-flex";
  } else {
    feedbackBox.className = "sentence-feedback-box incorrect";
    feedbackBox.innerHTML = `
      <strong>Not quite right yet. Keep trying!</strong><br>
      <span>Hint: Check the word order or remove extra blocks. Click any word block in the box to remove it.</span>
    `;
  }
}

function speakCurrentSentence() {
  const challenge = SENTENCE_CHALLENGES[currentSentenceIndex];
  speakMandarin(challenge.targetSentence, challenge.targetPinyin);
}

function nextSentenceChallenge() {
  currentSentenceIndex = (currentSentenceIndex + 1) % SENTENCE_CHALLENGES.length;
  loadSentenceChallenge(currentSentenceIndex);
}

// 3. Tab Switcher for Study Lab (Words vs Sentences vs PDF)
function switchLabTab(tab) {
  document.querySelectorAll(".lab-pill-btn").forEach(btn => btn.classList.remove("active"));
  document.querySelectorAll(".lab-tab-panel").forEach(panel => panel.classList.remove("active"));

  if (tab === 'words') {
    document.getElementById("tabBtnWords").classList.add("active");
    document.getElementById("labWordsPanel").classList.add("active");
    renderVaultCards();
  } else if (tab === 'sentences') {
    document.getElementById("tabBtnSentences").classList.add("active");
    document.getElementById("labSentencesPanel").classList.add("active");
    loadSentenceChallenge(currentSentenceIndex);
  } else if (tab === 'pdf') {
    document.getElementById("tabBtnPdf").classList.add("active");
    document.getElementById("labPdfPanel").classList.add("active");
  }
}

// ==========================================================================
// 4. COURSES: HSK 1 TO HSK 5, BUSINESS CHINESE, CORPORATE CHINESE
// ==========================================================================
const HSK_LEVELS = [
  {
    level: 1,
    name: "HSK 1",
    subtitle: "Beginner",
    summary: "Sound out Mandarin and handle simple everyday exchanges.",
    words: 150,
    hours: 40,
    color: "#C8102E",
    curriculum: [
      "Pinyin, initials, finals, and the four tones",
      "Greetings, names, nationality, and family",
      "Numbers, dates, days, and telling time",
      "Daily routine, food, likes, and dislikes",
      "Directions and location words"
    ],
    sampleSentence: "你好！很高兴认识你。(Nǐ hǎo! Hěn gāoxìng rènshí nǐ.) — Hello! Nice to meet you."
  },
  {
    level: 2,
    name: "HSK 2",
    subtitle: "Elementary",
    summary: "Communicate in simple, routine tasks on familiar topics.",
    words: 300,
    hours: 50,
    color: "#D35400",
    curriculum: [
      "Weather, health, and shopping",
      "Transport, travel, and booking",
      "Hobbies, invitations, and ability",
      "Ongoing and completed actions",
      "Writing short notes of 5 to 6 sentences"
    ],
    sampleSentence: "明天天气怎么样？我想去买东西。(Míngtiān tiānqì zěnme yàng? Wǒ xiǎng qù mǎi dōngxī.) — How is the weather tomorrow? I want to go shopping."
  },
  {
    level: 3,
    name: "HSK 3",
    subtitle: "Pre-Intermediate",
    summary: "Manage most travel, study, and work situations and read short texts.",
    words: 600,
    hours: 60,
    color: "#138A72",
    curriculum: [
      "Describing people, places, and experiences",
      "Past experience and future plans",
      "Travel planning and emergencies",
      "Complements and linking conjunctions",
      "Reading passages of about 300 words"
    ],
    sampleSentence: "虽然汉语很难，但是我非常喜欢学。(Suīrán Hànyǔ hěn nán, dànshì wǒ fēicháng xǐhuān xué.) — Although Chinese is difficult, I really like learning it."
  },
  {
    level: 4,
    name: "HSK 4",
    subtitle: "Intermediate",
    summary: "Discuss a wide range of topics smoothly with native speakers.",
    words: 1200,
    hours: 70,
    color: "#2563EB",
    curriculum: [
      "Careers and workplace communication",
      "Opinions, advice, and complaints",
      "Formal and informal registers",
      "Set expressions (chengyu) introduced",
      "A 3-minute oral presentation"
    ],
    sampleSentence: "关于这个项目，我认为我们需要进一步讨论。(Guānyú zhège xiàngmù, wǒ rènwéi wǒmen xūyào jìnyíbù tǎolùn.) — Regarding this project, I think we need further discussion."
  },
  {
    level: 5,
    name: "HSK 5",
    subtitle: "Pre-Advanced",
    summary: "Read newspapers and books and express ideas in extended speech.",
    words: 2500,
    hours: 80,
    color: "#7C3AED",
    curriculum: [
      "Media and news vocabulary",
      "Debate and persuasive speaking",
      "Reports, summaries, and formal letters",
      "Idioms and literary expressions",
      "Introduction to Chinese literature and film"
    ],
    sampleSentence: "随着全球经济的发展，掌握中文已经成为一项重要的竞争优势。(Suízhe quánqiú jīngjì de fāzhǎn, zhǎngwò Zhōngwén yǐjīng chéngwéi yí xiàng zhòngyào de jìngzhēng yōushì.) — With global economic development, mastering Chinese has become a vital competitive edge."
  },
  {
    level: "商",
    name: "Business & Corporate Chinese",
    subtitle: "For professionals and company teams",
    summary: "Practical Mandarin for work, from first emails and meetings to negotiations and client visits.",
    badges: ["500+ business words", "Online or on-site"],
    color: "#0E5A63",
    cohort: "Myself",
    curriculum: [
      "Workplace vocabulary for trade, sourcing, and logistics",
      "Business emails, WeChat, and formal correspondence",
      "Meetings, presentations, and client communication",
      "Price negotiation, quotations, and orders",
      "Chinese business culture and etiquette"
    ],
    sampleSentence: ""
  }
];

function renderLevel(levelIndex) {
  const data = HSK_LEVELS.find(item => item.level === levelIndex) || HSK_LEVELS[0];
  const container = document.getElementById("levelDisplay");
  if (!container) return;

  const curriculumHtml = data.curriculum
    .map(item => `
      <div class="curriculum-item">
        <span class="check-bullet">✓</span>
        <span>${item}</span>
      </div>
    `)
    .join("");

  container.innerHTML = `
    <div class="level-header-row">
      <div class="level-title-wrap">
        <div class="level-number-badge" style="background: ${data.color}">
          ${data.level}
        </div>
        <div class="level-meta-title">
          <h3>${data.name} &bull; ${data.subtitle}</h3>
          <p>${data.summary}</p>
        </div>
      </div>
      <div class="level-pills-row">
        <span class="level-pill" style="color: ${data.color}">📖 ${data.words.toLocaleString()} words</span>
        <span class="level-pill" style="color: ${data.color}">⏱️ ${data.hours} hrs</span>
      </div>
    </div>

    <div class="level-curriculum-grid">
      ${curriculumHtml}
    </div>

    <div class="level-action-footer">
      <div class="sample-sentence">
        <strong>Example:</strong> ${data.sampleSentence}
      </div>
      <button class="btn-primary-glass" style="display:inline-flex; background:${data.color};" onclick="openDemoModalWithLevel('${data.name}')">
        Enrol in ${data.name}
      </button>
    </div>
  `;
}

// HSK 3.0 (new standard, 2021). Word and character totals are cumulative, as in the official syllabus.
const HSK3_LEVELS = [
  {
    level: 1, name: "HSK 1", subtitle: "Starter", tag: "New 3.0", color: "#C8102E",
    summary: "Build a solid start: pinyin, tones, and 500 everyday words.",
    badges: ["500 words", "300 characters"],
    curriculum: [
      "Pinyin, tones, and basic character writing",
      "Greetings, family, numbers, and time",
      "Simple questions and answers about daily life",
      "Reading short signs, notes, and messages"
    ]
  },
  {
    level: 2, name: "HSK 2", subtitle: "Basic", tag: "New 3.0", color: "#D35400",
    summary: "Handle routine conversations about study, work, and daily needs.",
    badges: ["1,272 words", "600 characters"],
    curriculum: [
      "Shopping, travel, and health",
      "Describing plans, habits, and experiences",
      "Short dialogues and simple paragraphs",
      "Writing short messages and notes"
    ]
  },
  {
    level: 3, name: "HSK 3", subtitle: "Intermediate", tag: "New 3.0", color: "#138A72",
    summary: "Talk about familiar topics in more detail and read longer texts.",
    badges: ["2,245 words", "900 characters"],
    curriculum: [
      "Work, study, and social situations",
      "Giving reasons, opinions, and comparisons",
      "Reading short articles and stories",
      "Writing short passages of about 200 characters"
    ]
  },
  {
    level: 4, name: "HSK 4", subtitle: "Upper-Intermediate", tag: "New 3.0", color: "#2563EB",
    summary: "Communicate with ease on everyday and professional topics.",
    badges: ["3,245 words", "1,200 characters"],
    curriculum: [
      "Workplace and social communication",
      "Discussing news, culture, and society",
      "Longer listening and reading passages",
      "Introduction to translation and formal writing"
    ]
  }
];

let courseVersion = "2.0";

function setCourseVersion(version) {
  courseVersion = version === "3.0" ? "3.0" : "2.0";
  document.querySelectorAll(".hsk-version-btn").forEach(b => {
    const on = b.dataset.version === courseVersion;
    b.classList.toggle("active", on);
    b.setAttribute("aria-pressed", on ? "true" : "false");
  });
  renderCourseCards(true);
}

function renderCourseCards(reveal) {
  const grid = document.getElementById("courseGrid");
  if (!grid) return;
  grid.querySelectorAll(".course-card:not(.benefit-card)").forEach(c => c.remove());
  grid.classList.toggle("is-v3", courseVersion === "3.0");
  const special = HSK_LEVELS.filter(d => d.cohort);
  const list = courseVersion === "3.0" ? [...HSK3_LEVELS, ...special] : HSK_LEVELS;
  const cards = list.map(d => `
    <article class="course-card reveal${reveal ? " in" : ""}${d.cohort ? " course-special" : ""}" style="--c:${d.color}">
      <header class="course-head">
        <span class="course-num">${d.level}</span>
        <div><h3>${d.name}</h3><span>${d.subtitle}</span></div>
        ${d.tag ? `<b class="course-tag">${d.tag}</b>` : ""}
      </header>
      <div class="course-body">
        <p class="course-summary">${d.summary}</p>
        <ul>${d.curriculum.slice(0, 4).map(c => `<li>${c}</li>`).join("")}</ul>
        <div class="course-badges">
          ${(d.badges || [`${d.words.toLocaleString()} words`, `${d.hours} hrs`]).map(b => `<span>${b}</span>`).join("")}
        </div>
        <button class="course-enrol" onclick="${d.cohort ? `openDemoModalForCohort('${d.cohort}')` : `openDemoModalWithLevel('${d.name}')`}">Enrol in ${d.name} →</button>
      </div>
    </article>
  `).join("");
  grid.insertAdjacentHTML("afterbegin", cards);
}

function selectLevel(levelNum) {
  document.querySelectorAll(".level-tab").forEach(tab => {
    const tabNum = parseInt(tab.getAttribute("data-level"), 10);
    if (tabNum === levelNum) {
      tab.classList.add("active");
    } else {
      tab.classList.remove("active");
    }
  });
  renderLevel(levelNum);
}

// ==========================================================================
// 5. FIVE WORDS OF THE DAY (new set every night at 11:59 PM)
// ==========================================================================
// Five new words every day. The set changes at 11:59 PM local time and is the same
// for every visitor on a given day. Words do not repeat until the whole pool has been shown.
const WOTD_PER_DAY = 5;
const WOTD_SWITCH_MINUTES = 23 * 60 + 59;   // 11:59 PM
let WOTD_LIST = [];
let currentWotdIndex = 0;
let wotdDayKey = null;

function wotdPool() {
  const decks = window.VOCAB_DECKS;
  if (!decks) {
    return VAULT_DATABASE.filter(w => w.hanzi.length <= 3)
      .map(w => ({ h: w.hanzi, p: w.pinyin, m: w.meaning, x: w.example, lv: w.level }));
  }
  return ["HSK 1", "HSK 2", "HSK 3", "Business"]
    .flatMap(lv => decks[lv].map(w => ({ ...w, lv, x: w.x || VAULT_EXAMPLES[w.h] })))
    .filter(w => /^[一-鿿]{1,3}$/.test(w.h))
    .filter((w, i, all) => all.findIndex(o => o.h === w.h) === i);   // each word only once
}

// Day number that rolls over at 11:59 PM local time
function wotdDayNumber(now = new Date()) {
  const shifted = new Date(now.getTime() + (24 * 60 - WOTD_SWITCH_MINUTES) * 60000);
  return Math.floor(Date.UTC(shifted.getFullYear(), shifted.getMonth(), shifted.getDate()) / 86400000);
}

function seededShuffle(list, seed) {
  const a = list.slice();
  let s = (seed * 2654435761) >>> 0 || 1;
  const rand = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickWordsForDay(day) {
  const pool = wotdPool();
  const perCycle = Math.floor(pool.length / WOTD_PER_DAY);
  const cycle = Math.floor(day / perCycle);
  const order = seededShuffle(pool, cycle + 1);
  const start = (day % perCycle) * WOTD_PER_DAY;
  return order.slice(start, start + WOTD_PER_DAY);
}

function loadTodaysWords(force) {
  const day = wotdDayNumber();
  if (!force && day === wotdDayKey) return;
  wotdDayKey = day;
  WOTD_LIST = pickWordsForDay(day);
  currentWotdIndex = 0;
  renderWotdDots();
  updateWotdDisplay();
}

function renderWotdDots() {
  const dots = document.getElementById("wotdDots");
  if (!dots) return;
  dots.innerHTML = WOTD_LIST.map((w, i) =>
    `<button class="wotd-dot" onclick="showWotd(${i})" aria-label="Word ${i + 1}" translate="no">${escapeHtml(w.h)}</button>`).join("");
}

function updateWotdDisplay() {
  const item = WOTD_LIST[currentWotdIndex];
  if (!item) return;
  renderStrokeOrder(item.h);
  document.getElementById("wotdHanzi").textContent = item.h;
  document.getElementById("wotdPinyin").textContent = item.p;
  document.getElementById("wotdMeaning").textContent = item.m;
  const sentence = document.getElementById("wotdSentence");
  sentence.textContent = item.x || "";
  sentence.hidden = !item.x;
  const step = document.getElementById("wotdStep");
  if (step) step.textContent = `Word ${currentWotdIndex + 1} of ${WOTD_LIST.length}`;
  const level = document.getElementById("wotdLevel");
  if (level) level.textContent = item.c ? `Business Chinese` : item.lv;
  document.querySelectorAll(".wotd-dot").forEach((d, i) => d.classList.toggle("active", i === currentWotdIndex));
}

function showWotd(i) {
  currentWotdIndex = i;
  updateWotdDisplay();
}

function cycleWotd(step = 1) {
  if (!WOTD_LIST.length) return;
  currentWotdIndex = (currentWotdIndex + step + WOTD_LIST.length) % WOTD_LIST.length;
  updateWotdDisplay();
}

function playWotdAudio() {
  const item = WOTD_LIST[currentWotdIndex];
  if (item) speakMandarin(item.h, item.p);
}

function nextWotdSwitch(now = new Date()) {
  const next = new Date(now);
  next.setHours(23, 59, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  return next;
}

function tickWotdCountdown() {
  const now = new Date();
  loadTodaysWords(false);
  const el = document.getElementById("wotdCountdown");
  if (!el) return;
  const ms = nextWotdSwitch(now) - now;
  const s = Math.floor(ms / 1000);
  const pad = n => String(n).padStart(2, "0");
  el.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
}

function initWordsOfTheDay() {
  loadTodaysWords(true);
  tickWotdCountdown();
  setInterval(tickWotdCountdown, 1000);
}

// Stroke-order animation (Hanzi Writer, loaded from jsdelivr)
let strokeWriters = [];
function renderStrokeOrder(word) {
  const board = document.getElementById("strokeBoard");
  if (!board) return;
  if (typeof HanziWriter === "undefined") {
    board.innerHTML = `<span class="stroke-fallback">${word}</span>`;
    strokeWriters = [];
    return;
  }
  board.innerHTML = "";
  const chars = [...word];
  const small = window.innerWidth < 720;
  const size = chars.length > 2 ? (small ? 92 : 128) : (small ? 120 : 150);
  strokeWriters = chars.map(ch => {
    const cell = document.createElement("div");
    cell.className = "stroke-cell";
    cell.style.width = cell.style.height = size + "px";
    cell.style.backgroundSize = `100% ${size / 2}px, ${size / 2}px 100%, 100% 100%, 100% 100%`;
    board.appendChild(cell);
    return HanziWriter.create(cell, ch, {
      width: size, height: size, padding: 8,
      strokeColor: "#FFF8EC", radicalColor: "#F4B400", outlineColor: "rgba(255,255,255,0.14)",
      strokeAnimationSpeed: 1.2, delayBetweenStrokes: 180, showCharacter: false
    });
  });
  replayStrokes();
}

let strokeRun = 0;
async function replayStrokes() {
  const run = ++strokeRun;
  strokeWriters.forEach(w => w.hideCharacter());
  for (const w of strokeWriters) {
    if (run !== strokeRun) return;
    try { await w.animateCharacter(); } catch (e) { /* character data unavailable */ }
  }
}

// ==========================================================================
// 6. SPEECH SYNTHESIS & AUDIO
// ==========================================================================
function speakMandarin(hanzi, pinyin) {
  event?.currentTarget?.classList.add("playing");
  setTimeout(() => {
    document.querySelectorAll(".tone-card").forEach(c => c.classList.remove("playing"));
  }, 700);

  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(hanzi);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.85;

    const voices = window.speechSynthesis.getVoices();
    const zhVoice = voices.find(v => v.lang.includes('zh') || v.lang.includes('cmn'));
    if (zhVoice) {
      utterance.voice = zhVoice;
    }
    window.speechSynthesis.speak(utterance);
  }
}

// ==========================================================================
// 7. FAQ ACCORDION & SCROLL
// ==========================================================================
function toggleFaq(btn) {
  const item = btn.parentElement;
  const wasActive = item.classList.contains("active");
  document.querySelectorAll(".faq-item").forEach(el => el.classList.remove("active"));
  if (!wasActive) {
    item.classList.add("active");
  }
}

function toggleMobileNav(force) {
  const nav = document.getElementById("mainNav");
  const btn = document.querySelector(".nav-toggle");
  if (!nav) return;
  const open = typeof force === "boolean" ? force : !nav.classList.contains("open");
  nav.classList.toggle("open", open);
  if (btn) btn.setAttribute("aria-expanded", String(open));
}

function toggleResourcesMenu(force) {
  const dd = document.getElementById("navResources");
  if (!dd) return;
  const open = typeof force === "boolean" ? force : !dd.classList.contains("open");
  dd.classList.toggle("open", open);
  const btn = dd.querySelector(".nav-dd-btn");
  if (btn) btn.setAttribute("aria-expanded", String(open));
}
document.addEventListener("click", e => {
  if (!e.target.closest("#navResources") || e.target.closest(".nav-dd-menu a")) toggleResourcesMenu(false);
});
document.addEventListener("keydown", e => { if (e.key === "Escape") toggleResourcesMenu(false); });

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' });
  }
}

// ==========================================================================
// LANGUAGE SWITCHER (English / Simplified Chinese)
// Translations live in i18n-zh.js. Every visible text node, placeholder,
// aria-label and title is swapped; content that app.js renders later is
// translated as it appears, so the whole page follows the chosen language.
// ==========================================================================
let currentLang = "en";
const I18N_ORIGINALS = new WeakMap();   // text node -> original English
const I18N_APPLIED = new WeakMap();     // text node -> text we wrote
const I18N_ATTRS = ["placeholder", "aria-label", "title"];
const I18N_SKIP = "script, style, noscript, [data-no-i18n]";
let i18nObserver = null;

function translateString(text) {
  if (currentLang !== "zh" || !text) return text;
  const dict = window.I18N_ZH || {};
  const trimmed = text.trim();
  if (!trimmed) return text;
  let out = dict[trimmed];
  if (out === undefined) out = dict[trimmed.replace(/\s+/g, " ")];
  if (out === undefined) {
    for (const [re, rep] of (window.I18N_ZH_PATTERNS || [])) {
      if (re.test(trimmed)) { out = trimmed.replace(re, rep); break; }
    }
  }
  if (out === undefined || out === trimmed) return text;
  const lead = text.match(/^\s*/)[0];
  const trail = text.match(/\s*$/)[0];
  return lead + out + trail;
}
const t = translateString;

function translateTextNode(node) {
  const parent = node.parentElement;
  if (!parent || parent.closest(I18N_SKIP)) return;
  // If the page changed this node itself, its current value is the new English.
  if (I18N_APPLIED.has(node) && I18N_APPLIED.get(node) !== node.nodeValue) {
    I18N_ORIGINALS.delete(node);
    I18N_APPLIED.delete(node);
  }
  const original = I18N_ORIGINALS.has(node) ? I18N_ORIGINALS.get(node) : node.nodeValue;
  const next = currentLang === "zh" ? translateString(original) : original;
  if (next !== original) {
    I18N_ORIGINALS.set(node, original);
    I18N_APPLIED.set(node, next);
  }
  if (node.nodeValue !== next) {
    node.nodeValue = next;
    if (next !== original) I18N_APPLIED.set(node, next);
  }
}

function translateElementAttrs(el) {
  I18N_ATTRS.forEach(attr => {
    if (!el.hasAttribute(attr)) return;
    const key = "i18nOrig" + attr.replace(/-./g, m => m[1].toUpperCase()).replace(/^./, c => c.toUpperCase());
    if (el.dataset[key] === undefined) el.dataset[key] = el.getAttribute(attr);
    const original = el.dataset[key];
    el.setAttribute(attr, currentLang === "zh" ? translateString(original) : original);
  });
}

function translateTree(root) {
  if (root.nodeType === Node.TEXT_NODE) { translateTextNode(root); return; }
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  if (root.closest && root.closest(I18N_SKIP)) return;
  translateElementAttrs(root);
  root.querySelectorAll("*").forEach(translateElementAttrs);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) translateTextNode(n);
}

function setLanguage(lang) {
  currentLang = lang === "zh" ? "zh" : "en";
  document.querySelectorAll(".lang-btn").forEach(btn => {
    btn.classList.toggle("active", btn.getAttribute("data-lang") === currentLang);
  });
  document.documentElement.lang = currentLang === "zh" ? "zh-CN" : "en";

  if (!document.documentElement.dataset.i18nTitle) document.documentElement.dataset.i18nTitle = document.title;
  const baseTitle = document.documentElement.dataset.i18nTitle;
  document.title = currentLang === "zh" ? translateString(baseTitle) : baseTitle;

  if (i18nObserver) i18nObserver.disconnect();
  translateTree(document.body);
  if (currentLang === "zh" && "MutationObserver" in window) {
    i18nObserver = i18nObserver || new MutationObserver(mutations => {
      i18nObserver.disconnect();
      mutations.forEach(m => {
        if (m.type === "characterData") translateTextNode(m.target);
        m.addedNodes && m.addedNodes.forEach(translateTree);
      });
      i18nObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
    });
    i18nObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  if (typeof renderVaultCards === "function" && vaultDeck.length) renderVaultCards();

  try { localStorage.setItem("vasentra-lang", currentLang); } catch (e) { /* storage unavailable */ }
}

function initLanguage() {
  let lang = "en";
  try {
    const fromUrl = new URLSearchParams(location.search).get("lang");
    lang = fromUrl || localStorage.getItem("vasentra-lang") || "en";
  } catch (e) { /* ignore */ }
  if (lang === "zh") setLanguage("zh");
}

// ==========================================================================
// 8. MODALS & FORMS ROUTED TO WHATSAPP (+91 96199 99497)
// ==========================================================================
function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
}

function handleModalClick(event, modalId) {
  if (event.target.id === modalId) {
    closeModal(modalId);
  }
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeModal("demoModal");
    closeModal("eligibilityModal");
    closeModal("quoteModal");
  }
});

function openDemoModal() {
  toggleMobileNav(false);
  openModal("demoModal");
}

function openDemoModalForCohort(cohort) {
  openModal("demoModal");
  const select = document.getElementById("userCohort");
  if (select) {
    for (let i = 0; i < select.options.length; i++) {
      if (select.options[i].value.includes(cohort)) {
        select.selectedIndex = i;
        break;
      }
    }
  }
}

function openDemoModalWithLevel(levelName) {
  openModal("demoModal");
}

function openEligibilityModal() {
  openModal("eligibilityModal");
}

function openQuoteModal(serviceType) {
  openModal("quoteModal");
  const select = document.getElementById("quoteServiceType");
  if (select && serviceType) {
    for (let i = 0; i < select.options.length; i++) {
      if (select.options[i].value.toLowerCase().includes(serviceType.toLowerCase())) {
        select.selectedIndex = i;
        break;
      }
    }
  }
}

function handleDemoSubmit(event) {
  event.preventDefault();
  const form = event.target;
  const name = form.name.value.trim();
  const phone = form.phone.value.trim();
  const cohort = form.cohort.value;
  const time = form.time.value;

  const text = `Hi VasEntra! 🌟%0A%0AI want to book a *Free 30-Min Demo Session*.%0A%0A*Name:* ${encodeURIComponent(name)}%0A*Phone:* ${encodeURIComponent(phone)}%0A*Who is Learning:* ${encodeURIComponent(cohort)}%0A*Preferred Batch:* ${encodeURIComponent(time)}%0A%0APlease let me know the upcoming batch schedule!`;

  closeModal("demoModal");
  window.open(`https://wa.me/919619999497?text=${text}`, "_blank", "noopener,noreferrer");
}

function handleEligibilitySubmit(event) {
  event.preventDefault();
  const form = event.target;
  const name = form.name.value.trim();
  const phone = form.phone.value.trim();
  const degree = form.degree.value.trim();
  const targetProgram = form.targetProgram.value;

  const text = `Hi VasEntra Study in China Team! 🎓%0A%0AI would like a *Free Eligibility Evaluation*.%0A%0A*Name:* ${encodeURIComponent(name)}%0A*Phone:* ${encodeURIComponent(phone)}%0A*Current Education/Marks:* ${encodeURIComponent(degree)}%0A*Target Program:* ${encodeURIComponent(targetProgram)}%0A%0APlease evaluate my profile for CSC scholarships & university options!`;

  closeModal("eligibilityModal");
  window.open(`https://wa.me/919619999497?text=${text}`, "_blank", "noopener,noreferrer");
}

function handleQuoteSubmit(event) {
  event.preventDefault();
  const form = event.target;
  const name = form.name.value.trim();
  const phone = form.phone.value.trim();
  const service = form.service.value;
  const details = form.details.value.trim();

  const text = `Hi VasEntra Enterprise Team! 💼%0A%0AI want to request a *Quote*.%0A%0A*Name/Company:* ${encodeURIComponent(name)}%0A*Phone:* ${encodeURIComponent(phone)}%0A*Service:* ${encodeURIComponent(service)}%0A*Details:* ${encodeURIComponent(details)}%0A%0APlease share the pricing and availability!`;

  closeModal("quoteModal");
  window.open(`https://wa.me/919619999497?text=${text}`, "_blank", "noopener,noreferrer");
}

function handleNewsletter() {
  const emailInput = document.getElementById("newsletterEmail");
  const email = emailInput?.value.trim();
  if (email && email.includes("@")) {
    alert(t("Thank you! You are subscribed to VasEntra's weekly Chinese word & cultural tip."));
    emailInput.value = "";
  } else {
    alert(t("Please enter a valid email address."));
  }
}

// ==========================================================================
// 9. INITIALIZATION
// ==========================================================================
function initSite() {
  renderCourseCards();
  buildVaultDeck();
  renderVaultCards();
  initVaultKeys();
  loadSentenceChallenge(0);
  initWordsOfTheDay();

  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.getVoices();
    };
  }

  document.querySelectorAll("#mainNav a").forEach(a => a.addEventListener("click", () => toggleMobileNav(false)));

  const header = document.getElementById("siteHeader");
  const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  initLanguage();

  if ("IntersectionObserver" in window) {
    document.documentElement.classList.add("js-reveal");
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(el => io.observe(el));
  }
}

// Links from the resource pages (/#book-demo) land straight on the demo form.
function openDemoFromLink() {
  if (location.hash === "#book-demo") openDemoModal();
}
window.addEventListener("hashchange", openDemoFromLink);

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initSite);
} else {
  initSite();
}
openDemoFromLink();
