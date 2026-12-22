(()=>{
const QUESTION_TYPES = ['matching', 'completion', 'judgement', 'choice'];

// Stable data labels for later per-type reporting. Explicit labels take precedence.
function tagQuestionTypes(part) {
  let section = '';
  for (const q of part.questions) {
    if (q.section) section = q.section;
    if (QUESTION_TYPES.includes(q.questionType)) continue;
    if (q.answerGroup || /choose (?:two|three|four|five|the correct letter)/i.test(section)) q.questionType = 'choice';
    else if (/TRUE[\s\S]*FALSE[\s\S]*NOT GIVEN|YES[\s\S]*NO[\s\S]*NOT GIVEN/i.test(section)) q.questionType = 'judgement';
    else if (/which (?:section|paragraph)|match each|correct ending|list of headings/i.test(section)) q.questionType = 'matching';
    else if (/complete|answer the questions|words? (?:only|and)|_{3,}/i.test(section + '\n' + q.text)) q.questionType = 'completion';
    else if (/^[A-D][.)]\s+/m.test(q.text)) q.questionType = 'choice';
    // Leave genuinely unclassified imports unset rather than polluting future statistics.
  }
  return part;
}

function scoresByType(part) {
  const scores = Object.fromEntries(QUESTION_TYPES.map(type => [type, {correct: 0, total: 0}]));
  for (const q of part.questions) {
    if (!scores[q.questionType]) continue;
    scores[q.questionType].total++;
    if (q.correct) scores[q.questionType].correct++;
  }
  return scores;
}


const canonical = value => String(value || '').normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ');

// Each distinct correct choice in a multi-answer group earns one mark.
function gradePart(part, answers) {
  tagQuestionTypes(part);
  const credited = new Map();
  part.questions.forEach((question, index) => {
    const answer = canonical(answers[part.id + '-' + index]);
    const matches = question.keys.some(key => canonical(key) === answer);
    if (!question.answerGroup) {
      question.correct = matches;
      return;
    }
    const used = credited.get(question.answerGroup) || new Set();
    question.correct = matches && !used.has(answer);
    if (question.correct) used.add(answer);
    credited.set(question.answerGroup, used);
  });
  part.scoresByType = scoresByType(part);
}

const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

function questionGroups(part) {
  const groups = [];
  part.questions.forEach((question, index) => {
    if (question.section || !groups.length) groups.push({section: question.section || '', indices: []});
    groups.at(-1).indices.push(index);
  });
  return groups;
}

function options(text) {
  return [...text.matchAll(/^([A-Z])[.)]\s+(.+)$/gm)].map(match => ({value: match[1], text: match[2], offset: match.index}));
}

function renderQuestions(part, {number, answer, readOnly, finished, matchingModes = {}}) {
  const disabled = readOnly ? ' disabled' : '';
  // Annotation offsets remain relative to the original question or section text.
  const text = (value, region, offset = 0) => '<span data-region="' + region + '" data-start="' + offset + '">' + escape(value) + '</span>';
  const flag = index => '<button type="button" class="flag" data-flag="' + index + '" aria-label="标记第 ' + number(index) + ' 题，稍后检查" aria-pressed="false">⚑</button>';
  const result = index => {
    const q = part.questions[index];
    if (!finished) return '';
    return '<div class="question-result ' + (q.correct ? 'good' : 'bad') + '">' + (q.correct ? '✓ 正确' : '× ' + (answer(index) ? '错误' : '未作答')) + ' · 参考答案 ' + escape(q.keys.join(' / ')) + (q.explanation?.evidence ? '<button type="button" data-review="' + index + '">查看原文与解析</button>' : q.explanation ? '<details><summary>查看解析</summary><p>' + escape(q.explanation.text || q.explanation) + '</p></details>' : '') + '</div>';
  };
  const answerTip = index => finished ? ' title="参考答案：' + escape(part.questions[index].keys.join(' / ')) + '" data-correct-answer="' + escape(part.questions[index].keys.join(' / ')) + '"' : '';
  const input = index => '<input' + answerTip(index) + ' class="inline-answer" id="answer-' + index + '" data-answer="' + index + '" data-target="' + index + '" value="' + escape(answer(index)) + '" placeholder="' + number(index) + '" aria-label="第 ' + number(index) + ' 题答案" autocomplete="off"' + (readOnly ? ' readonly' : '') + '>';
  const select = (index, choices) => '<select' + answerTip(index) + ' class="drop-answer" id="answer-' + index + '" data-answer="' + index + '" data-target="' + index + '" aria-label="第 ' + number(index) + ' 题答案"' + disabled + '><option value="">' + number(index) + ' · 拖入或选择</option>' + choices.map(c => '<option value="' + escape(c.value) + '"' + (answer(index) === c.value ? ' selected' : '') + '>' + escape(c.value + '  ' + c.text) + '</option>').join('') + '</select>';
  const bank = (choices, group) => '<div class="choice-bank" data-bank="' + group + '"><small>将选项拖入空格；已填答案可以拖到其他空格，或拖回这里。也可点选选项后点空格。</small>' + choices.map(c => '<button type="button" class="choice-chip" draggable="' + !readOnly + '" data-chip="' + escape(c.value) + '" data-group="' + group + '" aria-pressed="false"' + disabled + '><b>' + escape(c.value) + '</b> ' + escape(c.text) + '</button>').join('') + '</div>';
  const rowTitle = index => '<div class="question-title"><b>' + number(index) + '</b>' + text(part.questions[index].text.replace(/\s*_{3,}\s*$/, ''), 'q' + index) + flag(index) + '</div>';

  return questionGroups(part).map((group, groupIndex) => {
    const first = group.indices[0], section = group.section, choices = options(section);
    const allQuestions = group.indices.map(i => part.questions[i]);
    const isMulti = allQuestions.every(q => q.answerGroup && q.answerGroup === allQuestions[0].answerGroup);
    const isCloze = !isMulti && group.indices.every(i => new RegExp('\\b' + number(i) + '\\s*_{3,}').test(section));
    let html = '<section class="question-group" data-reusable="' + (/more than once|multiple times|repeatedly|Which section/i.test(section) && !/only once|not.*more than once/i.test(section)) + '" data-question-group="' + groupIndex + '">';
    const table = allQuestions[0].table;
    if (part.headings?.length && /heading/i.test(section)) {
      html += '<div class="instructions">' + text(section, 'section-' + first) + '</div>';
      html += group.indices.map(i => '<div class="q matching-row" id="q' + i + '">' + rowTitle(i) + select(i, part.headings) + result(i) + '</div>').join('') + bank(part.headings, groupIndex);
    } else if (table) {
      html += '<div class="instructions">' + text(section, 'section-' + first) + '</div><div class="completion-table-wrap"><table class="completion-table"><thead><tr>' + table.columns.map(c => '<th scope="col">' + escape(c) + '</th>').join('') + '</tr></thead><tbody>';
      html += table.rows.map((row, r) => '<tr>' + row.map((cell, c) => {
        const region = 'table-' + first + '-' + r + '-' + c;
        let cursor = 0, contents = '';
        for (const match of cell.matchAll(/(\d+)\s*_{3,}/g)) {
          const index = group.indices.find(i => number(i) === Number(match[1]));
          if (index === undefined) continue;
          contents += text(cell.slice(cursor, match.index), region, cursor) + '<span class="inline-slot" id="q' + index + '">' + input(index) + flag(index) + '</span>';
          cursor = match.index + match[0].length;
        }
        return '<td>' + contents + text(cell.slice(cursor), region, cursor) + '</td>';
      }).join('') + '</tr>').join('');
      html += '</tbody></table></div>' + group.indices.map(i => finished ? '<div><b>Question ' + number(i) + '</b>' + result(i) + '</div>' : '').join('');
    } else if (isCloze) {
      let cursor = 0, body = '';
      const choicesAt = choices.length ? choices[0].offset : section.length;
      const source = section.slice(0, choicesAt);
      for (const match of source.matchAll(/(\d+)\s*_{3,}/g)) {
        const index = group.indices.find(i => number(i) === Number(match[1]));
        if (index === undefined) continue;
        body += text(source.slice(cursor, match.index), 'section-' + first, cursor);
        body += '<span class="inline-slot" id="q' + index + '">' + (choices.length ? select(index, choices) : input(index)) + flag(index) + '</span>';
        cursor = match.index + match[0].length;
      }
      body += text(source.slice(cursor), 'section-' + first, cursor);
      html += '<div class="cloze-body">' + body + '</div>' + (choices.length ? bank(choices, groupIndex) : '');
      html += group.indices.map(i => finished ? '<div><b>Question ' + number(i) + '</b>' + result(i) + '</div>' : '').join('');
    } else if (isMulti && choices.length) {
      const end = choices[0].offset;
      html += '<div class="instructions multi-stem">' + text(section.slice(0, end), 'section-' + first) + flag(first).replace('data-flag=', 'data-flag-group="' + group.indices.join(',') + '" data-flag=') + group.indices.map(i => '<span id="q' + i + '"></span>').join('') + '</div>';
      html += '<fieldset class="multiple-choice"><legend>选择 ' + group.indices.length + ' 项</legend>';
      const selected = new Set(group.indices.map(answer));
      html += choices.map(c => '<label class="option"><input type="checkbox" data-multi="' + groupIndex + '" value="' + c.value + '"' + (selected.has(c.value) ? ' checked' : '') + disabled + '><span>' + text(c.value + '. ' + c.text, 'section-' + first, c.offset) + '</span></label>').join('') + '</fieldset>';
      if (finished) {
        const correct = allQuestions.filter(q => q.correct).length;
        const keys = [...new Set(allQuestions.flatMap(q => q.keys))];
        const explanations = [...new Set(allQuestions.map(q => typeof q.explanation === 'string' ? q.explanation.trim() : '').filter(Boolean))];
        html += '<div class="question-result group-result ' + (correct === group.indices.length ? 'good' : 'bad') + '"><b>Questions ' + number(first) + '–' + number(group.indices.at(-1)) + '</b><p>本组得分 ' + correct + ' / ' + group.indices.length + ' · 参考答案 ' + escape(keys.join(' / ')) + '</p>' + (explanations.length ? '<details><summary>查看解析</summary>' + explanations.map(value => '<p>' + escape(value) + '</p>').join('') + '</details>' : '') + '</div>';
      }
        html += group.indices.map(result).join('');
    } else if (/Which section|Which paragraph|Match each|correct ending/i.test(section)) {
      const range = section.match(/\bA[–—-]([B-Z])/);
      const matchingChoices = choices.length ? choices : Array.from({length: range ? range[1].charCodeAt(0) - 64 : 7}, (_, i) => ({value: String.fromCharCode(65 + i), text: ''}));
      const sectionMatching = /Which section|Which paragraph/i.test(section);
      const sentenceCompletion = /correct ending/i.test(section);
      if (sentenceCompletion) html = html.replace('data-question-group=', 'data-pure-drag="true" data-question-group=');
      const mode = sectionMatching ? 'table' : sentenceCompletion ? 'drag' : matchingModes[first] || 'drag';
      const instructions = mode === 'drag' && choices.length ? section.slice(0, choices[0].offset).replace(/\s*Sentence endings\s*$/i, '') : section;
      html += '<div class="instructions">' + text(instructions, 'section-' + first) + '</div>' + (sectionMatching || sentenceCompletion ? '' : '<div class="matching-mode" role="group" aria-label="匹配题作答方式"><button data-mode="table" data-first="' + first + '" aria-pressed="' + (mode === 'table') + '">表格选择</button><button data-mode="drag" data-first="' + first + '" aria-pressed="' + (mode === 'drag') + '">拖拽匹配</button></div>');
      if (mode === 'table') {
        html += '<div class="match-table-wrap"><table class="match-table"><thead><tr><th scope="col">题目</th>' + matchingChoices.map(c => '<th scope="col">' + c.value + '</th>').join('') + '</tr></thead><tbody>';
        html += group.indices.map(i => '<tr id="q' + i + '"><th scope="row">' + rowTitle(i) + result(i) + '</th>' + matchingChoices.map(c => '<td><input type="radio" name="q-' + i + '" data-answer="' + i + '" value="' + c.value + '" aria-label="第 ' + number(i) + ' 题，选 ' + c.value + '"' + (answer(i) === c.value ? ' checked' : '') + disabled + '></td>').join('') + '</tr>').join('') + '</tbody></table></div>';
      } else {
        html += group.indices.map(i => '<div class="q matching-row" id="q' + i + '">' + rowTitle(i) + select(i, matchingChoices) + result(i) + '</div>').join('') + bank(matchingChoices, groupIndex);
      }
    } else {
      html += section ? '<div class="instructions">' + text(section, 'section-' + first) + '</div>' : '';
      const diagram = allQuestions[0].diagram;
      if (diagram && /^assets\/[a-z0-9-]+\.(png|jpg|svg)$/i.test(diagram.src)) html += '<figure class="question-diagram"><img src="' + escape(diagram.src) + '" alt="' + escape(diagram.alt) + '"></figure>';
      html += group.indices.map(i => {
        const q = part.questions[i], opts = options(q.text), isJudgement = /TRUE[\s\S]*FALSE[\s\S]*NOT GIVEN|YES[\s\S]*NO[\s\S]*NOT GIVEN/i.test(section);
        let body = '<div class="q" id="q' + i + '">';
        const stem = opts.length ? q.text.slice(0, opts[0].offset).trimEnd() : q.text;
        body += '<div class="question-title"><b>' + number(i) + '</b>' + text(stem, 'q' + i) + flag(i) + '</div>';
        const values = opts.length ? opts : isJudgement ? (/\bTRUE\b/.test(section) ? ['TRUE','FALSE','NOT GIVEN'] : ['YES','NO','NOT GIVEN']).map(v => ({value:v,text:v})) : [];
        if (values.length) {
          body += '<fieldset class="single-choice"><legend class="sr-only">第 ' + number(i) + ' 题</legend>' + values.map(c => '<label class="option"><input type="radio" name="q-' + i + '" data-answer="' + i + '" value="' + c.value + '"' + (answer(i) === c.value ? ' checked' : '') + disabled + '><span>' + (opts.length ? text(c.value + '. ' + c.text, 'q' + i, c.offset) : escape(c.text)) + '</span></label>').join('') + '</fieldset>';
        } else body += input(i);
        return body + result(i) + '</div>';
      }).join('');
    }
    return html + '</section>';
  }).join('');
}

function bindAnswerDrag(root, {readOnly, changeAnswer}) {
  document.querySelectorAll('.answer-tooltip').forEach(el => el.remove());
  const tip = document.createElement('div');
  tip.className = 'answer-tooltip'; tip.role = 'tooltip'; tip.hidden = true; root.append(tip);
  const showTip = event => {
    const el = event.target.closest('[data-correct-answer]');
    if (!el) return;
    tip.textContent = '参考答案：' + el.dataset.correctAnswer;
    tip.hidden = false;
    const rect = el.getBoundingClientRect();
    tip.style.left = Math.max(8, Math.min(rect.left, innerWidth - tip.offsetWidth - 8)) + 'px';
    tip.style.top = Math.max(8, rect.top - tip.offsetHeight - 6) + 'px';
  };
  root.addEventListener('pointerover', showTip);
  root.addEventListener('pointermove', showTip);
  root.addEventListener('focusin', showTip);
  for (const event of ['pointerout', 'focusout']) root.addEventListener(event, () => tip.hidden = true);
  let chosen = null;
  const groupOf = el => el.closest('[data-question-group]');
  const slots = [...root.querySelectorAll('select.drop-answer')].map(select => {
    const wrap = document.createElement('span');
    wrap.className = 'answer-slot'; wrap.dataset.target = select.dataset.answer;
    select.removeAttribute('data-target'); select.before(wrap); wrap.append(select);
    const token = document.createElement('button');
    token.type = 'button'; token.className = 'answer-token';
    const empty = document.createElement('button');
    empty.type = 'button'; empty.className = 'answer-token empty-drop';
    empty.textContent = select.options[0].textContent.replace('拖入或选择', '将选项拖到这里');
    empty.disabled = readOnly;
    const clear = document.createElement('button');
    clear.type = 'button'; clear.className = 'answer-clear'; clear.textContent = '×'; clear.title = '移回选择池';
    wrap.append(empty, token, clear);
    clear.onclick = () => { chosen = null; changeAnswer(Number(select.dataset.answer), ''); };
    return {select, wrap, token, clear, empty};
  });
  const choose = item => {
    chosen = item;
    root.querySelectorAll('[data-chip]').forEach(el => el.setAttribute('aria-pressed', String(item && el.dataset.chip === item.value && groupOf(el) === item.group)));
  };
  const refresh = () => {
    for (const {select, wrap, token, clear, empty} of slots) {
      const filled = !!select.value;
      const pureDrag = groupOf(select).dataset.pureDrag === 'true';
      select.hidden = filled || pureDrag; empty.hidden = filled || !pureDrag;
      token.hidden = !filled; clear.hidden = !filled || readOnly;
      token.textContent = select.selectedOptions[0]?.textContent || '';
      token.disabled = readOnly;
      wrap.classList.toggle('filled', filled);
      if (select.dataset.correctAnswer) { wrap.dataset.correctAnswer = select.dataset.correctAnswer; }
    }
    root.querySelectorAll('[data-bank]').forEach(bank => {
      const group = groupOf(bank);
      const used = new Set([...group.querySelectorAll('[data-answer]')].filter(c => c.type !== 'radio' || c.checked).map(c => c.value));
      bank.querySelectorAll('[data-chip]').forEach(chip => chip.hidden = group.dataset.reusable === 'false' && used.has(chip.dataset.chip));
    });
  };
  const place = (target, item) => {
    if (readOnly || !item || groupOf(target) !== item.group) return;
    if (target.hasAttribute('data-bank')) {
      if (item.source != null) changeAnswer(item.source, '');
    } else {
      const index = Number(target.dataset.target);
      if (index !== item.source) {
        if (item.source != null) changeAnswer(item.source, '');
        changeAnswer(index, item.value);
      }
    }
    choose(null); refresh();
  };
  const bindSource = (el, getItem) => {
    let start, ghost, moved = false;
    const cleanup = () => { ghost?.remove(); ghost = null; start = null; root.querySelectorAll('.drag-over').forEach(t => t.classList.remove('drag-over')); };
    el.draggable = false;
    el.onclick = event => { event.stopPropagation(); if (!readOnly && !moved) choose(getItem()); moved = false; };
    el.onpointerdown = event => {
      if (readOnly || event.button !== 0) return;
      event.preventDefault(); event.stopPropagation(); moved = false;
      start = {x:event.clientX, y:event.clientY, item:getItem()};
      el.setPointerCapture(event.pointerId);
    };
    el.onpointermove = event => {
      if (!start || (!moved && Math.hypot(event.clientX-start.x,event.clientY-start.y)<5)) return;
      moved = true;
      if (!ghost) { ghost=document.createElement('div'); ghost.className='drag-ghost'; ghost.textContent=el.textContent; document.body.append(ghost); }
      ghost.style.left=event.clientX+12+'px'; ghost.style.top=event.clientY+12+'px';
      root.querySelectorAll('.drag-over').forEach(t=>t.classList.remove('drag-over'));
      const target=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-target], [data-bank]');
      if (target && groupOf(target)===start.item.group) target.classList.add('drag-over');
      const rect=root.getBoundingClientRect();
      if(event.clientY<rect.top+45) root.scrollTop-=22;
      if(event.clientY>rect.bottom-45) root.scrollTop+=22;
    };
    el.onpointerup = event => {
      if (!start) return;
      const item=start.item;
      const target=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-target], [data-bank]');
      cleanup();
      if(el.hasPointerCapture(event.pointerId)) el.releasePointerCapture(event.pointerId);
      if(moved && target) place(target,item);
      else if(!moved) choose(item);
    };
    el.onpointercancel=()=>{cleanup();choose(null);};
    el.onlostpointercapture=cleanup;
  };
  root.querySelectorAll('[data-chip]').forEach(chip=>bindSource(chip,()=>({value:chip.dataset.chip,group:groupOf(chip)})));
  slots.forEach(({select,token})=>bindSource(token,()=>({value:select.value,source:Number(select.dataset.answer),group:groupOf(select)})));
  root.querySelectorAll('[data-target], [data-bank]').forEach(target=>{
    target.addEventListener('pointerdown',event=>{
      if(chosen && !event.target.closest('[data-chip], .answer-clear')) { event.preventDefault(); event.stopPropagation(); place(target,chosen); }
    },true);
    target.addEventListener('click',event=>{
      if(chosen && !event.target.closest('[data-chip], .answer-clear, .answer-token:not(.empty-drop)')) place(target,chosen);
    });
  });
  refresh();
  return refresh;
}

const $=id=>document.getElementById(id),app=$('app'),esc=escape,on=(id,fn)=>$(id).onclick=fn,partCategory=p=>p.category;
const current=window.lessonFiveParts.find(p=>p.id===new URLSearchParams(location.search).get('part'))||window.lessonFiveParts[0];
const storageKey='slay-5-'+current.id;
let timer,selection,partIndex=0,examView={notes:false,split:50,positions:{},modes:{},active:{}};
const task={parts:[current],title:'Lesson 5 · 阅读实战',work:{answers:{},notes:[],flags:{}},start:Date.now()/1000,finish:null,offset:0};
function toast(msg){$('toast').textContent=msg;setTimeout(()=>$('toast').textContent='',3000)}
try{Object.assign(task,JSON.parse(localStorage.getItem(storageKey)||'{}'))}catch{}
function dirty(){try{const {work,start,finish}=task;localStorage.setItem(storageKey,JSON.stringify({work,start,finish}))}catch{$('sync').textContent='保存失败';toast('浏览器无法保存进度')}}
document.title=current.label+' · Lesson 5 · Slay IELTS with Zoey';
function duration(seconds) {
  const n = Math.max(0, Math.floor(seconds));
  return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
}

function rememberPosition() {
  if (!$('passage-pane')) return;
  examView.positions[task.parts[partIndex].id] = [$('passage-pane').scrollTop, $('questions-pane').scrollTop];
}

function exam() {
  clearInterval(timer);
  selection = null;examView.explain=false;gradePart(task.parts[0],task.work.answers);
  document.body.classList.add('exam-mode');
  const part = task.parts[partIndex];
  const readOnly = Boolean(task.finish || task.teacher);
  const base = task.parts.slice(0, partIndex).reduce((n, p) => n + p.questions.length, 0);
  const number = index => part.questions[index].number || base + index + 1;
  const answer = index => task.work.answers[part.id + '-' + index] || '';
  const partLabel = (p, i) => p.title.match(/^Part \d+/)?.[0] || 'Part ' + (partCategory(p) === 'unknown' ? i + 1 : partCategory(p));
  const title = part.title.replace(/^Part \d+\s*[·.:：-]?\s*/, '');
  const questions = task.parts.flatMap(p => p.questions);
  const modes = examView.modes[part.id] ||= {};
  const questionHTML = renderQuestions(part, {number, answer, readOnly, finished: !!task.finish, matchingModes: modes});

  app.innerHTML = `
    <div class="exam-topbar">
      <div class="exam-brand"><b>Slay IELTS with Zoey</b><span>${esc(task.title)}</span></div>
      <span class="clock" id="clock" aria-label="作答时间"></span>
      <button id="back">第五课</button><button id="reset">重做</button><button id="explain">答案句与解析</button>
      ${readOnly ? '' : '<button id="submit" class="primary">交卷</button>'}
      <button id="toggle-notes" aria-expanded="${examView.notes}" aria-controls="notes-drawer">▤ Notes</button>
    </div>
    <div class="exam-body ${examView.notes ? 'with-notes' : ''}" id="exam-body">
      <div class="exam-center">
        <div class="part-banner"><strong>${esc(partLabel(part, partIndex))}</strong>
          <span>Read the text below and answer questions ${number(0)}–${number(part.questions.length - 1)}.</span>
          ${task.finish ? '<span class="review-score">答对 ' + questions.filter(q => q.correct).length + ' / ' + questions.length + ' · 用时 ' + duration(task.finish - task.start) + '</span>' : ''}
        </div>
        <div class="exam-columns" id="exam-columns" style="--reading-width:${examView.split}%">
          <article class="exam-pane" id="passage-pane" aria-label="阅读原文"><h2>${esc(title)}</h2><div class="reading" id="passage-text"></div></article>
          <div id="splitter" class="splitter" role="separator" tabindex="0" aria-label="调整原文与题目栏宽度" aria-orientation="vertical" aria-valuemin="28" aria-valuemax="72" aria-valuenow="${examView.split}"><span>↔</span></div>
          <article class="exam-pane" id="questions-pane" aria-label="题目">${questionHTML}</article>
        </div>
      </div>
      <aside class="notes-drawer" id="notes-drawer" ${examView.notes ? '' : 'hidden'} aria-label="笔记侧栏">
        <div class="drawer-heading"><h2>Notes</h2><button id="close-notes" aria-label="关闭笔记">×</button></div>
        <div id="notes"></div>
      </aside>
    </div>
    <footer class="exam-footer"><nav id="part-nav" aria-label="Part 和题号导航"></nav><div class="exam-foot-actions"><small id="sync">${readOnly ? '本机保存' : '本机保存'}</small><button id="previous-question" aria-label="上一题">←</button><button id="next-question" aria-label="下一题">→</button></div></footer>
    <div id="tools" class="annotation-tools" hidden><button id="highlight" aria-label="高亮所选文字">Highlight</button><button id="note">Note</button><button id="remove-highlight">取消高亮</button></div>`;

  function regionText(p, region) {
    if (region === 'passage') return p.passage;
    const cell = region.match(/^table-(\d+)-(\d+)-(\d+)$/);
    if (cell) return p.questions[Number(cell[1])]?.table?.rows[Number(cell[2])]?.[Number(cell[3])] || ''; 
    if (/^q\d+$/.test(region)) return p.questions[Number(region.slice(1))]?.text || '';
    if (/^section-\d+$/.test(region)) return p.questions[Number(region.slice(8))]?.section || '';
    return '';
  }

  // Keep source offsets stable while removing duplicate document titles from display.
  let offset = 0;
  const passage = $('passage-text');
  const visibleChunks = part.passage.split(/\n\n/).map(s => s.trim()).filter(s => s && !/^Reading Passage \d+$/i.test(s) && s.toLowerCase() !== title.toLowerCase());
  // A short introduction immediately before labelled paragraph A is a standfirst.
  // Keep its original passage offsets so existing highlights and notes still align.
  const subtitle = part.subtitle?.trim() || (visibleChunks[0]?.length <= 500 && /^(?:A|\(A\))\s+/.test(visibleChunks[1] || '') ? visibleChunks[0] : '');
  let firstVisible = true;
  for (const chunk of part.passage.split(/(\n\n)/)) {
    const value = chunk.trim();
    if (value && !/^Reading Passage \d+$/i.test(value) && value.toLowerCase() !== title.toLowerCase()) {
      const paragraph = document.createElement('p');
      if (firstVisible && value === subtitle) paragraph.className = 'passage-subtitle';
      firstVisible = false;
      const span = document.createElement('span');
      span.dataset.region = 'passage';
      span.dataset.start = String(offset);
      span.textContent = chunk;
      paragraph.append(span);
      passage.append(paragraph);
    }
    offset += chunk.length;
  }

  let activeEvidence = null;
  function paintMarks() {
    function appendText(parent, value, region) {
      if (!region.startsWith('section-')) { parent.append(value); return; }
      const pattern = /ONE WORD AND\/OR A NUMBER|ONE WORD ONLY|NO MORE THAN [A-Z ]+ WORDS|\bTRUE\b|\bFALSE\b|NOT GIVEN|^\d{4}(?:[–-]\d{4})?$|^Katherine Mansfield's adult years$|^Winners and losers$/gm;
      let cursor = 0;
      for (const match of value.matchAll(pattern)) {
        parent.append(value.slice(cursor, match.index));
        const strong = document.createElement('strong'); strong.textContent = match[0]; parent.append(strong);
        cursor = match.index + match[0].length;
      }
      parent.append(value.slice(cursor));
    }
    document.querySelectorAll('[data-region]').forEach(element => {
      element.dataset.length ||= String(element.textContent.length);
      const start = Number(element.dataset.start || 0);
      const end = start + Number(element.dataset.length);
      const text = regionText(part, element.dataset.region);
      const ranges = task.work.notes.filter(n => n.part === part.id && n.region === element.dataset.region && Number.isInteger(n.a) && Number.isInteger(n.b) && n.a < end && n.b > start);
      if (activeEvidence && element.dataset.region === 'passage' && activeEvidence.a < end && activeEvidence.b > start) ranges.push({...activeEvidence, evidence:true});
      const cuts = [...new Set([start, end, ...ranges.flatMap(n => [Math.max(start, n.a), Math.min(end, n.b)])])].sort((a, b) => a - b);
      element.replaceChildren();
      for (let i = 1; i < cuts.length; i++) {
        const a = cuts[i - 1], b = cuts[i];
        const covering = ranges.filter(n => n.a <= a && n.b >= b);
        if (!covering.length) { appendText(element, text.slice(a, b), element.dataset.region); continue; }
        const colors = new Set(covering.map(n => n.color === 'yellow' ? 'yellow' : 'pink'));
        const mark = document.createElement('mark');
        const highlightCount = covering.filter(n => n.kind !== 'note' && !n.text).length;
        mark.className = highlightCount > 1 || colors.has('yellow') ? 'mark-yellow' : 'mark-pink';
        if (covering.some(n => n.evidence)) mark.classList.add('answer-evidence');
        mark.textContent = text.slice(a, b);
        element.append(mark);
      }
    });
  }

  function toggleNotes(open) {
    examView.notes = open;
    $('notes-drawer').hidden = !open;
    $('exam-body').classList.toggle('with-notes', open);
    $('toggle-notes').setAttribute('aria-expanded', String(open));
  }

  function renderNotes(focusId) {
    const entries = task.work.notes.filter(n => n.kind === 'note' || n.text);
    $('notes').innerHTML = entries.length ? '' : '<p class="notes-empty">选中文字后点 Note，在这里记录想法。</p>';
    for (const note of entries) {
      const notePart = task.parts.find(p => p.id === note.part);
      if (!notePart) continue;
      const card = document.createElement('div');
      card.className = 'note-card';
      const heading = document.createElement('b');
      heading.textContent = partLabel(notePart, task.parts.indexOf(notePart));
      const quote = document.createElement('blockquote');
      quote.textContent = regionText(notePart, note.region).slice(note.a, note.b);
      const textarea = document.createElement('textarea');
      textarea.value = note.text || '';
      textarea.placeholder = 'Record ideas';
      textarea.setAttribute('aria-label', '编辑笔记');
      textarea.readOnly = false;
      textarea.oninput = () => { note.text = textarea.value; dirty(); };
      card.append(heading, quote, textarea);
      {
        const remove = document.createElement('button');
        remove.textContent = 'Delete';
        remove.onclick = () => { task.work.notes = task.work.notes.filter(n => n.id !== note.id); paintMarks(); renderNotes(); dirty(); };
        card.append(remove);
      }
      $('notes').append(card);
      if (note.id === focusId) textarea.focus();
    }
  }

  function navigation() {
    $('part-nav').innerHTML = task.parts.map((p, i) => {
      const active = i === partIndex;
      const count = p.questions.filter((_, j) => String(task.work.answers[p.id + '-' + j] || '').trim()).length;
      const preceding = task.parts.slice(0, i).reduce((n, p) => n + p.questions.length, 0);
      return '<div class="part-navigation ' + (active ? 'current-part' : '') + '"><button data-part="' + i + '" aria-current="' + (active ? 'page' : 'false') + '">' + esc(partLabel(p, i)) + '</button>' + (active ? '<div class="question-nav">' + p.questions.map((q, j) => {
        const key = p.id + '-' + j;
        const flags = task.work.flags[key];
        return '<button data-jump="' + j + '" class="' + (task.finish ? (q.correct ? 'review-correct ' : 'review-wrong ') : task.work.answers[key] ? 'answered ' : '') + (flags ? 'flagged ' : '') + ((examView.active[p.id] || 0) === j ? 'current-question' : '') + '" aria-label="第 ' + (q.number || preceding + j + 1) + ' 题' + (task.finish ? (q.correct ? '，正确' : '，错误或未作答') : '') + (flags ? '，已标记' : '') + '">' + (q.number || preceding + j + 1) + '</button>';
      }).join('') + '</div>' : '<span>' + count + ' of ' + p.questions.length + '</span>') + '</div>';
    }).join('');
    document.querySelectorAll('[data-part]').forEach(button => button.onclick = () => {
      const next = Number(button.dataset.part);
      if (next === partIndex) return;
      rememberPosition(); partIndex = next; exam();
    });
    document.querySelectorAll('[data-jump]').forEach(button => button.onclick = () => jump(Number(button.dataset.jump)));
    document.querySelectorAll('[data-flag]').forEach(button => button.setAttribute('aria-pressed', String(Boolean(task.work.flags[part.id + '-' + button.dataset.flag]))));
  }

  function jump(index) {
    examView.active[part.id] = index;
    const element = $('q' + index);
    const pane = $('questions-pane');
    if (element) pane.scrollTop += element.getBoundingClientRect().top - pane.getBoundingClientRect().top - 18;
    const control = document.querySelector('[data-answer="' + index + '"]') || element;
    control?.focus({preventScroll: true});
    navigation();
    showReview(index);
  }

  const review = document.createElement('aside');
  review.id = 'answer-review'; review.hidden = true;
  review.setAttribute('role', 'dialog'); review.setAttribute('aria-modal', 'false');
  review.setAttribute('aria-labelledby', 'review-title'); $('exam-columns').append(review);
  function closeReview() { examView.explain=false;$('explain').textContent='答案句与解析'; review.hidden = true; activeEvidence = null; paintMarks(); }
  document.onkeydown = event => { if (event.key === 'Escape' && review.isConnected && !review.hidden) { closeReview(); document.querySelector('[data-jump="' + examView.active[part.id] + '"]')?.focus(); } };
  function showReview(index) {
    if (!task.finish && !examView.explain) return;
    gradePart(part,task.work.answers);
    $('explain').textContent='收起解析';
    const q = part.questions[index], info = q.explanation;
    if (!info?.evidence) { closeReview(); return; }
    const {a,b} = info.evidence;
    if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b <= a || b > part.passage.length) { closeReview(); return; }
    activeEvidence = {a,b}; paintMarks();
    const mark = document.querySelector('.answer-evidence'), passagePane = $('passage-pane');
    if (mark) passagePane.scrollTop += mark.getBoundingClientRect().top - passagePane.getBoundingClientRect().top - passagePane.clientHeight / 3;
    review.innerHTML = '<header><h2 id="review-title">Question ' + number(index) + ' · 答案解析</h2><button aria-label="关闭解析" id="close-review">×</button></header><div class="review-body"><p class="' + (q.correct ? 'good' : 'bad') + '">' + (q.correct ? '✓ 正确' : '× 错误或未作答') + '</p><p>你的答案：' + esc(answer(index) || '未作答') + '<br>参考答案：' + esc(q.keys.join(' / ')) + (q.answerGroup ? '（本组选两项，顺序不限）' : '') + '</p><p>' + esc(info.text) + '</p><details open><summary>' + (q.keys[0]==='NOT GIVEN'?'相关原文（缺少题干信息）':'定位原句') + ' · 段落 ' + esc(info.evidence.paragraph) + '</summary><blockquote>' + esc(part.passage.slice(a,b)) + '</blockquote></details></div>';
    if(!task.finish)review.querySelector('.review-body p').remove();
    const link=document.createElement('a');link.href=part.source;link.target='_blank';link.rel='noopener';link.textContent='查看英文解析来源 ↗';review.querySelector('.review-body').append(link);
    review.hidden = false; review.querySelector('.review-body').scrollTop = 0;
    $('close-review').onclick = closeReview;
  }
  $('questions-pane').addEventListener('click', event => {
    if (!task.finish && !examView.explain) return;
    const button = event.target.closest('[data-review]');
    if (button) { jump(Number(button.dataset.review)); return; }
    const row = event.target.closest('[id^="q"]');
    if (row && /^q\d+$/.test(row.id)) { examView.active[part.id] = Number(row.id.slice(1)); navigation(); showReview(Number(row.id.slice(1))); }
  });
  if (task.finish) {
    part.questions.forEach((q,index) => {
      document.querySelectorAll('[data-answer="' + index + '"]').forEach(el => el.classList.add(q.correct ? 'review-correct' : 'review-wrong'));
      const row = $('q' + index); row?.classList.add(q.correct ? 'review-correct-row' : 'review-wrong-row');
    });
    document.querySelectorAll('[data-multi]').forEach(control => {
      if (!control.checked) return;
      const group = questionGroups(part)[Number(control.dataset.multi)];
      const correct = group.indices.some(i => part.questions[i].keys.includes(control.value));
      control.closest('.option')?.classList.add(correct ? 'review-correct' : 'review-wrong');
    });
  }

  function changeAnswer(index, value) {
    if (readOnly) return;
    const groupEl = document.querySelector('[data-answer="' + index + '"]')?.closest('[data-question-group]');
    if (value && groupEl?.dataset.reusable === 'false' && groupEl.querySelector('.drop-answer, .matching-mode')) {
      for (const other of questionGroups(part)[Number(groupEl.dataset.questionGroup)].indices) {
        if (other !== index && task.work.answers[part.id + '-' + other] === value) changeAnswer(other, '');
      }
    }
    task.work.answers[part.id + '-' + index] = value;
    examView.active[part.id] = index;
    document.querySelectorAll('[data-answer="' + index + '"]').forEach(control => {
      if (control.type === 'radio') control.checked = control.value === value;
      else control.value = value;
    });
    refreshDrag();
    if(!review.hidden)showReview(index);
    navigation();
    dirty();
  }

  document.querySelectorAll('[data-answer]').forEach(control => {
    control.addEventListener(control.tagName === 'INPUT' && control.type !== 'radio' ? 'input' : 'change', () => changeAnswer(Number(control.dataset.answer), control.value));
    control.addEventListener('focus', () => { examView.active[part.id] = Number(control.dataset.answer); navigation(); });
  });
  document.querySelectorAll('[data-flag]').forEach(button => button.onclick = () => {
    if (readOnly) return;
    const key = part.id + '-' + button.dataset.flag;
    const indices = button.dataset.flagGroup ? button.dataset.flagGroup.split(',') : [button.dataset.flag];
    const value = !task.work.flags[key];
    indices.forEach(i => task.work.flags[part.id + '-' + i] = value); navigation(); dirty();
  });
  document.querySelectorAll('[data-multi]').forEach(control => control.onchange = () => {
    const group = questionGroups(part)[Number(control.dataset.multi)];
    const checked = [...document.querySelectorAll('[data-multi="' + control.dataset.multi + '"]:checked')];
    if (checked.length > group.indices.length) { control.checked = false; toast('本组最多选择 ' + group.indices.length + ' 项'); return; }
    group.indices.forEach((index, i) => {
      const value = checked[i]?.value || '';
      changeAnswer(index, value);
      const label = document.querySelector('[data-multi-value="' + index + '"]'); if (label) label.textContent = value || '—';
    });
  });
  document.querySelectorAll('[data-mode]').forEach(button => button.onclick = () => {
    rememberPosition(); modes[button.dataset.first] = button.dataset.mode; exam();
  });

  const refreshDrag = bindAnswerDrag(document.querySelector('#questions-pane'), {readOnly, changeAnswer});

  function setSplit(value) {
    examView.split = Math.max(28, Math.min(72, value));
    $('exam-columns').style.setProperty('--reading-width', examView.split + '%');
    $('splitter').setAttribute('aria-valuenow', String(Math.round(examView.split)));
  }
  $('splitter').onpointerdown = event => { event.preventDefault(); $('splitter').setPointerCapture(event.pointerId); };
  $('splitter').onpointermove = event => {
    if (!$('splitter').hasPointerCapture(event.pointerId)) return;
    const rect = $('exam-columns').getBoundingClientRect();
    setSplit((event.clientX - rect.left) / rect.width * 100);
  };
  $('splitter').onpointerup = event => { if ($('splitter').hasPointerCapture(event.pointerId)) $('splitter').releasePointerCapture(event.pointerId); };
  $('splitter').onkeydown = event => {
    if (!['ArrowLeft','ArrowRight','Home'].includes(event.key)) return;
    event.preventDefault(); setSplit(event.key === 'Home' ? 50 : examView.split + (event.key === 'ArrowLeft' ? -2 : 2));
  };

  function pickSelection() {
    const sel = getSelection();
    if (!sel.rangeCount || sel.isCollapsed) { $('tools').hidden = true; return; }
    const range = sel.getRangeAt(0);
    const start = range.startContainer.parentElement.closest('[data-region]');
    const end = range.endContainer.parentElement.closest('[data-region]');
    if (!start || !end || start.dataset.region !== end.dataset.region) return;
    const prefix = document.createRange(); prefix.selectNodeContents(start); prefix.setEnd(range.startContainer, range.startOffset);
    const suffix = document.createRange(); suffix.selectNodeContents(end); suffix.setEnd(range.endContainer, range.endOffset);
    selection = {part: part.id, region: start.dataset.region, a: Number(start.dataset.start || 0) + prefix.toString().length, b: Number(end.dataset.start || 0) + suffix.toString().length};
    const rect = range.getBoundingClientRect();
    $('tools').style.left = Math.max(8, Math.min(innerWidth - 310, rect.left)) + 'px';
    $('tools').style.top = Math.max(8, rect.top - 44) + 'px';
    $('tools').hidden = false;
  }
  $('exam-columns').onpointerup = () => setTimeout(pickSelection, 0);
  $('exam-columns').onkeyup = pickSelection;
  $('tools').onpointerdown = event => event.preventDefault();
  function annotate(color, kind) {
    if (!selection) return;
    const note = {...selection, id: crypto.randomUUID(), color, kind, text: ''};
    task.work.notes.push(note); selection = null; $('tools').hidden = true; getSelection().removeAllRanges();
    paintMarks(); dirty();
    if (kind === 'note') { toggleNotes(true); renderNotes(note.id); }
  }
  on('highlight', () => annotate('pink', 'highlight'));

  on('note', () => annotate('pink', 'note'));
  on('remove-highlight', () => {
    if (!selection) return;
    const range = selection;
    task.work.notes = task.work.notes.filter(n => n.part !== part.id || n.region !== range.region || n.b <= range.a || n.a >= range.b || n.kind === 'note' || n.text);
    $('tools').hidden = true; getSelection().removeAllRanges(); paintMarks(); dirty();
  });
  on('toggle-notes', () => toggleNotes(!examView.notes));
  on('close-notes', () => toggleNotes(false));
  on('back', () => location.href='./index.html#lesson-5');
  on('reset',()=>{if(confirm('清除本篇作答和标记并重新计时？高亮和笔记将保留。')){
    task.work.answers={}; task.work.flags={};task.start=Date.now()/1000; task.finish=null;examView.active={};examView.positions={};dirty();exam();
  }});
  on('explain',()=>{if(!review.hidden)closeReview();else{examView.explain=true;jump(examView.active[part.id]||0)}});

  if (!readOnly) on('submit', async () => {
    if (!confirm('交卷后将保存逐题对错，确定提交？')) return;
    rememberPosition();task.finish=Date.now()/1000;dirty();exam();
  });
  for (const [id, step] of [['previous-question', -1], ['next-question', 1]]) {
    on(id, () => {
      const next = (examView.active[part.id] || 0) + step;
      if (next >= 0 && next < part.questions.length) { jump(next); return; }
      const nextPart = partIndex + step;
      if (nextPart < 0 || nextPart >= task.parts.length) return;
      rememberPosition(); partIndex = nextPart; exam(); jump(step > 0 ? 0 : task.parts[partIndex].questions.length - 1);
    });
  }

  function tick() {
    if (!$('clock')) return;
    const now = Date.now() / 1000 + task.offset;
    $('clock').textContent = task.finish ? '已交卷' : task.deadline ? '剩余 ' + duration(task.deadline - now) : '用时 ' + duration(now - task.start);
  }
  paintMarks(); renderNotes(); navigation(); tick(); timer = setInterval(tick, 1000);
  const position = examView.positions[part.id] || [0, 0];
  $('passage-pane').scrollTop = position[0]; $('questions-pane').scrollTop = position[1];
}


exam();})();
