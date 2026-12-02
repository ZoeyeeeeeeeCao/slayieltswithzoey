{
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
    return '<div data-result-index="' + index + '" class="question-result ' + (q.correct ? 'good' : 'bad') + '">' + (q.correct ? '✓ 正确' : '× ' + (answer(index) ? '错误' : '未作答')) + ' · 参考答案 ' + escape(q.keys.join(' / ')) + (q.explanation ? '<details><summary>查看解析</summary><p>' + escape(q.explanation) + '</p></details>' : '') + '</div>';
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
    if (table) {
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
        const explanations = [...new Set(allQuestions.map(q => q.explanation?.trim()).filter(Boolean))];
        html += '<div data-result-index="' + first + '" class="question-result group-result ' + (correct === group.indices.length ? 'good' : 'bad') + '"><b>Questions ' + number(first) + '–' + number(group.indices.at(-1)) + '</b><p>本组得分 ' + correct + ' / ' + group.indices.length + ' · 参考答案 ' + escape(keys.join(' / ')) + '</p>' + (explanations.length ? '<details><summary>查看解析</summary>' + explanations.map(value => '<p>' + escape(value) + '</p>').join('') + '</details>' : '') + '</div>';
      }
    } else if (/list of headings/i.test(section)) {
      const headings = part.headings;
      html += '<div class="instructions">' + text(section, 'section-' + first) + '</div>';
      html += bank(headings, groupIndex);
      html += group.indices.map(i => '<div class="q matching-row" id="q' + i + '">' + rowTitle(i) + select(i, headings) + result(i) + '</div>').join('');
    } else if (/Which section|Match each|correct ending/i.test(section)) {
      const range = section.match(/\bA[–—-]([B-Z])/);
      const matchingChoices = choices.length ? choices : Array.from({length: range ? range[1].charCodeAt(0) - 64 : 7}, (_, i) => ({value: String.fromCharCode(65 + i), text: ''}));
      const sectionMatching = /Which section|Which paragraph/i.test(section);
      const sentenceCompletion = /correct ending/i.test(section);
      if (sentenceCompletion) html = html.replace('data-question-group=', 'data-pure-drag="true" data-question-group=');
      const mode = sectionMatching ? 'table' : sentenceCompletion ? 'drag' : matchingModes[first] || 'table';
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
      const scrollPane=root.closest('.exam-pane') || root;
      const rect=scrollPane.getBoundingClientRect();
      if(event.clientY<rect.top+45) scrollPane.scrollTop-=22;
      if(event.clientY>rect.bottom-45) scrollPane.scrollTop+=22;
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

const $=id=>document.getElementById(id), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const part={"id":"law","title":"The Importance of Law","headings":[{"value":"i","text":"Different areas of professional expertise"},{"value":"ii","text":"Reasons why it is unfair to criticise lawyers"},{"value":"iii","text":"The disadvantages of the legal system"},{"value":"iv","text":"The law applies throughout our lives"},{"value":"v","text":"The law has affected historical events"},{"value":"vi","text":"A negative regard for lawyers"},{"value":"vii","text":"The public’s increasing ability to influence the law"},{"value":"viii","text":"Growth in laws"}],"paragraphs":[{"label":"A","text":"The law influences all of us virtually all the time. It governs almost all aspects of our behaviour, and even what happens to us when we are no longer alive. It affects us from the embryo onwards. It governs the air we breathe, the food and drink we consume, our travel, family relationships, and our property. It applies at the bottom of the ocean and in space. Each time we examine a label on a food product, engage in work as an employee or employer, travel on the roads, go to school to learn or to teach, stay in a hotel, borrow a library book, create or dissolve a commercial company, play sports, or engage the services of someone for anything from plumbing a sink to planning a city, we are in the world of law."},{"label":"B","text":"Law has also become much more widely recognised as the standard by which behaviour needs to be judged. A very telling development in recent history is the way in which the idea of law has permeated all parts of social life. The universal standard of whether something is socially tolerated is progressively becoming whether it is legal, rather than something that has always been considered acceptable. In earlier times, most people were illiterate. Today, by contrast, a vast number of people can read, and it is becoming easier for people to take an interest in law, and for the general population to help actually shape the law in many countries. However, law is a versatile instrument that can be used equally well for the improvement or the degradation of humanity."},{"label":"C","text":"This, of course, puts law in a very significant position. In our rapidly developing world, all sorts of skills and knowledge are valuable. Those people, for example, with knowledge of computers, the internet, and communications technology are relied upon by the rest of us. There is now someone with IT skills or an IT help desk in every UK school, every company, every hospital, every local and central government office. Without their knowledge, many parts of commercial and social life today would seize up in minutes. But legal understanding is just as vital and as universally needed. The American comedian Jerry Seinfeld put it like this, ‘We are all throwing the dice, playing the game, moving our pieces around the board, but if there is a problem, the lawyer is the only person who has read the inside of the top of the box.’ In other words, the lawyer is the only person who has read and made sense of the rules."},{"label":"D","text":"The number of laws has never been greater. In the UK alone, about 35 new Acts of Parliament are produced every year, thereby delivering thousands of new rules. The legislative output of the British Parliament has more than doubled in recent times from 1,100 pages a year in the early 1970s, to over 2,500 pages a year today. Between 1997 and 2006, the legislature passed 365 Acts of Parliament and more than 32,000 legally binding statutory instruments. In a system with so much law, lawyers do a great deal not just to vindicate the rights of citizens and organisations but also to help develop the law through legal arguments, some of which are adapted by judges to become laws. Law courts can and do produce new law and revise old law, but they do so having heard the arguments of lawyers."},{"label":"E","text":"However, despite their important role in developing the rules, lawyers are not universally admired. Anti-lawyer jokes have a long history going back to the ancient Greeks. More recently, the son of a famous Hollywood actor was asked at his junior school what his father did for a living, to which he replied, ‘My daddy is a movie actor, and sometimes he plays the good guy, and sometimes, he plays the lawyer.’ For balance, though, it is worth remembering that there are and have been many heroic and revered lawyers such as the Roman philosopher and politician Cicero, and Mahatma Gandhi, the Indian campaigner for Independence."},{"label":"F","text":"People sometimes make comments that characterise lawyers as professionals whose concerns put personal reward above truth, or who gain financially from misfortune. There are undoubtedly lawyers that fit that bill, just as there are some scientists, journalists and others in that category. But, in general, it is no more just to say that lawyers are bad because they make a living from people’s problems than it is to make the same accusation in respect of nurses or IT consultants. A great many lawyers are involved in public law work, such as that involving civil liberties, housing and other issues. Such work is not lavishly remunerated and the quality of the service provided by these lawyers relies on considerable professional dedication. Moreover, much legal work has nothing to do with conflict or misfortune, but is primarily concerned with drafting documents. Another source of social disaffection for lawyers, and disaffection for the law, is a limited public understanding of how law works and how it could be changed. Greater clarity about these issues, maybe as a result of better public relations, would reduce many aspects of public dissatisfaction with the law."}],"questions":[{"number":14,"text":"Paragraph A","keys":["iv"],"section":"Questions 14–19\nThe text has 6 paragraphs. Choose the correct heading for each paragraph and move it into the gap.\n\nList of Headings"},{"number":15,"text":"Paragraph B","keys":["vii"]},{"number":16,"text":"Paragraph C","keys":["i"]},{"number":17,"text":"Paragraph D","keys":["viii"]},{"number":18,"text":"Paragraph E","keys":["vi"]},{"number":19,"text":"Paragraph F","keys":["ii"]},{"number":20,"text":"20","keys":["C","D"],"section":"Questions 20–21\nChoose TWO letters, A-E.\nWrite the correct letters in boxes 20–21 on your answer sheet.\n\nWhich TWO of the following statements does the writer make about legal skills in today’s world?\nA. There should be a person with legal training in every hospital.\nB. Lawyers with experience in commercial law are the most in demand.\nC. Knowledge of the law is as important as having computer skills.\nD. Society could not function effectively without legal experts.\nE. Schools should teach students about the law.","answerGroup":"legal-skills"},{"number":21,"text":"21","keys":["C","D"],"answerGroup":"legal-skills"},{"number":22,"text":"22","keys":["truth"],"section":"Questions 22–26\nComplete the summary below.\nChoose ONE WORD ONLY from the passage for each answer.\nWrite your answers in boxes 22–26 on your answer sheet.\n\nLawyers as professionals\n\nPeople sometimes say that 22 ___ is of little interest to lawyers, who are more concerned with making money. This may well be the case with some individuals, in the same way that some 23 ___ or scientific experts may also be driven purely by financial greed. However, criticising lawyers because their work is concerned with people’s problems would be similar to attacking IT staff or 24 ___ for the same reason. In fact, many lawyers focus on questions relating, for example, to housing or civil liberties, which requires them to have 25 ___ to their work. What’s more, a lot of lawyers’ time is spent writing 26 ___ rather than dealing with people’s misfortunes."},{"number":23,"text":"23","keys":["journalists"]},{"number":24,"text":"24","keys":["nurses"]},{"number":25,"text":"25","keys":["dedication"]},{"number":26,"text":"26","keys":["documents"]}]};
const key='zoey-practice-law-v1';
try{localStorage.removeItem(key)}catch{}
const state={answers:{},flags:{},notes:'',finished:false,ink:{},highlights:{},split:50};


const answerEvidence={"14":{"region":"passage-A","start":0,"end":362},"15":{"region":"passage-B","start":450,"end":649},"16":{"region":"passage-C","start":58,"end":589},"17":{"region":"passage-D","start":0,"end":324},"18":{"region":"passage-E","start":0,"end":171},"19":{"region":"passage-F","start":289,"end":869},"20":{"region":"passage-C","start":139,"end":589},"21":{"region":"passage-C","start":423,"end":589},"22":{"region":"passage-F","start":0,"end":162},"23":{"region":"passage-F","start":163,"end":288},"24":{"region":"passage-F","start":289,"end":481},"25":{"region":"passage-F","start":482,"end":744},"26":{"region":"passage-F","start":745,"end":869}};
let activeEvidence=null;
function showEvidence(index){
 if(!state.finished)return;
 const number=part.questions[index].number;activeEvidence=number;applyHighlights();
 document.dispatchEvent(new CustomEvent('practice-review',{detail:{part,index,answers:state.answers,evidence:answerEvidence[number]}}));
 document.querySelectorAll('[data-jump]').forEach(b=>b.classList.toggle('evidence-active',Number(b.dataset.jump)===index));
 const notice=$('evidence-notice');notice.hidden=false;notice.textContent='Q'+number+' · 原文答案依据';
 const mark=document.querySelector('.answer-evidence');if(mark)mark.scrollIntoView({block:'center',behavior:'smooth'});
}

let refreshDrag,selection=null;
function captureInk(){for(const name of ['passage-content','questions-content'])state.ink[name]=[...$(name).querySelectorAll('.ink-layer path')].map(p=>p.getAttribute('d'))}
function restoreInk(name){pen.attach($(name),key+name);const layer=$(name).querySelector('.ink-layer');layer.replaceChildren();for(const d of state.ink[name]||[]){if(!/^[MLml\d.,\s-]+$/.test(d))continue;const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);layer.append(p)}}
$('app').innerHTML=`<div class="exam-topbar"><div class="exam-brand"><b>slayieltswithzoey</b><span>Lesson 3 · 题目三 · The Importance of Law</span></div><button id="exit">退出练习</button><button id="submit" class="primary">交卷</button><button id="toggle-notes" aria-expanded="false">▤ Notes</button><div id="pen-tools"></div><div class="annotation-tools"><button id="clear-highlights">清除高亮</button></div></div><div class="exam-body" id="exam-body"><div class="exam-center"><div class="part-banner"><strong>Part 2</strong><span>Read the text below and answer questions 14–26.</span><span id="score" role="status"></span><span id="evidence-notice" role="status" hidden></span></div><div class="exam-columns" id="exam-columns" style="--reading-width:${state.split}%"><article class="exam-pane" id="passage-pane" aria-label="阅读原文"><div id="passage-content" class="practice-content"><h2>${esc(part.title)}</h2><div class="reading">${part.paragraphs.map(p=>`<p><b class="passage-label">${p.label}</b><span data-region="passage-${p.label}">${esc(p.text)}</span></p>`).join('')}</div></div></article><div id="splitter" class="splitter" role="separator" tabindex="0" aria-label="调整原文与题目栏宽度" aria-orientation="vertical" aria-valuemin="28" aria-valuemax="72" aria-valuenow="${state.split}"><span>↔</span></div><article class="exam-pane" id="questions-pane" aria-label="题目"><div id="questions-content" class="practice-content"></div></article></div></div><aside class="notes-drawer" id="notes-drawer" hidden><h2>Notes</h2><label for="notes">练习笔记</label><textarea id="notes" class="note-input" placeholder="记录关键词、段落主旨或错题思路…"></textarea><button id="quote-note">摘录选中文字</button><button id="reset">重新练习</button></aside></div><footer class="exam-footer"><nav id="question-nav" aria-label="题号导航"></nav><small id="sync" role="status">本次练习不保存记录</small></footer>`;
function nav(){ $('question-nav').innerHTML=part.questions.map((q,i)=>`<button class="nav-item ${state.answers[i]?'answered':''} ${state.flags[i]?'flagged':''}" data-jump="${i}" aria-label="第 ${q.number} 题${state.answers[i]?'，已作答':''}${state.flags[i]?'，已标记':''}">${q.number}</button>`).join('');document.querySelectorAll('[data-flag]').forEach(b=>b.setAttribute('aria-pressed',String(!!state.flags[b.dataset.flag])))}
function answer(i,value){if(state.finished)return;state.answers[i]=value;const select=document.querySelector(`select[data-answer="${i}"]`);if(select)select.value=value;refreshDrag?.();nav();}
function applyHighlights(){document.querySelectorAll('[data-region]').forEach(el=>{
 const value=el.textContent,ranges=state.highlights[el.dataset.region+'@'+(el.dataset.start||0)]||[];
 const evidence=state.finished&&answerEvidence[activeEvidence]?.region===el.dataset.region?answerEvidence[activeEvidence]:null;
 const boundaries=new Set([0,value.length]);for(const [a,b] of ranges){boundaries.add(a);boundaries.add(b);}if(evidence){boundaries.add(evidence.start);boundaries.add(evidence.end);}
 const points=[...boundaries].filter(n=>n>=0&&n<=value.length).sort((a,b)=>a-b);el.replaceChildren();
 for(let j=0;j<points.length-1;j++){const a=points[j],b=points[j+1];const manual=ranges.some(([x,y])=>a>=x&&b<=y),answer=evidence&&a>=evidence.start&&b<=evidence.end;const text=value.slice(a,b);if(!manual&&!answer){el.append(document.createTextNode(text));continue;}const mark=document.createElement('mark');mark.textContent=text;if(answer){mark.classList.add('answer-evidence');mark.dataset.question='Q'+activeEvidence;}if(manual)mark.classList.add('manual-highlight');el.append(mark);}
})}

function questions(){const host=$('questions-content');host.innerHTML=renderQuestions(part,{number:i=>part.questions[i].number,answer:i=>state.answers[i]||'',readOnly:state.finished,finished:state.finished,matchingModes:{4:"drag"}});refreshDrag=bindAnswerDrag(host,{readOnly:state.finished,changeAnswer:answer});restoreInk('questions-content');applyHighlights();nav();$('submit').hidden=state.finished;if(state.finished)$('score').textContent=`答对 ${part.questions.filter(q=>q.correct).length} / ${part.questions.length}`}
function grade(){for(let i=0;i<part.questions.length;i++){const q=part.questions[i],a=(state.answers[i]||'').trim().toLowerCase();q.correct=q.keys.some(k=>k.toLowerCase()===a)}for(const g of questionGroups(part)){if(!part.questions[g.indices[0]].answerGroup)continue;const used=new Set();for(const i of g.indices){const a=(state.answers[i]||'').toUpperCase();part.questions[i].correct=part.questions[i].keys.includes(a)&&!used.has(a);used.add(a)}}}
if(state.finished)grade();questions();restoreInk('passage-content');pen.toolbar($('pen-tools'),$('app'));
$('questions-content').addEventListener('change',e=>{const el=e.target;if(el.matches('[data-answer]'))answer(Number(el.dataset.answer),el.value);if(el.matches('[data-multi]')){const g=questionGroups(part)[Number(el.dataset.multi)];const checked=[...el.closest('fieldset').querySelectorAll('input:checked')];if(checked.length>g.indices.length){el.checked=false;return}g.indices.forEach((i,k)=>state.answers[i]=checked[k]?.value||'');nav();}});
$('questions-content').addEventListener('input',e=>{if(e.target.matches('input[data-answer]:not([type=radio])'))answer(Number(e.target.dataset.answer),e.target.value)});
$('questions-content').addEventListener('click',e=>{const mode=e.target.closest('[data-mode]');if(mode){return;}const b=e.target.closest('[data-flag]');if(!b)return;const value=!state.flags[b.dataset.flag];(b.dataset.flagGroup?.split(',')||[b.dataset.flag]).forEach(i=>state.flags[i]=value);nav();});
$('question-nav').onclick=e=>{const b=e.target.closest('[data-jump]');if(!b)return;const i=Number(b.dataset.jump);showEvidence(i);$('q'+i)?.scrollIntoView({block:'center',behavior:'smooth'});document.querySelector(`[data-answer="${i}"]`)?.focus({preventScroll:true})};
$('submit').onclick=()=>{captureInk();state.finished=true;grade();questions();$('sync').textContent='点击题目或题号，查看原文与解析';
 document.querySelectorAll('.question-result').forEach((result,i)=>{const button=document.createElement('button');button.type='button';button.className='evidence-button';button.dataset.evidence=result.dataset.resultIndex;button.textContent='查看原文与解析';result.append(button);});
};
$('questions-content').addEventListener('click',e=>{if(!state.finished)return;const explicit=e.target.closest('[data-evidence]');if(explicit){showEvidence(Number(explicit.dataset.evidence));return;}const q=e.target.closest('[id]');const row=e.target.closest('.q,.inline-slot,tr[id]');if(row&&/^q\d+$/.test(row.id))showEvidence(Number(row.id.slice(1)));});
$('exit').onclick=()=>{captureInk();location.href='../index.html#lesson-3'};
$('notes').value=state.notes;$('notes').oninput=()=>{state.notes=$('notes').value;};
$('toggle-notes').onclick=()=>{const open=$('notes-drawer').hidden;$('notes-drawer').hidden=!open;$('exam-body').classList.toggle('with-notes',open);$('toggle-notes').setAttribute('aria-expanded',String(open))};
$('reset').onclick=()=>{if(confirm('清空本篇的答案、笔记和笔迹，重新练习？')){location.reload()}};
document.addEventListener('selectionchange',()=>{const s=getSelection();if(!s.rangeCount||s.isCollapsed)return;const r=s.getRangeAt(0);const container=r.startContainer.parentElement?.closest('[data-region]');if(!container||!container.contains(r.endContainer))return;const prefix=r.cloneRange();prefix.selectNodeContents(container);prefix.setEnd(r.startContainer,r.startOffset);selection={region:container.dataset.region+'@'+(container.dataset.start||0),start:prefix.toString().length,end:prefix.toString().length+r.toString().length,text:r.toString()}});
document.addEventListener('practice-highlight',event=>{
 for(const {el,start,end} of event.detail){const region=el.dataset.region+'@'+(el.dataset.start||0);const ranges=[...(state.highlights[region]||[]),[start,end]].sort((a,b)=>a[0]-b[0]);const merged=[];for(const r of ranges){if(merged.length&&r[0]<=merged.at(-1)[1])merged.at(-1)[1]=Math.max(r[1],merged.at(-1)[1]);else merged.push(r)}state.highlights[region]=merged;}applyHighlights();
});
function highlightSelection(){if(!selection)return;const {region,start,end}=selection;const ranges=[...(state.highlights[region]||[]),[start,end]].sort((a,b)=>a[0]-b[0]);const merged=[];for(const r of ranges){if(merged.length&&r[0]<=merged.at(-1)[1])merged.at(-1)[1]=Math.max(r[1],merged.at(-1)[1]);else merged.push(r)}state.highlights[region]=merged;applyHighlights();getSelection().removeAllRanges();};
$('clear-highlights').onclick=()=>{state.highlights={};applyHighlights();};
$('quote-note').onclick=()=>{if(!selection)return;$('notes').value+=( $('notes').value?'\n\n':'')+selection.text+'\n';state.notes=$('notes').value;};
function split(value){state.split=Math.max(28,Math.min(72,value));$('exam-columns').style.setProperty('--reading-width',state.split+'%');$('splitter').setAttribute('aria-valuenow',Math.round(state.split));}
$('splitter').onpointerdown=e=>{$('splitter').setPointerCapture(e.pointerId);$('splitter').onpointermove=m=>{if(!$('splitter').hasPointerCapture(m.pointerId))return;const r=$('exam-columns').getBoundingClientRect();split((m.clientX-r.left)/r.width*100)}};
$('splitter').onpointerup=e=>$('splitter').releasePointerCapture(e.pointerId);
$('splitter').onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();split(state.split+(e.key==='ArrowLeft'?-2:2))}};

window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()});

}
// Native text selection, with a context action inside the reading and question panels.
{
 const menu=document.createElement('div');menu.className='selection-context';menu.hidden=true;menu.setAttribute('role','menu');
 const action=document.createElement('button');action.textContent='高亮';action.type='button';action.setAttribute('role','menuitem');menu.append(action);document.body.append(menu);
 let saved=[];
 function close(){menu.hidden=true;}
 document.addEventListener('contextmenu',event=>{
   const sel=getSelection();if(!sel.rangeCount||sel.isCollapsed){close();return;}
   const range=sel.getRangeAt(0),panel=event.target.closest('#passage-content,#questions-content');if(!panel){close();return;}
   saved=[];
   panel.querySelectorAll('[data-region]').forEach(el=>{
     if(!range.intersectsNode(el))return;
     const fragment=document.createRange();fragment.selectNodeContents(el);
     if(el.contains(range.startContainer))fragment.setStart(range.startContainer,range.startOffset);
     if(el.contains(range.endContainer))fragment.setEnd(range.endContainer,range.endOffset);
     if(fragment.collapsed||!fragment.toString())return;
     const prefix=document.createRange();prefix.selectNodeContents(el);prefix.setEnd(fragment.startContainer,fragment.startOffset);
     saved.push({el,start:prefix.toString().length,end:prefix.toString().length+fragment.toString().length});
   });
   if(!saved.length){close();return;}event.preventDefault();menu.hidden=false;
   menu.style.left=Math.max(8,Math.min(event.clientX,innerWidth-menu.offsetWidth-8))+'px';menu.style.top=Math.max(8,Math.min(event.clientY,innerHeight-menu.offsetHeight-8))+'px';
 });
 menu.addEventListener('pointerdown',e=>e.preventDefault());
 action.onclick=()=>{document.dispatchEvent(new CustomEvent('practice-highlight',{detail:saved}));close();getSelection().removeAllRanges();};
 document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});document.addEventListener('scroll',close,true);
}
