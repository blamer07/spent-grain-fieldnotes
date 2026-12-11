(() => {
  function setupDecisionModel(widget) {
    const slider = widget.querySelector('.lab-range');
    const readout = widget.querySelector('.lab-value');
    const impact = widget.querySelector('[data-impact]');
    const message = widget.querySelector('[data-message]');
    const rows = Array.from(widget.querySelectorAll('tr[data-points]'));
    function refresh() {
      const feasibility = Number(slider.value);
      const decision = 80 - feasibility;
      readout.value = feasibility + '%';
      impact.textContent = decision + '%';
      const scores = rows.map((row) => {
        const [d, u, f] = row.dataset.points.split(',').map(Number);
        return d * decision + u * 20 + f * feasibility;
      });
      const maximum = Math.max(...scores);
      const leaders = [];
      rows.forEach((row, index) => {
        row.querySelector('[data-total]').textContent = (scores[index] / 100).toFixed(2);
        row.classList.toggle('lab-leading', scores[index] === maximum);
        if (scores[index] === maximum) leaders.push(row.dataset.key.toLowerCase());
      });
      const interpretation = message.dataset[leaders.length === 1 ? leaders[0] : 'tie'];
      if (message.textContent !== interpretation) message.textContent = interpretation;
    }
    slider.addEventListener('input', refresh);
    refresh();
  }

  function setupClassroom(widget) {
    const cards = widget.querySelectorAll('input[name="lab-molecule"]');
    const panels = widget.querySelectorAll('[data-molecule]');
    cards.forEach((card) => card.addEventListener('change', () => {
      panels.forEach((panel) => { panel.hidden = panel.dataset.molecule !== card.value; });
    }));
    const quiz = widget.querySelector('.lab-quiz');
    quiz.querySelector('[type="submit"]').disabled = false;
    const feedback = quiz.querySelector('.lab-feedback');
    const retry = quiz.querySelector('[data-retry]');
    quiz.addEventListener('change', () => {
      feedback.textContent = '';
      retry.hidden = true;
    });
    quiz.addEventListener('submit', (event) => {
      event.preventDefault();
      const answer = quiz.elements.namedItem('lab-answer').value;
      if (!answer) return;
      feedback.textContent = feedback.dataset[answer];
      retry.hidden = false;
    });
    retry.addEventListener('click', () => {
      quiz.reset();
      feedback.textContent = '';
      retry.hidden = true;
      quiz.querySelector('input').focus();
    });
  }

  function init() {
    document.querySelectorAll('[data-lab="mcda"]').forEach(setupDecisionModel);
    document.querySelectorAll('[data-lab="nutrients"]').forEach(setupClassroom);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();