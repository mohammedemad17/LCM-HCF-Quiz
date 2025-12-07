
(function(){
  const questions = [
    { id: 1, text: "Find the LCM of 6 and 8.", choices: ["12","16","24","48"], answerIndex: 2, explanation: "6 = 2×3, 8 = 2^3 → LCM = 2^3×3 = 24." },
    { id: 2, text: "Find the HCF (GCD) of 18 and 24.", choices: ["3","6","9","12"], answerIndex: 1, explanation: "18 = 2×3^2, 24 = 2^3×3 → HCF = 2×3 = 6." },
    { id: 3, text: "LCM of 15 and 20 is:", choices: ["30","60","90","120"], answerIndex: 1, explanation: "15 = 3×5, 20 = 2^2×5 → LCM = 2^2×3×5 = 60." },
    { id: 4, text: "HCF of 54 and 36 is:", choices: ["6","9","12","18"], answerIndex: 3, explanation: "54 = 2×3^3, 36 = 2^2×3^2 → HCF = 2×3^2 = 18." },
    { id: 5, text: "Find the LCM of 9 and 12.", choices: ["18","24","36","72"], answerIndex: 2, explanation: "9 = 3^2, 12 = 2^2×3 → LCM = 2^2×3^2 = 36." },
    { id: 6, text: "Find the HCF of 42 and 70.", choices: ["7","14","21","28"], answerIndex: 1, explanation: "42 = 2×3×7, 70 = 2×5×7 → HCF = 2×7 = 14." },
    { id: 7, text: "LCM of 8 and 12 is:", choices: ["24","36","48","96"], answerIndex: 0, explanation: "8 = 2^3, 12 = 2^2×3 → LCM = 2^3×3 = 24." },
    { id: 8, text: "HCF of 40 and 56 is:", choices: ["4","8","16","24"], answerIndex: 1, explanation: "40 = 2^3×5, 56 = 2^3×7 → HCF = 2^3 = 8." }
  ];

  let order = [...Array(questions.length).keys()];
  let current = 0;
  let selections = new Array(questions.length).fill(null);
  let started = false;
  let endTime = null;
  let tickInterval = null;

  const configEl = document.getElementById('config');
  const quizEl = document.getElementById('quiz');
  const resultEl = document.getElementById('result');
  const shuffleEl = document.getElementById('shuffle');
  const minutesEl = document.getElementById('minutes');
  const startBtn = document.getElementById('startBtn');
  const progressEl = document.getElementById('progress');
  const timerEl = document.getElementById('timer');
  const questionTextEl = document.getElementById('questionText');
  const choicesEl = document.getElementById('choices');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const submitBtn = document.getElementById('submitBtn');
  const scoreTextEl = document.getElementById('scoreText');
  const reviewEl = document.getElementById('review');
  const restartBtn = document.getElementById('restartBtn');
  const downloadBtn = document.getElementById('downloadBtn');

  document.addEventListener('keydown', (e) => { if (!started) return; if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') prev(); });
  startBtn.addEventListener('click', start);
  prevBtn.addEventListener('click', prev);
  nextBtn.addEventListener('click', next);
  submitBtn.addEventListener('click', submit);
  restartBtn.addEventListener('click', () => { clearInterval(tickInterval); started = false; selections = new Array(questions.length).fill(null); order = [...Array(questions.length).keys()]; current = 0; endTime = null; configEl.classList.remove('hidden'); quizEl.classList.add('hidden'); resultEl.classList.add('hidden'); });

  function start(){
    if (shuffleEl.checked) order = shuffle([...order]);
    current = 0; selections = new Array(questions.length).fill(null); started = true;
    const minutes = Math.max(0, parseInt(minutesEl.value || '0', 10));
    if (minutes > 0) { endTime = new Date(Date.now() + minutes * 60000); tickInterval = setInterval(tick, 250); }
    else { endTime = null; timerEl.textContent = 'No time limit'; }
    configEl.classList.add('hidden'); quizEl.classList.remove('hidden'); resultEl.classList.add('hidden'); render();
  }

  function tick(){ const remainingMs = Math.max(0, endTime - new Date()); const mm = Math.floor(remainingMs / 60000); const ss = Math.floor((remainingMs % 60000) / 1000); timerEl.textContent = `${String(mm).padStart(2,'0')}:${String(ss).padStart(2,'0')}`; if (remainingMs <= 0) { clearInterval(tickInterval); submit(); } }

  function render(){ const qIndex = order[current]; const q = questions[qIndex]; progressEl.textContent = `Question ${current+1} / ${questions.length}`; questionTextEl.textContent = q.text; choicesEl.innerHTML = ''; q.choices.forEach((c,i)=>{ const li = document.createElement('li'); li.className = 'choice'; const id = `choice-${q.id}-${i}`; li.innerHTML = `
<input type="radio" name="q${q.id}" id="${id}" ${selections[qIndex]===i?'checked':''} />
<label for="${id}">${escapeHtml(c)}</label>`; li.addEventListener('click', ()=>{ selections[qIndex] = i; render(); }); choicesEl.appendChild(li); }); prevBtn.disabled = current === 0; nextBtn.disabled = current === questions.length - 1; }

  function prev(){ if (current > 0) { current--; render(); } }
  function next(){ if (current < questions.length - 1) { current++; render(); } }

  function submit(){ const details = []; let correct = 0; for (let i=0; i<questions.length; i++){ const q = questions[i]; const selected = selections[i]; const isCorrect = selected === q.answerIndex; if (isCorrect) correct++; details.push({ id:q.id, question:q.text, selected:selected!=null? q.choices[selected]:null, correct:q.choices[q.answerIndex], isCorrect, explanation:q.explanation }); } scoreTextEl.textContent = `You scored ${correct}/${questions.length}`; reviewEl.innerHTML = ''; details.forEach((d,idx)=>{ const div = document.createElement('div'); div.className = 'review-item'; div.innerHTML = `<h3>Q${idx+1}: ${escapeHtml(d.question)}</h3><p class="meta">Your answer: ${d.selected ? escapeHtml(d.selected) : '<em>None</em>'}</p><p class="meta">Correct answer: <strong>${escapeHtml(d.correct)}</strong></p><p>${escapeHtml(d.explanation)}</p>`; reviewEl.appendChild(div); }); const csvRows = [['Question','Your Answer','Correct Answer','Correct?','Explanation']]; details.forEach(d=>{ csvRows.push([d.question, d.selected ?? '', d.correct, d.isCorrect ? 'Yes' : 'No', d.explanation]); }); const csv = csvRows.map(r=> r.map(escapeCsv).join(',')).join('
'); downloadBtn.onclick = () => { const blob = new Blob([csv], {type:'text/csv'}); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'lcm-hcf-results.csv'; a.click(); URL.revokeObjectURL(url); }; started = false; clearInterval(tickInterval); quizEl.classList.add('hidden'); resultEl.classList.remove('hidden'); }

  function shuffle(arr){ for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }
  function escapeHtml(str){ return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;'); }
  function escapeCsv(str){ const s = String(str); if (s.includes('"') || s.includes(',') || s.includes('
')) { return '"' + s.replace(/"/g,'""') + '"'; } return s; }
})();
