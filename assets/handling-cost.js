(() => {
  const input = document.querySelector('#handling-amort');
  const output = document.querySelector('#handling-out');
  if (!input || !output) return;
  function update() {
    const allowance = Number(input.value);
    const total = 42 + allowance;
    const gap = total - 50;
    const zh = document.documentElement.lang.startsWith('zh');
    const comparison = zh
      ? (gap === 0 ? '与 A 同价' : '比 A ' + (gap < 0 ? '低 ' : '高 ') + Math.abs(gap) + ' 元/吨')
      : (gap === 0 ? 'equal to A' : Math.abs(gap) + (gap < 0 ? ' below A' : ' above A'));
    output.textContent = zh
      ? '摊销 ' + allowance + ' 元/吨，C 总成本 ' + total + ' 元/吨，' + comparison + '。'
      : 'Allowance ' + allowance + ' CNY/t. C costs ' + total + ' CNY/t, ' + comparison + '.';
  }
  input.addEventListener('input', update);
  update();
})();
