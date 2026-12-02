/* Shared, offline answer review. Explanations are authored against the supplied passages. */
(() => {
  const panel = document.createElement('aside');
  panel.id = 'answer-review'; panel.hidden = true;
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'false');
  panel.setAttribute('aria-labelledby', 'review-title');
  document.body.append(panel);
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let returnFocus;
  function close() { panel.hidden = true; if (panel.contains(document.activeElement)) returnFocus?.focus({preventScroll:true}); }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { e.preventDefault(); close(); } });
  document.addEventListener('practice-review', ({detail}) => {
    const {part, index, answers, evidence} = detail, q = part.questions[index];
    const data = window.practiceExplanations?.[part.id], entry = data?.items[q.number];
    if (!entry) return;
    returnFocus = document.querySelector(`[data-jump="${index}"]`);
    const paragraph = part.paragraphs.find(p => 'passage-' + p.label === evidence?.region);
    const quote = paragraph && paragraph.text.slice(evidence.start, evidence.end);
    const grouped = q.answerGroup && part.questions.map((v,i)=>v.answerGroup===q.answerGroup?i:-1).filter(i=>i>=0);
    const answer = grouped ? grouped.map(i=>answers[i]||'未作答').join('、') : answers[index] || '未作答';
    const correct = grouped ? 'C、D（顺序不限）' : q.keys.join(' / ');
    panel.innerHTML = `<header><div><small>答案解析 · ${escape(paragraph ? '段落 ' + paragraph.label : '全文主旨')}</small><h2 id="review-title">Question ${q.number}</h2></div><button type="button" id="review-close" aria-label="关闭解析">×</button></header><div class="review-body"><div class="review-answer"><b>参考答案：${escape(correct)}</b><span>你的答案：${escape(answer)}</span></div><p>${escape(entry)}</p>${quote?`<details><summary>查看定位原句</summary><blockquote>${escape(quote)}</blockquote></details>`:'<p class="review-note">本题综合全文判断，不对应单独一句。</p>'}<footer><p>中文解析依据本页题目与原文整理；以下资料用于核对。</p>${data.sources.map(s=>`<a href="${escape(s.url)}" target="_blank" rel="noopener noreferrer">${escape(s.name)} ↗</a>`).join('')}${data.note?`<p>${escape(data.note)}</p>`:''}</footer></div>`;
    panel.querySelector('#review-close').onclick = close;
    panel.hidden = false; panel.querySelector('.review-body').scrollTop = 0;
  });
})();
