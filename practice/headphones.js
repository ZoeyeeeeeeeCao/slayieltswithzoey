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
    return '<div class="question-result ' + (q.correct ? 'good' : 'bad') + '">' + (q.correct ? '✓ 正确' : '× ' + (answer(index) ? '错误' : '未作答')) + ' · 参考答案 ' + escape(q.number>=37?({B:'B · relationship',E:'E · suburbs',G:'G · barriers',A:'A · courtesy'}[q.keys[0]]):q.keys.join(' / ')) + (q.explanation ? '<details><summary>查看解析</summary><p>' + escape(q.explanation) + '</p></details>' : '') + '</div>';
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
        html += '<div class="question-result group-result ' + (correct === group.indices.length ? 'good' : 'bad') + '"><b>Questions ' + number(first) + '–' + number(group.indices.at(-1)) + '</b><p>本组得分 ' + correct + ' / ' + group.indices.length + ' · 参考答案 ' + escape(keys.join(' / ')) + '</p>' + (explanations.length ? '<details><summary>查看解析</summary>' + explanations.map(value => '<p>' + escape(value) + '</p>').join('') + '</details>' : '') + '</div>';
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
const part={"id":"headphones","title":"Some views on the use of headphones","subtitle":"Whether wearing headphones at work, or in other areas of everyday life, is a good thing or a bad thing has generated a lot of research and opinion","paragraphs":[{"label":"A","text":"To visit a typical modern office today is to walk into a room with possibly a dozen songs playing simultaneously but to hear none of them. Up to half of younger workers listen to music on their headphones, and nearly all of them think it makes them better at their jobs. In survey after survey, people report with confidence that music makes them happier, better at concentrating, and more productive. Scientists do not share this belief; they maintain that listening to music hurts people's ability to recall other things they should be doing, and any pop song, loud or soft, reduces overall performance for both extroverts and introverts. A Taiwanese study linked music that has lyrics to lower marks on concentration tests for college students, and other research has shown music with lyrics scrambles our brains' verbal-processing skills. “As silence has the best overall performance, it would still be advisable that people work in silence,” another reporter dryly concluded. The question is therefore: if headphones are so bad for productivity, why do so many people at work have them? One factor to consider is that countries like the USA have moved from a farming and manufacturing economy to a service economy, with an emphasis on jobs in offices that require higher levels of concentration, reflection and creativity. As an estimated 70 percent of office workers work in open-plan office spaces, it is more important to create one's own enclosing bubble of sound. Lending strength to the argument for headphones at work is evidence that music relaxes our muscles, improves our mood, and may even moderately reduce blood pressure, heart rate and anxiety."},{"label":"B","text":"The story of headphones began in 1910, when the US Navy received an odd letter written in purple ink on blue-and-pink paper. The letter writer, an eccentric inventor and repairman named Nathaniel Baldwin, from the US state of Utah, made what at the time was an astonishing claim: he had built, in his kitchen, a new kind of headset that could amplify sound. This was an opportune invention for the Navy, which asked for a sound test and then enthusiastically adopted the headsets, later called headphones, and used them in World War I for naval radio communication."},{"label":"C","text":"The purpose of headphones is to concentrate a quiet and private sound in the ear of the listener, which is a radical departure from music's social purpose in history. “Music, together with dance, co-evolved biologically and culturally to serve as a technology of social bonding,” Nils L. Wallin and Björn Merker wrote in The Origins of Music. Songs don't leave behind bones, but evidence of musical notation dates back to Sumeria, 3,500 years ago, and in 1995 archaeologists discovered a bone flute in southern Europe estimated to be 44,000 years old. If music evolved as a social glue for the species, as a way to make groups and keep them together, headphones have done what writing and literacy did for language – they made music private."},{"label":"D","text":"Author and columnist Stephen Marche wrote that separation from other people is one of the first things ordinary Americans spend their money achieving. It is “a by-product of a long-standing national appetite for independence,” he said. Americans are not alone in their desire for personal independence and privacy. Marche is right; wealth can buy – and modern technology can deliver – personal independence, and it is this that people have always sought. Dr Michael Bull, an expert on personal music devices from the University of Sussex, in the UK, has repeatedly made the larger point that personal music devices change how we relate to public spaces. Controlling our public spaces is more important now that more people are moving from the edges of cities to live in urban centres. “With the urban space, the more it's inhabited, the safer you feel,” Bull says. “You feel safe if you can feel people there, but you don't want to interact with them.” Headphones create shields for wearers, separating them from other people and their surroundings. Headphones have their own rules of good manners; they are like wearing a “Do not disturb” sign. We assume that people wearing them are busy and we should respect their privacy, so now people wear them to appear busy. In fact, it is now becoming quite common for people not to listen to anything at all, but just to wear headphones."},{"label":"E","text":"However, as pointed out at the beginning of this piece, although scientists have stated that headphones are bad for productivity, people still wear them at work. It is not just that headphones create privacy out of public areas, but also that music causes people to relax and reflect and pause. The outcome of relaxation, reflection and pausing at work won't be captured in minute-to-minute productivity metrics. What must be considered is that in moments of extreme focus, our attention radiates outward, toward the problem, rather than inward, on how to solve the problem. However, with music “When our minds are at ease, we're more likely to direct the spotlight of attention inward,” Jonah Lehrer wrote in his book Imagine: How Creativity Works. “The answers have been there all along. We just weren't listening.” In a crowded world, real estate is the ultimate scarce resource, and a headphone is a small invisible fence around our minds – making space, creating separation, and helping us listen to ourselves."}],"questions":[{"number":27,"text":"Young people are easily persuaded by surveys that listening to music is beneficial.","keys":["NOT GIVEN"],"section":"Questions 27–31\nDo the following statements agree with the claims of the writer in Reading Passage 3?\nIn boxes 27–31 on your answer sheet, write:\nYES if the statement agrees with the claims of the writer\nNO if the statement contradicts the claims of the writer\nNOT GIVEN if it is impossible to say what the writer thinks about this"},{"number":28,"text":"Different studies share the same conclusions about the desirability of working in silence.","keys":["YES"]},{"number":29,"text":"Some doctors recommend wearing headphones to lower blood pressure.","keys":["NOT GIVEN"]},{"number":30,"text":"Nathaniel Baldwin was a respected government researcher.","keys":["NO"]},{"number":31,"text":"The effect of the invention of headphones is comparable to the effect of the invention of writing.","keys":["YES"]},{"number":32,"text":"What does the writer suggest about a service economy?\nA. The work is mentally demanding.\nB. It provides employment for younger workers.\nC. It is a small part of a country's economy.\nD. Workers have to live in urban centres.","keys":["A"],"section":"Questions 32–36\nChoose the correct letter, A, B, C or D.\nWrite the correct letter in boxes 32–36 on your answer sheet."},{"number":33,"text":"When the writer mentions the historical evidence for early music, he is\nA. emphasizing the diversity of musical forms.\nB. expressing his frustration with the limited archaeological evidence uncovered.\nC. lending support to the view that music has been important in human history.\nD. creating a geographical map of the evolution of music.","keys":["C"]},{"number":34,"text":"What does the writer say about the social effects of listening to music through headphones?\nA. It has caused a reduction in the number of people who listen to music.\nB. It has increased people's participation in music events.\nC. It has reduced the global variation of music styles.\nD. It has changed the traditional role of music in society.","keys":["D"]},{"number":35,"text":"What does the writer say about personal independence?\nA. Americans are unique in their desire for personal independence.\nB. Personal independence is something that can be purchased.\nC. Striving for personal independence is a recent phenomenon.\nD. Personal independence destroys social connections.","keys":["B"]},{"number":36,"text":"Why does the writer quote Jonah Lehrer in the last paragraph?\nA. To support the writer's own view.\nB. To draw attention to an authoritative book about music.\nC. To raise awareness of people's loss of listening skills.\nD. To illustrate how music brings people closer to each other.","keys":["A"]},{"number":37,"text":"37","keys":["B"],"section":"Questions 37–40\nComplete the summary using the list of words, A-I, below.\n\nDr Michael Bull believes that listening to music through headphones has changed the 37 ___ the wearers of headphones have with public spaces. Living in the centre of cities is becoming popular, as people become less keen on living in the 38 ___. In densely populated city centres, headphones form 39 ___ that isolate people from fellow citizens and from their environment. Wearers of headphones are treated with 40 ___ that other people do not receive. This is because if we see someone wearing headphones, we believe they must be occupied in some way and should not be interrupted.\n\nA. courtesy\nB. relationship\nC. difficulty\nD. countryside\nE. suburbs\nF. language\nG. barriers\nH. obstacles\nI. disapproval"},{"number":38,"text":"38","keys":["E"]},{"number":39,"text":"39","keys":["G"]},{"number":40,"text":"40","keys":["A"]}]};
const key='zoey-practice-headphones-v1';
try{localStorage.removeItem(key)}catch{}
const state={answers:{},flags:{},notes:'',finished:false,ink:{},highlights:{},split:50};


const answerEvidence={"27":{"region":"passage-A","start":271,"end":401},"28":{"region":"passage-A","start":402,"end":980},"29":{"region":"passage-A","start":1474,"end":1663},"30":{"region":"passage-B","start":125,"end":357},"31":{"region":"passage-C","start":552,"end":741},"32":{"region":"passage-A","start":1092,"end":1327},"33":{"region":"passage-C","start":167,"end":551},"34":{"region":"passage-C","start":0,"end":166},"35":{"region":"passage-D","start":236,"end":454},"36":{"region":"passage-E","start":413,"end":817},"37":{"region":"passage-D","start":455,"end":653},"38":{"region":"passage-D","start":654,"end":784},"39":{"region":"passage-D","start":953,"end":1049},"40":{"region":"passage-D","start":1050,"end":1266}};
let activeEvidence=null;
function showEvidence(index){
 if(!state.finished)return;
 const number=part.questions[index].number;activeEvidence=number;applyHighlights();
 document.dispatchEvent(new CustomEvent('practice-review',{detail:{part,index,answers:state.answers,evidence:answerEvidence[number]}}));
 document.querySelectorAll('[data-jump]').forEach(b=>b.classList.toggle('evidence-active',Number(b.dataset.jump)===index));
 const notice=$('evidence-notice');notice.hidden=false;notice.textContent=number===27?'Q27 · 原文说人们在调查中报告自己的感受，未说明年轻人被调查说服，因此为 NOT GIVEN。':number===29?'Q29 · 原文提到音乐可能降低血压，但未说明医生推荐戴耳机，因此为 NOT GIVEN。':'Q'+number+' · 原文答案依据';
 const mark=document.querySelector('.answer-evidence');if(mark)mark.scrollIntoView({block:'center',behavior:'smooth'});
}

let refreshDrag,selection=null;
function captureInk(){for(const name of ['passage-content','questions-content'])state.ink[name]=[...$(name).querySelectorAll('.ink-layer path')].map(p=>p.getAttribute('d'))}
function restoreInk(name){pen.attach($(name),key+name);const layer=$(name).querySelector('.ink-layer');layer.replaceChildren();for(const d of state.ink[name]||[]){if(!/^[MLml\d.,\s-]+$/.test(d))continue;const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);layer.append(p)}}
$('app').innerHTML=`<div class="exam-topbar"><div class="exam-brand"><b>slayieltswithzoey</b><span>Lesson 3 · 题目二 · Some views on the use of headphones</span></div><button id="exit">退出练习</button><button id="submit" class="primary">交卷</button><button id="toggle-notes" aria-expanded="false">▤ Notes</button><div id="pen-tools"></div><div class="annotation-tools"><button id="clear-highlights">清除高亮</button></div></div><div class="exam-body" id="exam-body"><div class="exam-center"><div class="part-banner"><strong>Part 3</strong><span>Read the text below and answer questions 27–40.</span><span id="score" role="status"></span><span id="evidence-notice" role="status" hidden></span></div><div class="exam-columns" id="exam-columns" style="--reading-width:${state.split}%"><article class="exam-pane" id="passage-pane" aria-label="阅读原文"><div id="passage-content" class="practice-content"><h2>${esc(part.title)}</h2><p class="passage-subtitle">${esc(part.subtitle)}</p><div class="reading">${part.paragraphs.map(p=>`<p><b class="passage-label">${p.label}</b><span data-region="passage-${p.label}">${esc(p.text)}</span></p>`).join('')}</div></div></article><div id="splitter" class="splitter" role="separator" tabindex="0" aria-label="调整原文与题目栏宽度" aria-orientation="vertical" aria-valuemin="28" aria-valuemax="72" aria-valuenow="${state.split}"><span>↔</span></div><article class="exam-pane" id="questions-pane" aria-label="题目"><div id="questions-content" class="practice-content"></div></article></div></div><aside class="notes-drawer" id="notes-drawer" hidden><h2>Notes</h2><label for="notes">练习笔记</label><textarea id="notes" class="note-input" placeholder="记录关键词、段落主旨或错题思路…"></textarea><button id="quote-note">摘录选中文字</button><button id="reset">重新练习</button></aside></div><footer class="exam-footer"><nav id="question-nav" aria-label="题号导航"></nav><small id="sync" role="status">本次练习不保存记录</small></footer>`;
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
 document.querySelectorAll('.question-result').forEach((result,i)=>{const button=document.createElement('button');button.type='button';button.className='evidence-button';button.dataset.evidence=i;button.textContent='查看原文与解析';result.append(button);});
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
