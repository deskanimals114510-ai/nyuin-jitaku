// 借りる場合と買う場合の合計を比べる。入れた数字は保存も送信もしない。
(function () {
  const $ = (id) => document.getElementById(id);
  const yen = (n) => n.toLocaleString('ja-JP') + '円';
  const LABEL = { 'c-days': '日数', 'c-rent': '借りる料金', 'c-buy': '買う合計', 'c-wash': '洗濯1回' };
  function val(id) {
    const el = $(id), ok = el.value !== '' && el.validity.valid;
    el.setAttribute('aria-invalid', String(!ok));
    return ok ? Number(el.value) : null;
  }
  function run() {
    const [days, rent, buy, wash] = ['c-days', 'c-rent', 'c-buy', 'c-wash'].map(val);
    const bad = Object.keys(LABEL).filter((id) => $(id).getAttribute('aria-invalid') === 'true');
    if (bad.length) {
      $('c-ans').textContent = bad.map((id) => `${LABEL[id]}は${Number($(id).min).toLocaleString('ja-JP')}〜${Number($(id).max).toLocaleString('ja-JP')}`).join('、') + 'の整数で入れてください。';
      return;
    }
    const own = (d) => buy + wash * Math.floor((d - 1) / 3);
    const a = rent * days, b = own(days);
    let cross = 121; // 入力できる120日の範囲で探す。 これより後はずっと買う方が安い、という最初の日(洗濯の日に一度だけ逆転し直すことがあるため後ろから見る)
    while (cross > 1 && rent * (cross - 1) > own(cross - 1)) cross--;
    const win = a === b ? '同じ金額です。' : a < b ? `借りる方が${yen(b - a)}安く済みます。` : `買う方が${yen(a - b)}安く済みます。`;
    const later = a >= b ? '' : cross <= 120 ? `${cross}日目からは、ずっと買う方が安くなります。` : 'この料金だと、120日たっても借りる方が安いか、同じです。';
    $('c-ans').textContent = `借りると${yen(a)}、買うと${yen(b)}。${win}${later}`;
  }
  // 読み上げは、入力が止まってから1回だけ(1文字ごとに途中の金額を読まないように)
  let timer;
  $('calc').addEventListener('input', () => {
    run();
    clearTimeout(timer);
    timer = setTimeout(() => { $('c-say').textContent = $('c-ans').textContent; }, 800);
  });
  $('calc').addEventListener('submit', (e) => e.preventDefault());
  run();
})();
