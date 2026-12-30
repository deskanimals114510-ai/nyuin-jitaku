// 持ち物リスト: 条件に合う物と数を出し、チェックをこの端末に保存する。
(function () {
  const KEY = 'nyuin-jitaku:v1';
  const form = document.getElementById('conds');
  const boxes = Array.from(document.querySelectorAll('.item input'));
  const names = Array.from(new Set(Array.from(form.elements).filter((e) => e.type === 'radio').map((e) => e.name)));
  const cond = () => Object.fromEntries(names.map((n) => [n, form.querySelector(`input[name="${n}"]:checked`).value]));

  function update() {
    const c = cond();
    document.querySelectorAll('[data-only]').forEach((el) => {
      const only = JSON.parse(el.dataset.only);
      el.hidden = !Object.keys(only).every((k) => only[k].includes(c[k]));
    });
    document.querySelectorAll('.item').forEach((li) => {
      const q = li.querySelector('.qty');
      if (!q) return;
      const d = Number(c.days);
      if (li.dataset.n) {
        const add = JSON.parse(li.dataset.add || '{}');
        q.textContent = JSON.parse(li.dataset.n)[d] + Object.keys(add).reduce((s, k) => s + (add[k][c[k]] || 0), 0) + li.dataset.u;
      } else {
        q.textContent = JSON.parse(li.dataset.q)[d];
      }
    });
    document.getElementById('cond-text').textContent =
      names.map((n) => form.querySelector(`input[name="${n}"]:checked`).dataset.t).join('・');
    const shown = boxes.filter((b) => !b.closest('[hidden]'));
    document.getElementById('jump').textContent = `リストを見る(${shown.length}種類)`;
    const isOpt = (b) => b.closest('.item').hasAttribute('data-opt');
    const must = shown.filter((b) => !isOpt(b));
    const opt = shown.length - must.length;
    const left = must.filter((b) => !b.checked).length;
    document.getElementById('left').textContent = (left ? `あと${left}種類(全部で${must.length}種類)` : '全部そろいました') + `。ほかに「使う人だけ」が${opt}種類`;
    // バッグの絵を、リストの物と数に合わせる
    document.querySelectorAll('.it').forEach((it) => {
      const box = boxes.find((b) => b.dataset.id === it.dataset.for);
      const li = box.closest('.item');
      it.hidden = li.hidden;
      it.classList.toggle('in', box.checked);
      const n = 'many' in it.dataset ? Number(li.querySelector('.qty').textContent.match(/\d+/g).pop()) : 1;
      while (it.children.length > n) it.lastElementChild.remove();
      while (it.children.length < n) it.append(it.firstElementChild.cloneNode(true));
    });
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ cond: cond(), done: boxes.filter((b) => b.checked).map((b) => b.dataset.id) }));
    } catch (e) { /* 保存できない環境では、今の画面だけで動かす */ }
  }

  try {
    const s = JSON.parse(localStorage.getItem(KEY)) || {};
    form.querySelectorAll('input').forEach((r) => { if (s.cond && s.cond[r.name] === r.value) r.checked = true; });
    if (Array.isArray(s.done)) boxes.forEach((b) => { b.checked = s.done.includes(b.dataset.id); });
  } catch (e) { /* 壊れた保存は無視する */ }

  form.addEventListener('change', () => { update(); save(); });
  form.addEventListener('submit', (e) => e.preventDefault());
  boxes.forEach((b) => b.addEventListener('change', () => { update(); save(); }));
  document.getElementById('reset').addEventListener('click', () => {
    if (!boxes.some((b) => b.checked) || !window.confirm('チェックを全部外しますか?(条件を変えて隠れている物のチェックも外れます)')) return;
    boxes.forEach((b) => { b.checked = false; });
    update(); save();
  });
  document.getElementById('print').addEventListener('click', () => {
    if (window.gtag) window.gtag('event', 'list_print');
    window.print();
  });
  // PCで横についてくるバッグの、下が画面から切れないように高さを渡す
  const bag = document.querySelector('.bag');
  if (window.ResizeObserver) new ResizeObserver(() => bag.style.setProperty('--bag', `${bag.offsetHeight}px`)).observe(bag);
  document.querySelectorAll('.acts, .keep').forEach((el) => { el.hidden = false; });
  update();
})();
