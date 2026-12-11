(() => {
  'use strict';
  function initialise(section) {
    const zh = document.documentElement.lang.startsWith('zh');
    const u = section.querySelector('#im-u');
    const f = section.querySelector('#im-f');
    const rows = Array.from(section.querySelectorAll('[data-key]'), element => ({
      element, key:element.dataset.key, ratings:element.dataset.ratings.split(',').map(Number),
      records:element.dataset.records.split(',')
    }));
    const checks = Array.from(section.querySelectorAll('[data-record]'));
    const result = section.querySelector('[data-result]');
    const bands = section.querySelector('[data-bands]');
    const shortNames = zh ? ['原料批次差异','交接时窗','既有去向与成本'] : ['batch variation','handover timing','existing use and cost'];

    function refresh() {
      const wu = Number(u.value);
      const wf = Math.min(Number(f.value), 100 - wu);
      f.max = String(100 - wu);
      f.value = String(wf);
      f.disabled = wu === 100;
      const wd = 100 - wu - wf;
      section.querySelector('[data-show-u]').value = wu + '%';
      section.querySelector('[data-show-f]').value = wf + '%';
      section.querySelector('[data-show-d]').textContent = wd + '%';
      const available = new Set(checks.filter(check => check.checked).map(check => check.dataset.record));
      const ratios = rows.map(row => row.records.filter(key => available.has(key)).length / row.records.length);
      // All supported ratios are 0, 1/2 or 1. Integer half-percent units preserve exact ties.
      function weighted(feasibility) {
        const impact = 100 - wu - feasibility;
        return rows.map(({ratings:[d,s,g]},i) =>
          ratios[i] === 0 ? null : 2*impact*d + 2*wu*s + feasibility*g*(2*ratios[i]));
      }
      function leaders(scores) {
        const eligible = scores.filter(score => score !== null);
        if (!eligible.length) return [];
        const best = Math.max(...eligible);
        return rows.filter((row,i) => scores[i] === best).map(row => row.key);
      }
      const scores = weighted(wf);
      const best = leaders(scores);
      const deferred = zh ? '暂缓' : 'Deferred';
      rows.forEach(({element,key},i) => {
        element.querySelector('[data-score]').textContent = scores[i] === null ? deferred : (scores[i]/200).toFixed(2);
        element.querySelector('[data-ratio]').textContent = (ratios[i]*100).toFixed(0) + '%';
        element.classList.toggle('im-leader',best.includes(key));
      });
      const names = best.map(key => shortNames[rows.findIndex(row => row.key === key)]);
      let verdict;
      if (!best.length) verdict = zh ? '本轮没有可查的资料，三个调查方向均暂缓排序。' : 'All three investigations are deferred because no source class is available.';
      else {
        const joined = names.join(zh ? '、' : ' and ');
        const bestScore = (scores[rows.findIndex(row => row.key === best[0])]/200).toFixed(2);
        verdict = zh ? joined + (best.length > 1 ? '并列首位' : '居首') + '（' + bestScore + ' 分）。' :
          (best.length > 1 ? 'Joint priorities: ' : 'Leading question: ') + joined + ' (' + bestScore + ').';
      }
      result.textContent = verdict;
      const spans = [];
      for (let percentile = 0; percentile <= 100-wu; percentile++) {
        const label = leaders(weighted(percentile)).join('/') || deferred;
        const previous = spans[spans.length-1];
        if (previous && previous.label === label) previous.end = percentile;
        else spans.push({start:percentile,end:percentile,label});
      }
      bands.textContent = 'F  ' + spans.map(({start,end,label}) => (start === end ? start : start + '–' + end) + '%: ' + label).join('  ·  ');
    }
    section.querySelectorAll('[data-preset]').forEach(button => {
      button.addEventListener('click', () => {
        const mode = button.dataset.preset;
        u.value = '20'; f.max = '80'; f.value = mode === 'base' ? '20' : '60';
        checks.forEach(check => { check.checked = mode !== 'downstream' || check.dataset.record === '4'; });
        refresh();
      });
    });
    checks.forEach(check => check.addEventListener('change',refresh));
    [u,f].forEach(slider => slider.addEventListener('input',refresh));
    refresh();
    section.querySelector('[data-im-controls]').hidden = false;
  }
  function start() { document.querySelectorAll('[data-im-simulation]').forEach(initialise); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
