// DOM Elements
const bodyEl = document.body;
const themeToggleBtn = document.getElementById('themeToggleBtn');
const sunIcon = document.getElementById('sunIcon');
const moonIcon = document.getElementById('moonIcon');

// Navigation Tabs
const tabBtnRegister = document.getElementById('tabBtnRegister');
const tabBtnQuiz = document.getElementById('tabBtnQuiz');
const tabBtnMistake = document.getElementById('tabBtnMistake');
const tabViews = {
  viewRegister: document.getElementById('viewRegister'),
  viewQuiz: document.getElementById('viewQuiz'),
  viewMistake: document.getElementById('viewMistake')
};

// Tab 1: Word Register & View
const wordRegisterForm = document.getElementById('wordRegisterForm');
const selectLang = document.getElementById('selectLang');
const otherLangContainer = document.getElementById('otherLangContainer');
const inputOtherLang = document.getElementById('inputOtherLang');
const inputWord = document.getElementById('inputWord');
const inputMeaning = document.getElementById('inputMeaning');
const filterLang = document.getElementById('filterLang');
const wordsListBody = document.getElementById('wordsListBody');
const wordsEmptyState = document.getElementById('wordsEmptyState');

// Tab 2: Quiz Setup & Play
const quizSetupCard = document.getElementById('quizSetupCard');
const quizLangSelect = document.getElementById('quizLang');
const quizQuestionCountSelect = document.getElementById('quizQuestionCount');
const quizUseMistakeNote = document.getElementById('quizUseMistakeNote');
const btnStartQuiz = document.getElementById('btnStartQuiz');
const chkBoxGroup = document.getElementById('chkBoxGroup');

const quizPlayCard = document.getElementById('quizPlayCard');
const quizIndexIndicator = document.getElementById('quizIndexIndicator');
const quizProgressBar = document.getElementById('quizProgressBar');
const btnQuitQuiz = document.getElementById('btnQuitQuiz');
const quizLangBadge = document.getElementById('quizLangBadge');
const quizWordText = document.getElementById('quizWordText');
const quizAnswerForm = document.getElementById('quizAnswerForm');
const quizAnswerInput = document.getElementById('quizAnswerInput');
const quizFeedbackBox = document.getElementById('quizFeedbackBox');
const btnSubmitAnswer = document.getElementById('btnSubmitAnswer');
const btnNextQuestion = document.getElementById('btnNextQuestion');

const quizResultsCard = document.getElementById('quizResultsCard');
const resultsPercentageText = document.getElementById('resultsPercentageText');
const resultsGreetingText = document.getElementById('resultsGreetingText');
const resultsCorrectCount = document.getElementById('resultsCorrectCount');
const resultsIncorrectCount = document.getElementById('resultsIncorrectCount');
const btnRetryQuiz = document.getElementById('btnRetryQuiz');
const btnExitResults = document.getElementById('btnExitResults');

// Tab 3: Mistake Note
const filterMistakeLang = document.getElementById('filterMistakeLang');
const mistakesListBody = document.getElementById('mistakesListBody');
const mistakesEmptyState = document.getElementById('mistakesEmptyState');

// Custom Confirm Modal
const customConfirmModal = document.getElementById('customConfirmModal');
const confirmTitle = document.getElementById('confirmTitle');
const confirmMessage = document.getElementById('confirmMessage');
const btnConfirmCancel = document.getElementById('btnConfirmCancel');
const btnConfirmYes = document.getElementById('btnConfirmYes');

// App State
let wordsState = {};
let mistakesState = {};
let activeQuiz = null;

// Initial Setup
document.addEventListener('DOMContentLoaded', async () => {
  // Theme initialization
  initTheme();

  // Load Initial Data from Main Process via preload API
  await loadData();

  // Setup Event Listeners
  setupTabEvents();
  setupWordRegisterEvents();
  setupQuizEvents();
  setupMistakesEvents();
});

// Load words and mistakes from JSON files
async function loadData() {
  try {
    wordsState = await window.api.loadWords() || {};
    mistakesState = await window.api.loadMistakes() || {};
    
    // Refresh all tables and select options
    refreshLanguageDropdowns();
    renderWordsTable();
    renderMistakesTable();
  } catch (error) {
    console.error('Failed to load data:', error);
  }
}

// Save functions
async function saveWords() {
  await window.api.saveWords(wordsState);
  renderWordsTable();
  refreshLanguageDropdowns();
}

async function saveMistakes() {
  await window.api.saveMistakes(mistakesState);
  renderMistakesTable();
}

/* ==========================================================================
   1. Theme Toggle Logic
   ========================================================================== */
function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'dark';
  setTheme(savedTheme);

  themeToggleBtn.addEventListener('click', () => {
    const currentTheme = bodyEl.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
  });
}

function setTheme(theme) {
  bodyEl.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
  if (theme === 'dark') {
    sunIcon.classList.remove('d-none');
    moonIcon.classList.add('d-none');
  } else {
    sunIcon.classList.add('d-none');
    moonIcon.classList.remove('d-none');
  }
}

/* ==========================================================================
   2. Tab Switching Logic
   ========================================================================== */
function setupTabEvents() {
  const tabs = [
    { button: tabBtnRegister, view: 'viewRegister' },
    { button: tabBtnQuiz, view: 'viewQuiz' },
    { button: tabBtnMistake, view: 'viewMistake' }
  ];

  tabs.forEach(tab => {
    tab.button.addEventListener('click', () => {
      // Deactivate all
      tabs.forEach(t => {
        t.button.classList.remove('active');
        t.button.setAttribute('aria-selected', 'false');
        tabViews[t.view].classList.remove('active');
      });

      // Activate selected
      tab.button.classList.add('active');
      tab.button.setAttribute('aria-selected', 'true');
      tabViews[tab.view].classList.add('active');

      // Refresh corresponding data if needed
      if (tab.view === 'viewRegister') {
        renderWordsTable();
      } else if (tab.view === 'viewMistake') {
        renderMistakesTable();
      } else if (tab.view === 'viewQuiz') {
        if (!activeQuiz) {
          resetQuizUI();
        }
      }
    });
  });
}

/* ==========================================================================
   3. Word Register & List View
   ========================================================================== */
function setupWordRegisterEvents() {
  // Toggle other language input container
  selectLang.addEventListener('change', () => {
    if (selectLang.value === '기타') {
      otherLangContainer.style.display = 'block';
      inputOtherLang.setAttribute('required', 'true');
      inputOtherLang.focus();
    } else {
      otherLangContainer.style.display = 'none';
      inputOtherLang.removeAttribute('required');
    }
  });

  // Handle word registration form submission
  wordRegisterForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    let lang = selectLang.value;
    if (lang === '기타') {
      lang = inputOtherLang.value.trim();
      if (!lang) {
        alert('추가할 외국어 이름을 입력해 주세요.');
        return;
      }
    }

    const word = inputWord.value.trim();
    const meaning = inputMeaning.value.trim();

    if (!word || !meaning) {
      alert('단어와 뜻을 입력해 주세요.');
      return;
    }

    // Initialize array for language if not exists
    if (!wordsState[lang]) {
      wordsState[lang] = [];
    }

    // Check if word already exists in this language
    const existIndex = wordsState[lang].findIndex(w => w.word.toLowerCase() === word.toLowerCase());
    if (existIndex > -1) {
      const confirmed = await showCustomConfirm('단어 덮어쓰기', `'${lang}' 단어장에 이미 '${word}' 단어가 존재합니다. 뜻을 '${meaning}'(으)로 덮어쓰시겠습니까?`);
      if (confirmed) {
        wordsState[lang][existIndex].meaning = meaning;
      } else {
        return;
      }
    } else {
      // Add new word
      wordsState[lang].push({ word, meaning });
    }

    // Save and reset inputs
    await saveWords();
    inputWord.value = '';
    inputMeaning.value = '';
    inputWord.focus();
  });

  // Language filter select element change
  filterLang.addEventListener('change', () => {
    renderWordsTable();
  });
}

// Populate the language filters and select dropdowns
function refreshLanguageDropdowns() {
  const currentRegisterSelection = selectLang.value;
  const currentFilterSelection = filterLang.value;
  const currentQuizSelection = quizLangSelect.value;
  const currentMistakeFilterSelection = filterMistakeLang.value;

  // 1. Get all languages currently in wordsState, plus standard ones
  const standardLangs = ['영어', '중국어', '불어', '독어', '일어'];
  const allLangsSet = new Set([...standardLangs, ...Object.keys(wordsState)]);
  const allLangs = Array.from(allLangsSet).filter(l => l !== '기타' && l.trim() !== '');

  // 2. Populate Register Select
  selectLang.innerHTML = '';
  allLangs.forEach(lang => {
    const opt = document.createElement('option');
    opt.value = lang;
    opt.textContent = `${lang}`;
    selectLang.appendChild(opt);
  });
  const otherOpt = document.createElement('option');
  otherOpt.value = '기타';
  otherOpt.textContent = '기타 (직접 입력)';
  selectLang.appendChild(otherOpt);
  
  if (Array.from(selectLang.options).some(o => o.value === currentRegisterSelection)) {
    selectLang.value = currentRegisterSelection;
  }

  // 3. Populate List Filter
  filterLang.innerHTML = '<option value="all">전체 언어 보기</option>';
  allLangs.forEach(lang => {
    // Only display languages that actually have words
    if (wordsState[lang] && wordsState[lang].length > 0) {
      const opt = document.createElement('option');
      opt.value = lang;
      opt.textContent = `${lang} (${wordsState[lang].length})`;
      filterLang.appendChild(opt);
    }
  });

  if (Array.from(filterLang.options).some(o => o.value === currentFilterSelection)) {
    filterLang.value = currentFilterSelection;
  } else {
    filterLang.value = 'all';
  }

  // 4. Populate Quiz Select
  quizLangSelect.innerHTML = '';
  // Show all languages that have registered words OR have mistake notes
  const activeQuizLangs = allLangs.filter(lang => {
    const hasWords = wordsState[lang] && wordsState[lang].length > 0;
    const hasMistakes = mistakesState[lang] && mistakesState[lang].length > 0;
    return hasWords || hasMistakes;
  });

  if (activeQuizLangs.length === 0) {
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = '등록된 단어가 없습니다';
    quizLangSelect.appendChild(opt);
  } else {
    activeQuizLangs.forEach(lang => {
      const wordCount = wordsState[lang] ? wordsState[lang].length : 0;
      const mistakeCount = mistakesState[lang] ? mistakesState[lang].length : 0;
      const opt = document.createElement('option');
      opt.value = lang;
      opt.textContent = `${lang} (단어: ${wordCount}개 / 오답: ${mistakeCount}개)`;
      quizLangSelect.appendChild(opt);
    });
  }

  if (Array.from(quizLangSelect.options).some(o => o.value === currentQuizSelection)) {
    quizLangSelect.value = currentQuizSelection;
  }

  // 5. Populate Mistake Filter
  filterMistakeLang.innerHTML = '<option value="all">전체 언어 보기</option>';
  allLangs.forEach(lang => {
    if (mistakesState[lang] && mistakesState[lang].length > 0) {
      const opt = document.createElement('option');
      opt.value = lang;
      opt.textContent = `${lang} (${mistakesState[lang].length})`;
      filterMistakeLang.appendChild(opt);
    }
  });

  if (Array.from(filterMistakeLang.options).some(o => o.value === currentMistakeFilterSelection)) {
    filterMistakeLang.value = currentMistakeFilterSelection;
  } else {
    filterMistakeLang.value = 'all';
  }
}

// Render Table of Registered Words
function renderWordsTable() {
  const selectedFilter = filterLang.value;
  wordsListBody.innerHTML = '';

  let hasData = false;

  const renderRow = (lang, item, index) => {
    hasData = true;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><span class="badge">${lang}</span></td>
      <td style="font-weight:600;">${escapeHTML(item.word)}</td>
      <td>${escapeHTML(item.meaning)}</td>
      <td style="text-align: center;">
        <button class="btn-delete" title="삭제" aria-label="삭제">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
          </svg>
        </button>
      </td>
    `;

    // Hook up delete event
    tr.querySelector('.btn-delete').addEventListener('click', async () => {
      const confirmed = await showCustomConfirm('단어 삭제', `'${lang}' 단어장의 '${item.word}' 단어를 정말 삭제하시겠습니까?`);
      if (confirmed) {
        wordsState[lang].splice(index, 1);
        if (wordsState[lang].length === 0) {
          delete wordsState[lang];
        }
        await saveWords();
      }
    });

    wordsListBody.appendChild(tr);
  };

  if (selectedFilter === 'all') {
    Object.keys(wordsState).forEach(lang => {
      wordsState[lang].forEach((item, index) => {
        renderRow(lang, item, index);
      });
    });
  } else {
    if (wordsState[selectedFilter]) {
      wordsState[selectedFilter].forEach((item, index) => {
        renderRow(selectedFilter, item, index);
      });
    }
  }

  if (hasData) {
    wordsEmptyState.classList.add('d-none');
    document.getElementById('wordsTable').classList.remove('d-none');
  } else {
    wordsEmptyState.classList.remove('d-none');
    document.getElementById('wordsTable').classList.add('d-none');
  }
}

/* ==========================================================================
   4. Quiz Logic
   ========================================================================== */
function setupQuizEvents() {
  // Start quiz button clicked
  btnStartQuiz.addEventListener('click', () => {
    const lang = quizLangSelect.value;
    if (!lang) {
      alert('퀴즈를 진행할 언어가 없습니다. 먼저 단어를 등록해 주세요!');
      return;
    }

    const useMistakesOnly = quizUseMistakeNote.checked;
    const rawLimit = quizQuestionCountSelect.value;

    let wordPool = [];
    if (useMistakesOnly) {
      wordPool = mistakesState[lang] ? [...mistakesState[lang]] : [];
    } else {
      wordPool = wordsState[lang] ? [...wordsState[lang]] : [];
    }

    if (wordPool.length === 0) {
      if (useMistakesOnly) {
        alert(`'${lang}' 언어의 오답노트에 등록된 단어가 없습니다.`);
      } else {
        alert(`'${lang}' 언어에 등록된 단어가 없습니다. 단어를 먼저 등록해 주세요.`);
      }
      return;
    }

    // Shuffle word pool (Fisher-Yates)
    for (let i = wordPool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [wordPool[i], wordPool[j]] = [wordPool[j], wordPool[i]];
    }

    // Determine final limit
    let limit = wordPool.length;
    if (rawLimit !== 'all') {
      limit = Math.min(parseInt(rawLimit), wordPool.length);
    }

    const quizQuestions = wordPool.slice(0, limit);

    // Initialize active quiz state
    activeQuiz = {
      lang: lang,
      questions: quizQuestions,
      currentIndex: 0,
      correctCount: 0,
      incorrectCount: 0,
      useMistakesOnly: useMistakesOnly
    };

    // UI transitions
    quizSetupCard.style.display = 'none';
    quizPlayCard.style.display = 'block';
    quizResultsCard.style.display = 'none';

    showQuestion();
  });

  // Handle quiz form (Submit answer)
  quizAnswerForm.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!activeQuiz) return;

    // If next question button is visible, submit acts as "Next"
    if (!btnNextQuestion.classList.contains('d-none')) {
      nextQuestion();
      return;
    }

    checkAnswer();
  });

  // Next question button clicked
  btnNextQuestion.addEventListener('click', () => {
    nextQuestion();
  });

  // Quit quiz button clicked
  btnQuitQuiz.addEventListener('click', async () => {
    const confirmed = await showCustomConfirm('퀴즈 중단', '진행중인 퀴즈를 중단하고 설정 화면으로 돌아가시겠습니까?');
    if (confirmed) {
      activeQuiz = null;
      resetQuizUI();
    }
  });

  // Retry quiz button clicked
  btnRetryQuiz.addEventListener('click', () => {
    // Simulate setup and start again
    quizSetupCard.style.display = 'block';
    quizResultsCard.style.display = 'none';
    btnStartQuiz.click();
  });

  // Exit results button clicked
  btnExitResults.addEventListener('click', () => {
    activeQuiz = null;
    resetQuizUI();
  });

  // Clicking checkbox group label trigger checkbox toggle
  chkBoxGroup.addEventListener('click', (e) => {
    if (e.target !== quizUseMistakeNote && e.target.tagName !== 'LABEL') {
      quizUseMistakeNote.checked = !quizUseMistakeNote.checked;
    }
  });
}

function resetQuizUI() {
  quizSetupCard.style.display = 'block';
  quizPlayCard.style.display = 'none';
  quizResultsCard.style.display = 'none';
  refreshLanguageDropdowns();
}

function showQuestion() {
  if (!activeQuiz) return;

  const currentQ = activeQuiz.questions[activeQuiz.currentIndex];
  
  // Set indicator & progress bar
  const total = activeQuiz.questions.length;
  const currentNum = activeQuiz.currentIndex + 1;
  quizIndexIndicator.textContent = `문제 ${currentNum} / ${total}`;
  
  const percentage = (activeQuiz.currentIndex / total) * 100;
  quizProgressBar.style.width = `${percentage}%`;

  // Display card info
  quizLangBadge.textContent = activeQuiz.lang;
  quizWordText.textContent = currentQ.word;

  // Clear input & feedback
  quizAnswerInput.value = '';
  quizAnswerInput.disabled = false;
  quizFeedbackBox.className = 'feedback-box';
  quizFeedbackBox.textContent = '';

  // Toggle buttons
  btnSubmitAnswer.classList.remove('d-none');
  btnNextQuestion.classList.add('d-none');
  
  // Focus input
  setTimeout(() => {
    quizAnswerInput.focus();
  }, 100);
}

async function checkAnswer() {
  const currentQ = activeQuiz.questions[activeQuiz.currentIndex];
  const userInput = quizAnswerInput.value;

  // Normalize inputs (trim and lowercase) for EXACT matching except whitespace/capitalization
  const normalizedInput = userInput.trim().toLowerCase();
  const normalizedCorrectAnswer = currentQ.meaning.trim().toLowerCase();

  const isCorrect = (normalizedInput === normalizedCorrectAnswer);

  quizAnswerInput.disabled = true;
  btnSubmitAnswer.classList.add('d-none');
  btnNextQuestion.classList.remove('d-none');
  btnNextQuestion.focus();

  if (isCorrect) {
    activeQuiz.correctCount++;
    quizFeedbackBox.className = 'feedback-box correct';
    quizFeedbackBox.textContent = '정답입니다! 🎉';

    // If we are studying the mistakes note, delete this word from the mistakes list
    if (activeQuiz.useMistakesOnly) {
      const lang = activeQuiz.lang;
      if (mistakesState[lang]) {
        mistakesState[lang] = mistakesState[lang].filter(w => w.word.toLowerCase() !== currentQ.word.toLowerCase());
        if (mistakesState[lang].length === 0) {
          delete mistakesState[lang];
        }
        await saveMistakes();
      }
    }
  } else {
    activeQuiz.incorrectCount++;
    quizFeedbackBox.className = 'feedback-box incorrect';
    quizFeedbackBox.innerHTML = `오답입니다. <br>정답: <strong style="font-size: 18px; color: var(--text-main);">${escapeHTML(currentQ.meaning)}</strong>`;

    // Add to mistake note if not already studying mistakes
    if (!activeQuiz.useMistakesOnly) {
      const lang = activeQuiz.lang;
      if (!mistakesState[lang]) {
        mistakesState[lang] = [];
      }
      // Check for duplicate in mistake notes
      const alreadyMistake = mistakesState[lang].some(w => w.word.toLowerCase() === currentQ.word.toLowerCase());
      if (!alreadyMistake) {
        mistakesState[lang].push({ word: currentQ.word, meaning: currentQ.meaning });
        await saveMistakes();
      }
    }
  }
}

function nextQuestion() {
  activeQuiz.currentIndex++;
  if (activeQuiz.currentIndex < activeQuiz.questions.length) {
    showQuestion();
  } else {
    showResults();
  }
}

function showResults() {
  quizPlayCard.style.display = 'none';
  quizResultsCard.style.display = 'block';

  const total = activeQuiz.questions.length;
  const correct = activeQuiz.correctCount;
  const incorrect = activeQuiz.incorrectCount;
  const percentage = Math.round((correct / total) * 100);

  // Set score display
  resultsPercentageText.textContent = `${percentage}%`;
  resultsCorrectCount.textContent = `${correct}개`;
  resultsIncorrectCount.textContent = `${incorrect}개`;

  // Set greeting message
  if (percentage === 100) {
    resultsGreetingText.textContent = '퍼펙트! 모든 문제를 맞췄습니다! 🏆';
  } else if (percentage >= 80) {
    resultsGreetingText.textContent = '참 잘하셨습니다! 대단해요! 👏';
  } else if (percentage >= 50) {
    resultsGreetingText.textContent = '조금 더 노력해 봅시다! 아자아자! 👍';
  } else {
    resultsGreetingText.textContent = '단어장에 있는 단어들을 더 공부해보세요! 📖';
  }

  // Refresh data filters
  refreshLanguageDropdowns();
}

/* ==========================================================================
   5. Mistake Note Logic
   ========================================================================== */
function setupMistakesEvents() {
  filterMistakeLang.addEventListener('change', () => {
    renderMistakesTable();
  });
}

function renderMistakesTable() {
  const selectedFilter = filterMistakeLang.value;
  mistakesListBody.innerHTML = '';

  let hasData = false;

  const renderRow = (lang, item, index) => {
    hasData = true;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><span class="badge" style="background-color: var(--danger-bg); color: var(--danger);">${lang}</span></td>
      <td style="font-weight:600;">${escapeHTML(item.word)}</td>
      <td>${escapeHTML(item.meaning)}</td>
      <td style="text-align: center;">
        <button class="btn-delete" title="오답노트에서 삭제" aria-label="오답노트에서 삭제">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
          </svg>
        </button>
      </td>
    `;

    // Hook up delete event (remove from mistake note manually)
    tr.querySelector('.btn-delete').addEventListener('click', async () => {
      const confirmed = await showCustomConfirm('오답노트 삭제', `'${lang}' 오답노트에서 '${item.word}' 단어를 삭제하시겠습니까?`);
      if (confirmed) {
        mistakesState[lang].splice(index, 1);
        if (mistakesState[lang].length === 0) {
          delete mistakesState[lang];
        }
        await saveMistakes();
        refreshLanguageDropdowns();
      }
    });

    mistakesListBody.appendChild(tr);
  };

  if (selectedFilter === 'all') {
    Object.keys(mistakesState).forEach(lang => {
      mistakesState[lang].forEach((item, index) => {
        renderRow(lang, item, index);
      });
    });
  } else {
    if (mistakesState[selectedFilter]) {
      mistakesState[selectedFilter].forEach((item, index) => {
        renderRow(selectedFilter, item, index);
      });
    }
  }

  if (hasData) {
    mistakesEmptyState.classList.add('d-none');
    document.getElementById('mistakesTable').classList.remove('d-none');
  } else {
    mistakesEmptyState.classList.remove('d-none');
    document.getElementById('mistakesTable').classList.add('d-none');
  }
}

/* ==========================================================================
   Helper Functions
   ========================================================================== */
function escapeHTML(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/* ==========================================================================
   Custom Async Confirm Modal
   ========================================================================== */
function showCustomConfirm(title, message) {
  return new Promise((resolve) => {
    confirmTitle.innerHTML = `
      <svg width="24" height="24" fill="none" stroke="var(--danger)" stroke-width="2" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
      </svg>
      ${title}
    `;
    confirmMessage.textContent = message;
    customConfirmModal.classList.remove('d-none');

    const handleCancel = () => {
      cleanup();
      resolve(false);
    };

    const handleConfirm = () => {
      cleanup();
      resolve(true);
    };

    const cleanup = () => {
      customConfirmModal.classList.add('d-none');
      btnConfirmCancel.removeEventListener('click', handleCancel);
      btnConfirmYes.removeEventListener('click', handleConfirm);
    };

    btnConfirmCancel.addEventListener('click', handleCancel);
    btnConfirmYes.addEventListener('click', handleConfirm);
  });
}
