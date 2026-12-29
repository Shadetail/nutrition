/* Vegan aisle map — zoomable scatter of products (health vs price-for-nutrition). */
(function () {
  'use strict';

  /* ---------- language (picked in index.html before first paint; Croatian overlay from data.js / method.js) ---------- */
  const LANG = window.LANG === 'hr' && window.NUTRI_HR ? 'hr' : 'en';
  const T = {
    en: {
      chip_title: 'Click to show/hide · double-click to show only this', chip_dash: '· dashed outline: canned or jarred, in the colour of the fresh food',
      hide_nv: n => `Hide the ${n} non-vegan`, best_hides: n => ` (hides ${n})`,
      omitted: n => `${n} not plotted (no value on one of these axes) — see Table`,
      close: 'Close details', not_vegan: 'Not vegan', pack_photo: 'pack photo',
      price: 'Price', unknown: 'unknown', pack: 'Pack', pcs: 'pcs', per_l: 'Per litre', per_kg: 'Per kg', priority: 'Buy priority',
      scores_h: 'Scores (0–100, higher is better)',
      verdict: (role, g) => ['Eat ', ` · scored as a ${role}, per ${g} g serving`],
      verdict_kcal: ['Eat ', ' · scored per 100 kcal, same rules for every product'],
      gist: {
        lead: 'Why this score: ', and: ' and ', and2: ', and ', held: 'Held back by ', also: 'Also ', plus: 'On the plus side: ', fine: 'Nothing much holds it back.',
        good: { p: 'plenty of protein for its calories', pr: 'plenty of protein', wf: 'a whole food with plenty of fibre', w: 'a whole food', whole: 'whole ingredients', mostly: 'mostly whole ingredients', clean: 'almost no salt, saturated fat or sugar', clean2: 'almost no salt or saturated fat', f: 'mostly unsaturated fat', o3: 'omega-3 fats', rich: x => 'lots of ' + x },
        mk: { calcium: 'calcium', b12: 'vitamin B12', d: 'vitamin D', iron: 'iron', zinc: 'zinc', b2: 'riboflavin', c: 'vitamin C', folate: 'folate', potassium: 'potassium' },
        some: ['some saturated fat', 'some salt', 'some sugar'], nut: ['saturated fat', 'salt', 'sugar'],
        bad: { p0: 'little protein for its calories', p1: 'only modest protein for its calories', w0: 'refined ingredients with little fibre', w1: 'only partly whole ingredients', wa: 'a lack of fibre and whole plants', m: 'few of the vitamins and minerals counted here', f: 'mostly saturated fat', ev: (n, x) => `${n} points off for ${x}` },
        main: (what, x) => `Mainly ${what}: ${x}.`,
        per: (g, x, pc, nut) => g >= 250 ? `100 kcal takes ${g} g of it, with ${x} g of ${nut}, ${pc} of a day’s limit` : `100 kcal of it has ${x} g, ${pc} of a day’s limit`,
        serv: (g, x, pc) => `one ${g} g serving has ${x} g, ${pc} of a day’s limit`,
        two: (g, a, b) => (g ? `one ${g} g serving` : '100 kcal of it') + ` has ${a} and ${b} of a day’s limit`,
        cap: n => `That alone keeps it at ${n} or lower.`, sea: 'The salt is natural, from the sea.', sugar: 'Sugar inside whole fruit and vegetables costs no points, because it isn’t linked to harm; juice, syrup and honey count in full.',
        role: n => `Per normal serving it does better: ${n} (By role).`,
      },
      salt_note: f => `Scores are re-computed with your salt setting (×${f}); the explanation below is for ×1.`,
      money_h: 'What the money buys',
      nutrition_h: basis => `Nutrition per ${basis}`,
      energy_aria: (p, c, f) => `Energy from protein ${p}%, carbohydrate ${c}%, fat ${f}%`,
      protein: 'Protein', carbs: 'Carbs', fat: 'Fat', energy: 'Energy', fiber: 'Fiber', salt: 'Salt', sat: 'sat. fat', sugars: 'sugars',
      sat_col: 'Sat. fat', sugars_col: 'Sugars', na: 'n/a', nrv: 'NRV',
      why: 'Full calculation:', ingredients: 'Ingredients:', additives: 'Additives worth knowing:',
      vm: 'Declared vitamins/minerals per 100 g:', price_src: 'Price source:',
      /* generic foods (fresh produce, dried legumes, nuts): kind: 'produce' in data.js */
      vm_typ: 'Typical natural vitamins/minerals per 100 g:', n_src: 'Nutrition source:',
      per_kg_bought: '/kg as bought', edible: (pct, eur) => `${pct} edible → ${eur} per edible kg`,
      footnote_produce: '* Nutri-Score letter computed from the typical nutrition values with the 2023 algorithm; shown for comparison only, it is not part of the health score.',
      footnote_shop: '* Nutri-Score letter computed from the label with the 2023 algorithm; shown for comparison only, it is not part of the health score.',
      kind_aria: 'Kind of food', kind_all: 'All', kind_aisle: 'Vegan aisle', kind_pantry: 'Cans, bread, peanut butter', kind_produce: 'Fresh & basic', kind_animal: 'Meat, fish & dairy',
      kind_title: 'Show one part of the shop, or all of it. “Meat, fish & dairy” also shows the non-vegan foods.',
      best_of: (n, g) => `Best of ${n}: ${g}`, best_not: (g, w) => `${g}: the best pick is ${w}`, similar_h: (n, g) => `Same kind: ${g} (${n})`,
      similar_note: 'Best pick first. Health counts twice as much as price.', lbl_src: 'Label data:', health: 'health',
      footnote: ph => `* Nutri-Score letter computed from the label with the 2023 algorithm; shown for comparison only, it is not part of the health score. Source photos: ${ph}.`,
      col_product: 'Product', col_cat: 'Category', col_band: 'How often',
      full_on: 'Full screen', full_off: 'Exit full screen', show_chart: 'Show on chart',
      fit: 'Fit view', fit_title: 'Zoom the chart to fit the products now shown; filters stay as they are',
      reset: 'Reset view', reset_title: 'Clear the filters (categories, search, non-vegan) and zoom the chart back out',
      arrow_title: nm => `${nm} — click to centre it`,
      band: { staple: 'as a staple', often: 'often', weekly: 'about weekly', occasional: 'occasionally' },
    },
    hr: {
      title: 'Karta veganskog odjela', h1: 'Karta veganskog odjela',
      tab_chart: 'Grafikon', tab_table: 'Tablica', tab_method: 'Kako rade ocjene',
      horizontal: 'Vodoravno', vertical: 'Okomito', search: 'Traži', search_ph: 'Traži naziv ili marku…',
      icon_size: 'Veličina ikona', spread: 'Razmakni preklapanja', reset: 'Poništi prikaz',
      svg_aria: 'Dijagram proizvoda: zdravlje naspram cijene za hranjivost. Prikaz Tablica sadrži iste podatke.',
      hint: 'Kotačić za zumiranje · povuci za pomicanje · prijeđi mišem za detalje · klikni za prikvačivanje',
      chip_title: 'Klik za prikaz/skrivanje · dvoklik za prikaz samo ove kategorije', chip_dash: '· isprekidan obrub: iz konzerve ili staklenke, u boji svježe namirnice',
      hide_nv: n => `Sakrij neveganske (${n})`,
      omitted: n => `Nije prikazano: ${n} (nema vrijednosti na jednoj od ovih osi) — vidi Tablicu`,
      close: 'Zatvori detalje', not_vegan: 'Nije veganski', pack_photo: 'fotografija pakiranja',
      price: 'Cijena', unknown: 'nepoznata', pack: 'Pakiranje', pcs: 'kom', per_l: 'Po litri', per_kg: 'Po kg', priority: 'Prioritet kupnje',
      scores_h: 'Ocjene (0–100, više je bolje)',
      verdict: (role, g) => ['Jesti ', ` · ocijenjeno kao ${role}, po porciji od ${g} g`],
      verdict_kcal: ['Jesti ', ' · ocijenjeno na 100 kcal, ista pravila za sve proizvode'],
      gist: {
        lead: 'Zašto ova ocjena: ', and: ' i ', and2: ' te ', held: 'Ocjenu snižava: ', also: 'Uz to: ', plus: 'Dobre strane: ', fine: 'Ništa bitno ne snižava ocjenu.',
        good: { p: 'mnogo proteina za te kalorije', pr: 'mnogo proteina', wf: 'cjelovita namirnica s puno vlakana', w: 'cjelovita namirnica', whole: 'cjeloviti sastojci', mostly: 'uglavnom cjeloviti sastojci', clean: 'gotovo bez soli, zasićenih masti i šećera', clean2: 'gotovo bez soli i zasićenih masti', f: 'uglavnom nezasićene masti', o3: 'omega-3 masti', rich: x => 'puno ' + x },
        mk: { calcium: 'kalcija', b12: 'vitamina B12', d: 'vitamina D', iron: 'željeza', zinc: 'cinka', b2: 'riboflavina', c: 'vitamina C', folate: 'folata', potassium: 'kalija' },
        some: ['nešto zasićenih masti', 'nešto soli', 'nešto šećera'], nut: ['zasićenih masti', 'soli', 'šećera'],
        bad: { p0: 'malo proteina za te kalorije', p1: 'tek umjereno proteina za te kalorije', w0: 'rafinirani sastojci s malo vlakana', w1: 'samo dijelom cjeloviti sastojci', wa: 'nema vlakana ni cjelovitih biljaka', m: 'malo vitamina i minerala koji se ovdje boduju', f: 'uglavnom zasićene masti', ev: (n, x) => `odbitak ${n} (${x})` },
        main: (what, x) => `Najviše zbog ${what}: ${x}.`,
        per: (g, x, pc, nut) => g >= 250 ? `za 100 kcal treba ${g} g, a u tome je ${x} g ${nut}, ${pc} dnevne granice` : `100 kcal ima ${x} g, ${pc} dnevne granice`,
        serv: (g, x, pc) => `porcija od ${g} g ima ${x} g, ${pc} dnevne granice`,
        two: (g, a, b) => (g ? `porcija od ${g} g` : '100 kcal') + ` ima ${a} i ${b} dnevne granice`,
        cap: n => `Već zbog toga ne može prijeći ${n}.`, sea: 'Sol je prirodna, iz mora.', sugar: 'Šećer u cijelom voću i povrću ne odnosi bodove jer nije povezan sa štetom; sok, sirup i med računaju se u cijelosti.',
        role: n => `Po uobičajenoj porciji prolazi bolje: ${n} (Po ulozi).`,
      },
      salt_ctl: 'Sol', salt_aria: 'Strogost prema soli',
      salt_title: 'Koliko se sol računa u zdravstvenoj ocjeni: ×0,5 je računa upola, ×1 je granica SZO-a, ×1,5 je za polovicu strože',
      salt_note: f => `Ocjene su preračunate s vašom postavkom za sol (×${f}); objašnjenje u nastavku odnosi se na ×1.`,
      hv_kcal: 'Iste kalorije', hv_role: 'Po ulozi', hv_aria: 'Zdravstvena ocjena',
      hv_kcal_title: 'Zdravstvena ocjena na 100 kcal, ista pravila za sve proizvode', hv_role_title: 'Zdravstvena ocjena prema ulozi proizvoda, po porciji',
      money_h: 'Što se dobiva za novac',
      nutrition_h: basis => `Nutritivne vrijednosti na ${basis}`,
      energy_aria: (p, c, f) => `Energija iz proteina ${p} %, ugljikohidrata ${c} %, masti ${f} %`,
      protein: 'Proteini', carbs: 'Ugljikohidrati', fat: 'Masti', energy: 'Energija', fiber: 'Vlakna', salt: 'Sol', sat: 'zasićene masti', sugars: 'šećeri',
      sat_col: 'Zas. masti', sugars_col: 'Šećeri', na: 'n/p', nrv: 'PU',
      why: 'Cijeli izračun:', ingredients: 'Sastojci:', additives: 'Aditivi vrijedni spomena:',
      vm: 'Deklarirani vitamini/minerali na 100 g:', price_src: 'Izvor cijene:',
      vm_typ: 'Tipični prirodni vitamini/minerali na 100 g:', n_src: 'Izvor nutritivnih vrijednosti:',
      per_kg_bought: '/kg pri kupnji', edible: (pct, eur) => `${pct} jestivo → ${eur} po kg jestivog dijela`,
      footnote_produce: '* Nutri-Score slovo izračunato je iz tipičnih nutritivnih vrijednosti algoritmom iz 2023.; prikazano je samo radi usporedbe i nije dio zdravstvene ocjene.',
      footnote_shop: '* Nutri-Score slovo izračunato je iz deklaracije algoritmom iz 2023.; prikazano je samo radi usporedbe i nije dio zdravstvene ocjene.',
      kind_aria: 'Vrsta hrane', kind_all: 'Sve', kind_aisle: 'Veganski odjel', kind_pantry: 'Konzerve, kruh, kikiriki maslac', kind_produce: 'Svježe i osnovno', kind_animal: 'Meso, riba i mliječno',
      kind_title: 'Prikaži jedan dio trgovine ili sve. „Meso, riba i mliječno” prikazuje i neveganske namirnice.',
      best_label: 'Samo najbolji od svake vrste', best_title: 'Kad više marki nudi isto (kukuruz, mahune, maslac od kikirikija…), prikaži samo najbolji izbor. Zdravlje se računa dvostruko više od cijene. Pretraga uvijek prikazuje sve.',
      best_hides: n => ` (skriva ${n})`,
      best_of: (n, g) => `Najbolji od ${n}: ${g}`, best_not: (g, w) => `${g}: najbolji izbor je ${w}`, similar_h: (n, g) => `Ista vrsta: ${g} (${n})`,
      similar_note: 'Najbolji izbor je prvi. Zdravlje se računa dvostruko više od cijene.', lbl_src: 'Deklaracija:', health: 'zdravlje',
      footnote: ph => `* Nutri-Score slovo izračunato je iz deklaracije algoritmom iz 2023.; prikazano je samo radi usporedbe i nije dio zdravstvene ocjene. Izvorne fotografije: ${ph}.`,
      col_product: 'Proizvod', col_cat: 'Kategorija', col_band: 'Koliko često',
      full_on: 'Cijeli zaslon', full_off: 'Izađi iz cijelog zaslona', show_chart: 'Prikaži na grafikonu',
      fit: 'Prikaži sve', fit_title: 'Zumiraj grafikon tako da stanu svi sada prikazani proizvodi; filtri ostaju kakvi jesu',
      reset_title: 'Poništi filtre (kategorije, pretragu, neveganske) i vrati grafikon na početni zum',
      arrow_title: nm => `${nm} — klikni za centriranje`,
      band: { staple: 'kao osnovnu namirnicu', often: 'često', weekly: 'otprilike tjedno', occasional: 'povremeno' },
    },
  };
  const t = k => (T[LANG][k] !== undefined ? T[LANG][k] : T.en[k]);

  if (LANG === 'hr') {
    const H = window.NUTRI_HR, D0 = window.NUTRI;
    Object.assign(D0.meta, H.meta);
    D0.categories.forEach(c => { c.label = H.categories[c.key] || c.label; });
    Object.keys(D0.groups || {}).forEach(g => { D0.groups[g].label = (H.groups || {})[g] || D0.groups[g].label; });
    D0.evidence = H.evidence || D0.evidence;
    D0.scores.forEach(sc => Object.assign(sc, H.scores[sc.path] || {}));
    ['x', 'y'].forEach(ax => H.metrics[ax].forEach(m => Object.assign(D0.metrics[ax].find(o => o.key === m.key) || {}, m)));
    D0.products.forEach(p => { p.name_en_label = p.name; Object.assign(p, H.products[p.id] || {}); });
    if (window.METHOD_HTML_HR) window.METHOD_HTML = window.METHOD_HTML_HR;
    document.title = t('title');
    document.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = t(e.dataset.i18n); });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(e => { e.placeholder = t(e.dataset.i18nPlaceholder); });
    document.querySelectorAll('[data-i18n-aria]').forEach(e => e.setAttribute('aria-label', t(e.dataset.i18nAria)));
  }
  /* ---------- health view: 'kcal' (default: per 100 kcal, same rules for all) or 'role' (per serving, by the product's role).
     Order: ?score= in the URL, then the saved choice. data.js carries the role view in *_r fields; they are swapped in here. */
  const HV = (() => {
    const ok = v => v === 'kcal' || v === 'role';
    const q = new URLSearchParams(location.search).get('score');
    let s = null;
    try { s = localStorage.getItem('score'); } catch (e) { /* storage blocked */ }
    if (ok(q)) { try { localStorage.setItem('score', q); } catch (e) { /* ignore */ } return q; }
    return ok(s) ? s : 'kcal';
  })();
  (D0 => {
    if (HV === 'role') {
      D0.products.forEach(p => {
        if (!p.s_r) return;
        p.s = Object.assign({}, p.s, p.s_r); p.band = p.band_r; p.why = p.why_r; p.priority = p.priority_r;
      });
      D0.metrics.x.forEach(m => { if (m.axis_r) m.axis = m.axis_r; });
    } else {
      D0.scores = D0.scores.filter(sc => sc.only !== 'role');
    }
  })(window.NUTRI);
  document.querySelectorAll('.hv button').forEach(b => {
    b.setAttribute('aria-pressed', String(b.dataset.hv === HV));
    if (LANG === 'hr') b.title = t('hv_' + b.dataset.hv + '_title');
    b.addEventListener('click', () => {
      if (b.dataset.hv === HV) return;
      try { localStorage.setItem('score', b.dataset.hv); } catch (e) { /* the URL below still carries it */ }
      const u = new URL(location.href);
      u.searchParams.set('score', b.dataset.hv);
      u.hash = state.view === 'chart' ? '' : state.view;
      location.href = u.href;
    });
  });

  /* ---------- salt slider (same-calorie view): re-scores every product with salt counted x0.5..x1.5.
     Mirrors the last steps of kcal_scores() in tools/build.py: keep the two in step. ---------- */
  let SALT = 1;
  try { const v = parseFloat(localStorage.getItem('salt')); if (v >= 0.5 && v <= 1.5) SALT = v; /* outside the slider's range (an older saved value): stays x1 */ } catch (e) { /* storage blocked */ }
  // The slider works from rounded inputs. Restore the build's exact defaults on the way back to ×1.
  const defaultScores = window.NUTRI.products.map(p => ({
    overall: p.s.overall, limits: p.s.limits, band: p.band, priority: p.priority,
  }));
  function rescore() {
    const K = window.NUTRI.meta.kcal, c01 = x => Math.max(0, Math.min(1, x));
    window.NUTRI.products.forEach((p, i) => {
      if (!p.k) return;
      if (SALT === 1) {
        const d = defaultScores[i];
        p.s.overall = d.overall; p.s.limits = d.limits;
        p.band = d.band; p.priority = d.priority;
        return;
      }
      const b = p.k.sh.map((s, i) => c01((s * (i === 1 ? SALT : 1) - K.lo) / K.span));
      const L = 100 * (1 - (0.6 * Math.max(...b) + 0.4 * (b[0] + b[1] + b[2]) / 3));
      const raw = K.w.L * L + K.w.P * p.s.protein + K.w.W * p.s.whole + K.w.M * p.s.micro + p.k.bonus;
      const o = b.slice().sort((x, y) => y - x);
      const t1 = c01((o[0] - K.ceil_start) / (1 - K.ceil_start)), t2 = c01((o[1] - K.ceil_start) / (1 - K.ceil_start));
      const ceiling = 100 - (100 - K.cap_one) * t1 - (K.cap_one - K.cap_two) * t1 * t2;
      const overall = Math.min(p.k.max || 100, Math.max(0, Math.min(100, Math.min(raw, ceiling) + p.k.adj)));
      p.s.limits = L; p.s.overall = overall;
      p.band = K.bands.find(x => overall >= x[0])[1];
      p.priority = p.s.value != null ? Math.sqrt(overall * p.s.value) : null;
    });
  }
  if (HV === 'kcal' && SALT !== 1) rescore();

  /* switching reloads the page in the other language, keeping the open view */
  document.querySelectorAll('.lang button').forEach(b => {
    b.setAttribute('aria-pressed', String(b.dataset.lang === LANG));
    b.addEventListener('click', () => {
      if (b.dataset.lang === LANG) return;
      try { localStorage.setItem('lang', b.dataset.lang); } catch (e) { /* storage blocked: the URL below still carries it */ }
      const u = new URL(location.href);
      u.searchParams.set('lang', b.dataset.lang);
      u.hash = state.view === 'chart' ? '' : state.view;
      location.href = u.href;
    });
  });
  /* numbers: decimal comma and trailing € in Croatian */
  const dc = s => (LANG === 'hr' ? String(s).replace('.', ',') : String(s));
  const euro = s => (LANG === 'hr' ? dc(s) + ' €' : '€' + s);

  const D = window.NUTRI;
  const P = D.products;
  const CAT = new Map(D.categories.map(c => [c.key, c]));
  const MX = D.metrics.x, MY = D.metrics.y;
  const $ = s => document.querySelector(s);

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  const get = (p, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), p);
  const finite = v => typeof v === 'number' && isFinite(v);
  const num = (v, d) => (finite(v) ? dc((+v.toFixed(d)).toString()) : '—');
  const FMT = {
    score: v => (finite(v) ? Math.round(v).toString() : '—'),
    eur: v => (finite(v) ? euro(v >= 100 ? v.toFixed(0) : v.toFixed(2)) : '—'),
    g: v => (finite(v) ? num(v, 1) + ' g' : '—'),
    kcal: v => (finite(v) ? Math.round(v) + ' kcal' : '—'),
    num: v => num(v, 1),
    pct: v => (finite(v) ? Math.round(v) + (LANG === 'hr' ? ' %' : '%') : '—'),
  };
  const fmtBy = m => FMT[m.fmt] || FMT.num;
  const catColor = p => `var(--c${(CAT.get(p.cat) || { slot: 1 }).slot})`;
  const initials = p => (p.name || p.id).replace(/[^\p{L}\p{N}]/gu, '').slice(0, 2); // stand-in for a missing icon
  const pname = p => (p.kind === 'produce' ? p.name : `${p.brand} ${p.name}`.trim()); // generic foods have a kind, not a brand
  const iconSrc = p => `icons/${p.pic != null && p.pic !== 'own' ? p.pic || 'g_' + p.dup : p.id}.jpg`; // pic: 'own' photo, '' = the picture of its kind
  /* an <img> icon whose file is missing becomes a coloured circle with the initials */
  const iconImg = (p, cls) => {
    const im = el('img', cls); im.src = iconSrc(p); im.alt = '';
    im.addEventListener('error', () => { const s = el('span', 'ini-img' + (cls ? ' ' + cls : ''), initials(p)); im.replaceWith(s); }, { once: true });
    return im;
  };

  const categories = D.categories.filter(c => P.some(p => p.cat === c.key));
  const state = {
    x: MX[0].key, y: MY[0].key,
    cats: new Set(categories.map(c => c.key)),
    q: '', r: 22, spread: true, hideNV: true, best: true, autoNV: false,
    pinned: null, panel: false, hover: null,
    t: d3.zoomIdentity,
    view: 'chart',
    sort: { key: 'priority', dir: -1 },
  };

  /* ---------- controls ---------- */
  $('#subtitle').textContent = D.meta.subtitle;

  function fillSelect(sel, metrics, cur) {
    const groups = new Map();
    metrics.forEach(m => {
      const g = m.group || '';
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(m);
    });
    groups.forEach((ms, g) => {
      const parent = g ? sel.appendChild(Object.assign(document.createElement('optgroup'), { label: g })) : sel;
      ms.forEach(m => {
        const o = el('option', null, m.label);
        o.value = m.key;
        parent.appendChild(o);
      });
    });
    sel.value = cur;
  }
  fillSelect($('#sel-x'), MX, state.x);
  fillSelect($('#sel-y'), MY, state.y);
  $('#sel-x').addEventListener('change', e => { state.x = e.target.value; resetZoom(); });
  $('#sel-y').addEventListener('change', e => { state.y = e.target.value; resetZoom(); });

  const chips = $('#chips');
  /* kind of food: packaged products vs generic foods (categories with kind 'produce'); a shortcut that sets the category chips */
  const KIND = { all: categories.map(c => c.key) };
  ['aisle', 'pantry', 'produce', 'animal'].forEach(k => { const cs = categories.filter(c => (c.kind || 'aisle') === k).map(c => c.key); if (cs.length) KIND[k] = cs; });
  const kinds = Object.keys(KIND).length > 2 ? el('div', 'kinds') : null;
  if (kinds) {
    kinds.setAttribute('role', 'group'); kinds.setAttribute('aria-label', t('kind_aria')); kinds.title = t('kind_title');
    Object.keys(KIND).forEach(k => {
      const b = el('button', null, t('kind_' + k));
      b.type = 'button'; b.dataset.kind = k;
      b.addEventListener('click', () => {
        state.cats = new Set(KIND[k]);
        // asking for meat, fish & dairy means wanting to see them: the non-vegan filter opens, and closes again on the way back
        if (k === 'animal' && state.hideNV) { state.hideNV = false; state.autoNV = true; }
        else if (k !== 'animal' && state.autoNV) { state.hideNV = true; state.autoNV = false; }
        $('#hide-nv').checked = state.hideNV;
        syncChips(); render();
      });
      kinds.append(b);
    });
    chips.appendChild(kinds);
  }
  categories.forEach(c => {
    const b = el('button', 'chip');
    b.type = 'button';
    b.style.setProperty('--k', `var(--c${c.slot})`);
    b.setAttribute('aria-pressed', 'true');
    b.title = t('chip_title') + (c.dash ? ' ' + t('chip_dash') : '');
    b.append(el('span', 'dot' + (c.dash ? ' dash' : '')), el('span', null, c.label), el('span', 'n'));
    b.addEventListener('click', () => {
      state.cats.has(c.key) ? state.cats.delete(c.key) : state.cats.add(c.key);
      syncChips(); render();
    });
    b.addEventListener('dblclick', () => {
      state.cats = new Set([c.key]);
      syncChips(); render();
    });
    b.dataset.key = c.key;
    chips.appendChild(b);
  });

  /* ---------- best of each kind: when several brands sell the same thing (group `dup`), keep only the best pick.
     pick = cube root of health² × value for money: health counts twice as much as price, with the scores now on screen
     (health view, salt setting). The value here may pass 100 (the shown value score stops there), or the price would not count
     between two cheap brands. Chosen among what the non-vegan filter lets through. A search always shows every match. */
  let hiddenDup = new Set();
  const [V_BEST, V_WORST] = D.meta.value;
  const pickValue = p => Math.max(1, 100 * Math.log(V_WORST / p.c.day) / Math.log(V_WORST / V_BEST));
  const pickScore = p => (p.c.day ? Math.cbrt(p.s.overall * p.s.overall * pickValue(p)) : -1);
  const byPick = (a, b) => pickScore(b) - pickScore(a) || (a.c.day || 1e9) - (b.c.day || 1e9) || b.s.overall - a.s.overall;
  const groupOf = p => (p.dup && D.groups && D.groups[p.dup] ? P.filter(q => q.dup === p.dup && !(state.hideNV && q.vegan === false)).sort(byPick) : []);
  function refreshBest() {
    hiddenDup = new Set();
    Object.keys(D.groups || {}).forEach(g => {
      P.filter(p => p.dup === g && !(state.hideNV && p.vegan === false)).sort(byPick).slice(1).forEach(p => hiddenDup.add(p.id));
    });
    const txt = $('#best-n');
    if (txt) txt.textContent = t('best_hides')(P.filter(p => hiddenDup.has(p.id) && state.cats.has(p.cat)).length);
  }

  function syncChips() {
    if (!state.cats.size) state.cats = new Set(KIND.all);
    refreshBest();
    chips.querySelectorAll('.chip').forEach(b => {
      b.hidden = state.hideNV && !P.some(p => p.cat === b.dataset.key && p.vegan !== false); // nothing in it while non-vegan foods are hidden
      b.setAttribute('aria-pressed', String(state.cats.has(b.dataset.key)));
      b.querySelector('.n').textContent = P.filter(p => p.cat === b.dataset.key && !(state.hideNV && p.vegan === false) && !(state.best && !state.q && hiddenDup.has(p.id))).length; // what the chip would show
    });
    if (kinds) kinds.querySelectorAll('button').forEach(b => { // pressed when the chips show exactly that kind
      const want = KIND[b.dataset.kind];
      b.setAttribute('aria-pressed', String(want.length === state.cats.size && want.every(k => state.cats.has(k))));
    });
  }
  /* a reload can restore old form values: the controls follow the state, not the other way round */
  $('#search').value = state.q; $('#size').value = state.r; $('#spread').checked = state.spread;
  syncChips();
  $('#search').addEventListener('input', e => { state.q = e.target.value.trim().toLowerCase(); syncChips(); render(); });
  $('#size').addEventListener('input', e => { state.r = +e.target.value; draw(); });
  $('#spread').addEventListener('change', e => { state.spread = e.target.checked; draw(); });
  if (HV === 'kcal') {
    const showSalt = () => { $('#salt-val').textContent = '×' + dc(SALT.toFixed(2)); };
    $('#salt').value = SALT; showSalt();
    if (LANG === 'hr') $('#salt-label').title = t('salt_title');
    $('#salt').addEventListener('input', e => {
      SALT = Math.round(+e.target.value * 100) / 100; showSalt(); rescore(); syncChips();
      try { localStorage.setItem('salt', SALT); } catch (err) { /* not saved */ }
      render();
      tip.dataset.id = ''; // cached tooltip shows the old numbers
      const d = $('#detail');
      if (state.pinned && d.children.length > 2) { // keep the two buttons, rebuild the card
        while (d.children.length > 2) d.lastChild.remove();
        d.append(card(nodeById.get(state.pinned).p, true));
      }
    });
  } else {
    $('#salt-label').hidden = true;
  }
  const nvCount = P.filter(p => p.vegan === false).length;
  if (nvCount) {
    $('#nv-label').hidden = false;
    $('#nv-text').textContent = t('hide_nv')(nvCount);
    $('#hide-nv').checked = state.hideNV;
    $('#hide-nv').addEventListener('change', e => { state.hideNV = e.target.checked; state.autoNV = false; syncChips(); render(); });
  }
  if (Object.keys(D.groups || {}).length) {
    try { state.best = localStorage.getItem('best') !== '0'; } catch (e) { /* storage blocked: on */ }
    $('#best-label').hidden = false;
    $('#best').checked = state.best;
    if (LANG === 'hr') $('#best-label').title = t('best_title');
    $('#best').addEventListener('change', e => {
      state.best = e.target.checked;
      try { localStorage.setItem('best', state.best ? '1' : '0'); } catch (err) { /* not saved */ }
      syncChips(); render();
    });
    syncChips();
  }
  $('#reset').addEventListener('click', () => {
    state.cats = new Set(KIND.all);
    state.q = ''; $('#search').value = '';
    state.hideNV = true; state.autoNV = false; $('#hide-nv').checked = true;
    syncChips(); resetZoom();
  });
  $('#reset').title = t('reset_title');
  $('#fit').title = t('fit_title');
  $('#fit').addEventListener('click', () => fitView());

  document.querySelectorAll('.views button').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
  function setView(v) {
    state.view = v;
    document.body.dataset.view = v;
    document.querySelectorAll('.views button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.view === v)));
    ['chart', 'table', 'method'].forEach(k => { $('#view-' + k).hidden = k !== v; });
    document.querySelector('.controls').style.display = v === 'method' ? 'none' : '';
    $('#fit').hidden = v !== 'chart'; // it only moves the chart
    hideTip();
    syncDetail();
    if (v === 'chart') { resize(); }
    if (v === 'table') renderTable();
  }

  const tuckedAway = id => state.best && !state.q && hiddenDup.has(id);
  const matches = p =>
    state.cats.has(p.cat) && !(state.hideNV && p.vegan === false) && !(tuckedAway(p.id) && p.id !== state.pinned) && // the product whose card is open stays on the chart
    (!state.q || (p.brand + ' ' + p.name + ' ' + (p.name_full || '') + ' ' + (p.name_en || '') + ' ' + (p.name_en_label || '') + ' ' + (p.type || '')).toLowerCase().includes(state.q));

  /* ---------- chart scaffolding ---------- */
  const svg = d3.select('#svg');
  const M_WIDE = { l: 66, r: 22, t: 36, b: 50, title: 12 }, M_NARROW = { l: 50, r: 10, t: 34, b: 42, title: 9 };
  const M = { ...M_WIDE };
  let W = 800, H = 500;
  const defs = svg.append('defs');
  defs.append('clipPath').attr('id', 'round').attr('clipPathUnits', 'objectBoundingBox')
    .append('circle').attr('cx', 0.5).attr('cy', 0.5).attr('r', 0.5);
  const plotClip = defs.append('clipPath').attr('id', 'plotclip').append('rect');
  const gGrid = svg.append('g').attr('class', 'grid');
  const gBands = svg.append('g').attr('class', 'bands');
  const gX = svg.append('g').attr('class', 'axis axis-x');
  const gY = svg.append('g').attr('class', 'axis axis-y');
  const tX = svg.append('text').attr('class', 'axis-title').attr('text-anchor', 'end');
  const tY = svg.append('text').attr('class', 'axis-title').attr('text-anchor', 'start');
  const gPlot = svg.append('g').attr('clip-path', 'url(#plotclip)');
  const gLead = gPlot.append('g');
  const gNodes = gPlot.append('g');

  const nodes = P.map(p => ({ p, id: p.id, x: 0, y: 0, tx: 0, ty: 0, show: false }));
  const nodeById = new Map(nodes.map(n => [n.id, n]));
  const nodeSel = gNodes.selectAll('g.node').data(nodes, d => d.id).join(enter => {
    const g = enter.append('g').attr('class', d => 'node' + ((CAT.get(d.p.cat) || {}).dash ? ' dash' : '')).style('--k', d => catColor(d.p));
    g.append('circle').attr('class', 'halo');
    g.append('circle').attr('class', 'ring');
    g.append('text').attr('class', 'ini').text(d => initials(d.p)); // shows only where the icon image is missing (the image covers it)
    g.append('image').attr('clip-path', 'url(#round)') // its file is set when the icon is first shown (draw)
      .attr('preserveAspectRatio', 'xMidYMid slice')
      .on('error', function () { this.style.display = 'none'; }); // no icon file: the initials stay visible instead of a broken-image glyph
    const nv = g.filter(d => d.p.vegan === false).classed('nonvegan', true).append('g').attr('class', 'nv');
    nv.append('circle').attr('r', 7);
    nv.append('path').attr('d', 'M-3,-3L3,3M3,-3L-3,3');
    return g;
  });

  /* off-screen arrows (placed by placeArrows): above the icons, outside the plot clip */
  const ARROW_IN = 9; // px from the plot edge to an arrow's centre
  let arrowTop = ARROW_IN; // more when band names (OFTEN, WEEKLY...) run along the top edge: arrows go below them
  let arrowOrder = '';
  const gArrows = svg.append('g').attr('class', 'offarrows');
  gArrows.selectAll('g.offarrow').data(nodes, d => d.id).join(enter => {
    const g = enter.append('g').attr('class', 'offarrow').style('--k', d => catColor(d.p)).style('display', 'none');
    g.append('circle').attr('class', 'hit').attr('r', 12); // finger-sized, and it does not shrink with the arrow
    g.append('path').attr('d', 'M8.5,0L-5.5,-7.5L-2,0L-5.5,7.5Z');
    g.append('title').text(d => t('arrow_title')(pname(d.p)));
    return g;
  })
    .each(function (d) { d.arrow = this; d.arrowPath = this.querySelector('path'); d.arrowOn = false; })
    .on('pointermove', ev => { // the chart's own hover would show a card for an icon under the arrow
      ev.stopPropagation();
      if (state.hover) { state.hover = null; nodeSel.classed('hover', false); sizeNodes(); }
      svg.classed('over', false);
      hideTip();
    })
    .on('click', (ev, d) => { ev.stopPropagation(); hideTip(); centreOn(d); }); // a drag that starts here still pans (d3.zoom on the svg)

  let x0, y0, xs, ys, delaunay = null, shown = [];

  /* Un-stacking is solved for one zoom level and kept as each icon's offset (ox, oy) from its true position.
     Panning moves the true positions only, so the offsets are reused as they are. During a zoom gesture they
     are solved again only once the scale has moved by RESOLVE_STEP, and a last time when the gesture ends;
     the icons then glide to the new offsets instead of jumping. */
  const RESOLVE_STEP = Math.log(1.3);
  const GLIDE_MS = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220;
  const layout = { sig: null, k: 1 };
  let gesture = false, glide = 0;

  function metric(list, key) { return list.find(m => m.key === key) || list[0]; }

  /* an axis title that would not fit (phones) falls back to the metric's short label */
  const FULL_BTN = 44;
  const fits = new Map();
  function fitTitle(node, full, short, max) {
    const key = full + '|' + Math.round(max);
    if (!fits.has(key)) {
      const len = node.text(full).node().getComputedTextLength();
      if (!len) return full; // chart not laid out (another view is open): nothing to measure yet
      fits.set(key, len <= max);
    }
    return fits.get(key) ? full : short;
  }

  function baseScales() {
    const xm = metric(MX, state.x), ym = metric(MY, state.y);
    const mk = (m, range) => {
      const vals = P.map(p => get(p, m.path)).filter(v => finite(v) && (m.scale !== 'log' || v > 0));
      let lo = d3.min(vals), hi = d3.max(vals);
      if (lo === undefined) { lo = m.scale === 'log' ? 0.1 : 0; hi = 1; }
      if (m.scale === 'log') {
        if (m.cap && hi > m.cap) hi = m.cap;
        return d3.scaleLog().domain([lo / 1.3, hi * 1.35]).range(range).clamp(false);
      }
      if (m.scale === 'zero') { // prices: linear from 0, so twice as high is twice the price. The dearest 5 % start above the edge, where arrows point to them
        hi = d3.quantile(vals.sort(d3.ascending), 0.95) * 1.08;
        return d3.scaleLinear().domain([-hi * 28 / Math.abs(range[1] - range[0]), hi]).range(range); // 28 px below 0 so an icon at €0 is whole
      }
      if (m.domain) { lo = m.domain[0]; hi = m.domain[1]; }
      const pad = (hi - lo || 1) * 0.05;
      return d3.scaleLinear().domain([lo - pad, hi + pad]).range(range);
    };
    x0 = mk(xm, [M.l, W - M.r]);
    y0 = mk(ym, [H - M.b, M.t]);
  }

  const zoom = d3.zoom().scaleExtent([0.7, 60])
    .on('start', () => { gesture = true; svg.classed('dragging', true); })
    .on('end', () => { gesture = false; svg.classed('dragging', false); if (state.t.k !== layout.k) draw(); })
    .on('zoom', e => { state.t = e.transform; hideTip(); draw(); });
  svg.call(zoom).on('dblclick.zoom', null);

  function resetZoom() {
    baseScales();
    svg.call(zoom.transform, d3.zoomIdentity);
    render();
  }

  /* animated zoom moves: the glide's ease-out, a little longer because the whole view travels */
  const ZOOM_MS = GLIDE_MS ? 450 : 0;
  function zoomMove(fn, ...args) {
    hideTip();
    if (ZOOM_MS) svg.transition().duration(ZOOM_MS).ease(d3.easeCubicOut).call(fn, ...args);
    else svg.call(fn, ...args);
  }
  /* pan (same zoom) so that this icon sits in the middle of the plot */
  function centreOn(n) {
    if (!n.show) return;
    zoomMove(zoom.translateTo, ...state.t.invert([n.x, n.y]));
  }

  /* Fit view: the largest uniform zoom (within scaleExtent) at which every icon shown now fits the plot, centred.
     Use the same unpanned coordinates as solve(). Even tiny changes from inverting the current transform
     can change the order in which the collision simulation resolves a dense cluster. */
  const FIT_AIR = 10; // px between the outermost icon's halo and the plot edge
  function fitView() {
    if (!x0 || !shown.length) return; // nothing shown: leave the view alone
    const [kMin, kMax] = zoom.scaleExtent();
    const pad = state.r + 3.5 + FIT_AIR;
    const aw = W - M.l - M.r - 2 * pad, ah = H - M.t - M.b - 2 * pad;
    const span = (list, key) => {
      const [lo, hi] = d3.extent(list, n => n[key]);
      return hi - lo;
    };
    // on a price axis the few dearest foods start above the edge (baseScales); framing them would squeeze everything else
    const inside = shown.map(n => metric(MY, state.y).scale !== 'zero' || n.by >= M.t), some = inside.some(Boolean), framed = list => (some ? list.filter((n, i) => inside[i]) : list);
    const dx = span(framed(shown), 'bx'), dy = span(framed(shown), 'by');
    const oneSpot = dx < 1e-6 && dy < 1e-6;
    let k = oneSpot ? state.t.k : Math.min(dx ? aw / dx : kMax, dy ? ah / dy : kMax);
    k = Math.max(kMin, Math.min(kMax, k));

    // Measure the actual layout at each zoom. Offsets can change non-monotonically in a dense
    // cluster, so keep the least clipped result if the requested padding is impossible.
    let best;
    const attempts = 5;
    for (let pass = 1; pass <= attempts; pass++) {
      const layout = framed(relax(k, state.r));
      const [x1, x2] = d3.extent(layout, n => n.x), [y1, y2] = d3.extent(layout, n => n.y);
      const ex = x2 - x1 - aw, ey = y2 - y1 - ah, overflow = Math.max(ex, ey);
      if (!best || overflow < best.overflow) {
        best = { k, overflow, x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
      }
      // Allow the spread to use part of the padding, provided both halos still fit.
      if (oneSpot || !state.spread || overflow <= FIT_AIR || k === kMin) break;
      const reduction = Math.max(dx ? ex / dx : 0, dy ? ey / dy : 0);
      k = pass === attempts - 1 || !reduction ? kMin : Math.max(kMin, k - reduction);
    }
    const tx = (M.l + W - M.r) / 2 - best.x, ty = (M.t + H - M.b) / 2 - best.y;
    zoomMove(zoom.transform, d3.zoomIdentity.translate(tx, ty).scale(best.k));
  }

  function resize() {
    const r = $('#plot').getBoundingClientRect();
    if (r.width < 50 || r.height < 50) return;
    W = r.width; H = r.height;
    Object.assign(M, W < 560 ? M_NARROW : M_WIDE);
    Object.assign($('#omitted').style, { left: (M.l + 8) + 'px', bottom: (M.b + 32) + 'px' }); // one line above the corner cue
    svg.attr('viewBox', `0 0 ${W} ${H}`);
    plotClip.attr('x', M.l + 1).attr('y', M.t - 4).attr('width', W - M.l - M.r + 20).attr('height', H - M.t - M.b + 4);
    zoom.extent([[M.l, M.t], [W - M.r, H - M.b]]);
    baseScales();
    render();
  }
  new ResizeObserver(resize).observe($('#plot'));

  function render() { draw(); if (state.view === 'table') renderTable(); }

  function draw() {
    if (!x0) return;
    const xm = metric(MX, state.x), ym = metric(MY, state.y);
    xs = state.t.rescaleX(x0); ys = state.t.rescaleY(y0);

    /* axes + grid */
    const xt = xs.ticks(Math.max(4, Math.round(W / 110)));
    let yt = ys.ticks(Math.max(4, Math.round(H / 70)));
    let yfmt = fmtAxis(ym);
    if (ym.scale === 'log') yt = logTicks(ys);
    if (ym.scale === 'zero') yt = yt.filter(v => v >= 0);
    gX.attr('transform', `translate(0,${H - M.b})`).call(d3.axisBottom(xs).tickValues(xt).tickFormat(fmtAxis(xm)).tickSizeOuter(0));
    gY.attr('transform', `translate(${M.l},0)`).call(d3.axisLeft(ys).tickValues(yt).tickFormat(yfmt).tickSizeOuter(0));
    gGrid.selectAll('line.gx').data(xt).join('line').attr('class', 'gx')
      .attr('x1', v => xs(v)).attr('x2', v => xs(v)).attr('y1', M.t).attr('y2', H - M.b);
    gGrid.selectAll('line.gy').data(yt).join('line').attr('class', 'gy')
      .attr('y1', v => ys(v)).attr('y2', v => ys(v)).attr('x1', M.l).attr('x2', W - M.r);
    const bands = xm.bands && D.meta.bands ? D.meta.bands.map((b, i, a) => ({ ...b, to: i + 1 < a.length ? a[i + 1].from : 100 })) : [];
    const bx = v => Math.max(M.l, Math.min(W - M.r, xs(v)));
    gBands.selectAll('line').data(bands.filter(b => b.from > 0 && xs(b.from) > M.l && xs(b.from) < W - M.r)).join('line')
      .attr('x1', b => xs(b.from)).attr('x2', b => xs(b.from)).attr('y1', M.t).attr('y2', H - M.b);
    gBands.selectAll('text').data(bands.filter(b => bx(b.to) - bx(b.from) > b.label.length * 7.8 + 10)).join('text') // ~7.7 px a letter
      .attr('x', b => (bx(b.from) + bx(b.to)) / 2).attr('y', M.t + 15).attr('text-anchor', 'middle').text(b => b.label);
    arrowTop = gBands.selectAll('text').size() ? 28 : ARROW_IN;
    tX.attr('x', W - M.r).attr('y', H - M.title).text(fitTitle(tX, xm.axis || xm.label, xm.label, W - M.r - 8));
    tY.attr('x', 10).attr('y', 17).text(fitTitle(tY, ym.axis || ym.label, ym.short || ym.label, W - 10 - FULL_BTN));

    /* which products are plotted */
    const omitted = [];
    nodes.forEach(n => {
      const vx = get(n.p, xm.path), vy = get(n.p, ym.path);
      const ok = finite(vx) && finite(vy) && (xm.scale !== 'log' || vx > 0) && (ym.scale !== 'log' || vy > 0);
      n.match = matches(n.p);
      n.show = ok && n.match;
      if (!ok && n.match) omitted.push(n.p);
      if (ok) {
        n.bx = x0(vx); n.by = y0(vy);
        n.tx = state.t.applyX(n.bx); n.ty = state.t.applyY(n.by);
      }
    });
    shown = nodes.filter(n => n.show);
    const r = state.r;
    const sig = [state.spread, r, state.x, state.y, SALT, W, H, shown.map(n => n.id).join()].join('|');
    const k = state.t.k, fresh = sig !== layout.sig;
    if (fresh || (k !== layout.k && (!gesture || Math.abs(Math.log(k / layout.k)) > RESOLVE_STEP))) {
      solve(r);
      layout.sig = sig; layout.k = k;
      glideTo(fresh || !state.spread ? 0 : GLIDE_MS); // a new set of icons, size or axis snaps; a zoom glides
    }

    nodeSel.style('display', d => (d.show ? null : 'none'))
      .classed('pinned', d => d.id === state.pinned)
      .classed('hover', d => d.id === state.hover);
    nodeSel.each(function (d) { if (d.show && !d.pic) { d.pic = true; this.querySelector('image').setAttribute('href', iconSrc(d.p)); } });
    sizeNodes();
    placeNodes();

    /* corner cues: where "good" is */
    const cg = $('#corner-good'), cb = $('#corner-bad');
    if (xm.good && ym.good) {
      const goodRight = xm.good === 'high', goodBottom = ym.good === 'low';
      place(cg, goodRight, goodBottom, bands.length); place(cb, !goodRight, !goodBottom, bands.length);
      cg.replaceChildren(el('b', null, D.meta.corner_good[0]), document.createTextNode(' ' + D.meta.corner_good[1]));
      cb.replaceChildren(el('b', null, D.meta.corner_bad[0]), document.createTextNode(' ' + D.meta.corner_bad[1]));
      cg.hidden = cb.hidden = false;
    } else { cg.hidden = cb.hidden = true; }

    const om = $('#omitted');
    if (omitted.length) {
      om.textContent = t('omitted')(omitted.length);
      om.title = omitted.map(pname).join('\n');
    } else { om.textContent = ''; om.title = ''; }
  }

  /* target offsets (gx, gy) for the icons now shown; always solved from the true positions, so a view has one picture */
  function solve(r) {
    relax(state.t.k, r).forEach((s, i) => { shown[i].gx = s.x - s.tx; shown[i].gy = s.y - s.ty; });
  }
  /* Always solve before translation, so the offsets depend only on the products and zoom. */
  function relax(k, r) {
    const list = shown.map(({ bx, by }) => ({ tx: k * bx, ty: k * by, x: k * bx, y: k * by }));
    if (state.spread && list.length > 1) {
      const sim = d3.forceSimulation(list)
        .force('x', d3.forceX(d => d.tx).strength(0.22))
        .force('y', d3.forceY(d => d.ty).strength(0.22))
        .force('collide', d3.forceCollide(r + 3).iterations(3))
        .stop();
      const floor = metric(MY, state.y).scale === 'zero' ? k * y0(0) : Infinity; // crowding must not push a cheap food below a price of 0
      for (let i = 0; i < 60; i++) { sim.tick(); list.forEach(d => { if (d.y > floor) { d.y = floor; d.vy = 0; } }); }
    }
    return list;
  }
  function glideTo(ms) {
    cancelAnimationFrame(glide); glide = 0;
    if (!ms) { shown.forEach(n => { n.ox = n.gx; n.oy = n.gy; }); return; }
    const t0 = performance.now();
    shown.forEach(n => { n.sx = n.ox; n.sy = n.oy; });
    const step = now => {
      const u = Math.max(0, Math.min(1, (now - t0) / ms)), e = 1 - Math.pow(1 - u, 3);
      shown.forEach(n => { n.ox = n.sx + (n.gx - n.sx) * e; n.oy = n.sy + (n.gy - n.sy) * e; });
      placeNodes();
      glide = u < 1 ? requestAnimationFrame(step) : 0;
    };
    glide = requestAnimationFrame(step);
  }
  /* true position + current offset -> screen; cheap enough to run every frame of a pan or a glide */
  function placeNodes() {
    shown.forEach(n => { n.x = n.tx + n.ox; n.y = n.ty + n.oy; });
    delaunay = shown.length ? d3.Delaunay.from(shown, d => d.x, d => d.y) : null;
    nodeSel.attr('transform', d => `translate(${d.x},${d.y})`);
    const led = shown.filter(n => Math.hypot(n.ox, n.oy) > state.r * 0.55);
    gLead.selectAll('line').data(led, d => d.id).join('line').attr('class', 'leader')
      .attr('x1', d => d.x).attr('y1', d => d.y).attr('x2', d => d.tx).attr('y2', d => d.ty);
    gLead.selectAll('circle').data(led, d => d.id).join('circle').attr('class', 'anchor').attr('r', 2)
      .attr('cx', d => d.tx).attr('cy', d => d.ty);
    placeArrows();
  }

  /* an icon shown under the filters but outside the plot gets an arrow on the plot's edge: its position clamped to the
     plot rectangle, turned toward it. Far ones are smaller and fainter, and nearer ones are drawn on top. The arrow
     nodes are made once (one per product) and only moved, so this runs every frame of a pan, zoom or glide. */
  function placeArrows() {
    const L = M.l + ARROW_IN, R = W - M.r - ARROW_IN, T0 = M.t + arrowTop, B = H - M.b - ARROW_IN;
    const reach = 0.5 * Math.hypot(W - M.l - M.r, H - M.t - M.b);
    /* an icon still mostly in sight needs no arrow: it counts as off once its centre is 0.4 r past the clip (#plotclip),
       i.e. about a quarter of it still shows */
    const g = state.r * 0.4, cL = M.l + 1 - g, cR = W - M.r + 21 + g, cT = M.t - 4 - g, cB = H - M.b + g;
    const on = [];
    nodes.forEach(n => {
      const off = n.show && (n.x < cL || n.x > cR || n.y < cT || n.y > cB);
      if (!off) {
        if (n.arrowOn) { n.arrow.style.display = 'none'; n.arrowOn = false; }
        return;
      }
      const ax = Math.max(L, Math.min(R, n.x)), ay = Math.max(T0, Math.min(B, n.y));
      const dx = n.x - ax, dy = n.y - ay, dist = Math.hypot(dx, dy);
      const far = dist / (dist + reach); // 0 just past the edge .. towards 1 far away
      n.arrow.setAttribute('transform', `translate(${ax.toFixed(1)},${ay.toFixed(1)}) rotate(${(Math.atan2(dy, dx) * 180 / Math.PI).toFixed(1)})`);
      n.arrowPath.setAttribute('transform', `scale(${(1 - 0.4 * far).toFixed(2)})`);
      n.arrow.style.opacity = (0.95 - 0.5 * far).toFixed(2);
      if (!n.arrowOn) { n.arrow.style.display = ''; n.arrowOn = true; }
      n.arrowRank = Math.round(dist / 40); // coarse, so the order rarely changes while panning
      on.push(n);
    });
    on.sort((a, b) => b.arrowRank - a.arrowRank);
    const order = on.map(n => n.id).join('\n');
    if (order !== arrowOrder) { arrowOrder = order; on.forEach(n => gArrows.node().appendChild(n.arrow)); }
  }

  /* hovered / pinned icons grow so they stand out of a cluster */
  function sizeNodes() {
    const rr = d => state.r * (d.id === state.hover ? 1.45 : d.id === state.pinned ? 1.25 : 1);
    nodeSel.select('.halo').attr('r', d => rr(d) + 3.5);
    nodeSel.select('.ring').attr('r', d => rr(d) + 1.25);
    nodeSel.select('.ini').style('font-size', d => (rr(d) * 0.85).toFixed(1) + 'px');
    nodeSel.select('image').attr('x', d => -rr(d)).attr('y', d => -rr(d)).attr('width', d => 2 * rr(d)).attr('height', d => 2 * rr(d));
    nodeSel.select('.nv').attr('transform', d => `translate(${rr(d) * 0.74},${-rr(d) * 0.74})`);
  }
  function place(node, right, bottom, hasBands) {
    node.style.left = right ? '' : (M.l + 8) + 'px';
    node.style.right = right ? (M.r + 6) + 'px' : '';
    node.style.top = bottom ? '' : (M.t + (hasBands ? 26 : 6)) + 'px';
    node.style.bottom = bottom ? (M.b + 8) + 'px' : '';
  }
  /* log ticks that stay readable at any zoom: 1-2-5 when wide, denser when narrow, linear when very narrow */
  function logTicks(scale) {
    let [lo, hi] = scale.domain();
    if (lo > hi) [lo, hi] = [hi, lo];
    const ratio = hi / lo;
    if (ratio < 2.2) return d3.ticks(lo, hi, 6);
    const mant = ratio > 8 ? [1, 2, 5] : [1, 1.5, 2, 3, 4, 5, 6, 8];
    const out = [];
    for (let e = Math.floor(Math.log10(lo)); e <= Math.ceil(Math.log10(hi)); e++)
      mant.forEach(m => { const v = m * Math.pow(10, e); if (v >= lo && v <= hi) out.push(+v.toPrecision(6)); });
    return out;
  }
  function fmtAxis(m) {
    if (m.fmt === 'eur') return v => euro(d3.format('~g')(+v.toPrecision(3)));
    return v => dc(d3.format('~g')(v));
  }

  /* ---------- hover / pin ---------- */
  function nodeAt(ev) {
    if (!delaunay) return null;
    const [mx, my] = d3.pointer(ev, svg.node());
    const i = delaunay.find(mx, my);
    const n = shown[i];
    return n && Math.hypot(n.x - mx, n.y - my) <= state.r + 7 ? n : null;
  }
  svg.on('pointermove', ev => {
    if (ev.buttons) return;
    const n = nodeAt(ev);
    svg.classed('over', !!n);
    if ((n && n.id) !== state.hover) {
      state.hover = n ? n.id : null;
      nodeSel.classed('hover', d => d.id === state.hover);
      if (n) nodeSel.filter(d => d.id === n.id).raise();
      sizeNodes();
    }
    n && !(n.id === state.pinned && state.panel) ? showTip(n.p, ev.clientX, ev.clientY) : hideTip(); // an open panel already shows the pinned product
  });
  svg.on('pointerleave', () => { state.hover = null; nodeSel.classed('hover', false); sizeNodes(); hideTip(); });
  svg.on('click', ev => {
    const n = nodeAt(ev);
    pin(n ? n.id : null);
    hideTip();
  });

  const tip = $('#tip');
  function showTip(p, cx, cy) {
    if (tip.dataset.id !== p.id) { tip.replaceChildren(card(p, false)); tip.dataset.id = p.id; }
    tip.hidden = false;
    const w = tip.offsetWidth, h = tip.offsetHeight, pad = 14;
    let x = cx + state.r + pad, y = cy - h / 2;
    if (x + w > innerWidth - 8) x = cx - state.r - pad - w;
    if (x < 8) x = 8;
    y = Math.max(8, Math.min(innerHeight - h - 8, y));
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  }
  function hideTip() { tip.hidden = true; }

  function pin(id) {
    const tucked = id !== state.pinned && [state.pinned, id].some(i => i && tuckedAway(i));
    state.pinned = id;
    state.panel = !!id;
    const d = $('#detail');
    if (!id) d.replaceChildren();
    else {
      const p = nodeById.get(id).p;
      const close = el('button', 'close', '×');
      close.type = 'button'; close.setAttribute('aria-label', t('close'));
      close.addEventListener('click', () => pin(null));
      const toChart = el('button', 'to-chart', t('show_chart') + ' →'); // shown in the table view only (style.css)
      toChart.type = 'button';
      toChart.addEventListener('click', () => {
        setView('chart');
        if (tuckedAway(id)) render();
        const n = nodeById.get(id);
        if (!n.show) return; // no value on these axes, or filtered out: the panel is all there is to show
        if (matchMedia('(max-width: 900px)').matches) { state.panel = false; syncDetail(); } // there the panel would cover the chart
        // Un-stacking can put the icon outside even when its data point is inside.
        if (n.x < M.l || n.x > W - M.r || n.y < M.t || n.y > H - M.b) svg.call(zoom.translateTo, ...state.t.invert([n.x, n.y]));
      });
      d.replaceChildren(close, toChart, card(p, true));
      d.scrollTop = 0;
    }
    syncDetail();
    if (tucked && state.view === 'chart') render(); // another brand of a kind comes onto the chart with its card, and leaves with it
    nodeSel.classed('pinned', n => n.id === state.pinned);
    nodeSel.filter(n => n.id === state.pinned).raise();
    sizeNodes();
    document.querySelectorAll('#table tbody tr').forEach(tr => tr.classList.toggle('pinned', tr.dataset.id === id));
  }
  function syncDetail() { $('#detail').hidden = !(state.pinned && state.panel) || state.view === 'method'; }
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (state.pinned) pin(null); else if (document.body.classList.contains('full')) setFull(false);
  });

  /* ---------- full screen: the chart takes the whole window, and the whole screen where the browser allows it ---------- */
  const fullBtn = $('#full');
  function setFull(on) {
    document.body.classList.toggle('full', on);
    fullBtn.title = t(on ? 'full_off' : 'full_on');
    fullBtn.setAttribute('aria-label', fullBtn.title);
    const root = document.documentElement;
    if (on && root.requestFullscreen && !document.fullscreenElement) root.requestFullscreen().catch(() => {}); // refused (iPhone): the window-filling layout still applies
    if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }
  fullBtn.addEventListener('click', () => setFull(!document.body.classList.contains('full')));
  document.addEventListener('fullscreenchange', () => { // left with Esc or the back gesture
    if (!document.fullscreenElement && document.body.classList.contains('full')) setFull(false);
  });
  setFull(false);

  /* ---------- the score in plain words: what it does well, what costs it most, and the number behind that.
     Built from the sub-scores on screen, so it follows the salt setting, the view and the language. ---------- */
  function gist(p) {
    const G = t('gist'), role = HV === 'role', s = p.s, n = p.n, K = D.meta.kcal, R = D.meta.role;
    const c01 = x => Math.max(0, Math.min(1, x)), kc = Math.max(n.kcal, 1) / 100, list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (a.some(x => x.includes(G.and)) ? G.and2 : G.and) + a[a.length - 1];
    const animal = (CAT.get(p.cat) || {}).kind === 'animal', src = role ? p.r : p.k, w = role ? R.w[p.role] : K.w;
    const lo = role ? (src.meal ? R.meal_lo : R.lo) : K.lo, span = role ? (src.meal ? R.meal_span : R.span) : K.span;
    const b = src.sh.map((x, i) => c01((x * (i === 1 && !role ? SALT : 1) - lo) / span)); // saturated fat, salt, added sugar: 0 fine .. 1 worst
    const at = [0, 1, 2].filter(i => b[i] >= 0.15).sort((x, y) => b[y] - b[x]);
    const [m1, m2] = [...b].sort((x, y) => y - x), t1 = c01((m1 - K.ceil_start) / (1 - K.ceil_start)), t2 = c01((m2 - K.ceil_start) / (1 - K.ceil_start));
    const ceiling = 100 - (100 - K.cap_one) * t1 - (K.cap_one - K.cap_two) * t1 * t2;
    const val = { L: s.limits, P: s.protein, W: s.whole, M: s.micro, F: s.fat }, sum = d3.sum(Object.values(w));
    const lost = k => (w[k] && val[k] != null ? w[k] / sum * (100 - val[k]) : 0);
    const raw = 100 - d3.sum(Object.keys(w), lost) + src.bonus, capped = raw > ceiling + 1;
    const fibre = (n.fiber == null ? n.fiber_est || 0 : n.fiber) / kc;

    const good = [];
    if (w.P && s.protein >= 70) good.push(role ? G.good.pr : G.good.p);
    if (!animal && s.whole >= 80) good.push(p.kind === 'produce' ? (fibre >= 1.5 ? G.good.wf : G.good.w) : s.whole >= 95 ? G.good.whole : G.good.mostly);
    if (w.F && s.fat >= 75) good.push(G.good.f);
    if (s.micro >= 50 && src.mk.length) good.push(G.good.rich(src.mk.map(k => G.mk[k]).join(G.and)));
    if (animal && src.bonus >= 3) good.push(G.good.o3);
    if (s.limits >= 90 && good.length < 3) good.push(4 * n.sugars < 0.1 * n.kcal ? G.good.clean : G.good.clean2); // sugar inside a whole food is not counted, but it is there

    const lim = lost('L') + (capped ? raw - ceiling : 0), bad = [];
    if (!capped) { // under a ceiling nothing else would change the score
      if (lost('P') >= 8) bad.push([lost('P'), s.protein < 25 ? G.bad.p0 : G.bad.p1]);
      if (lost('W') >= 6) bad.push([lost('W'), animal ? G.bad.wa : s.whole < 45 ? G.bad.w0 : G.bad.w1]);
      if (lost('F') >= 8) bad.push([lost('F'), G.bad.f]);
    }
    (p.ev || []).forEach(k => { const [pts, label] = D.evidence[k]; bad.push([Math.abs(pts), G.bad.ev(Math.abs(pts), label.charAt(0).toLowerCase() + label.slice(1).replace(/ \(.*\)/, ''))]); });
    bad.sort((x, y) => y[0] - x[0]);
    const mainLim = at.length > 0 && lim >= 10 && s.overall < 65 && lim * 1.3 >= (bad.length ? bad[0][0] : 0); // salt, saturated fat or sugar decides the score
    if (!mainLim && at.length && lim >= 4) bad.push([lim, G.some[at[0]]]);
    if (!mainLim && !bad.length && lost('M') >= 7 && s.overall < 80) bad.push([lost('M'), G.bad.m]);

    const cap1 = x => x.charAt(0).toUpperCase() + x.slice(1), out = [], plus = list(good.slice(0, 3)), minus = list(bad.slice(0, 3).map(x => x[1]));
    if (mainLim) {
      const amt = i => [n.sat, n.salt, n.free_sugars][i] / (role ? 100 / p.serving : kc), share = i => FMT.pct(100 * amt(i) / D.meta.caps[i]), grams = Math.round(100 / kc / 10) * 10;
      const [i, i2] = at, both = i2 != null && b[i2] >= 0.6, x = num(amt(i), amt(i) < 1 ? 2 : 1);
      out.push(both ? G.main(G.nut[i] + G.and + G.nut[i2], G.two(role ? p.serving : 0, share(i), share(i2))) : G.main(G.nut[i], (role ? G.serv : G.per)(role ? p.serving : grams, x, share(i), G.nut[i])));
      if (i === 1 && (p.dup === 'mussels' || p.id === 'a_oysters')) out.push(G.sea);
      if (capped && ceiling < 95) out.push(G.cap(Math.round(ceiling)));
      if (bad.length) out.push(G.also + minus + '.');
      if (good.length) out.push(G.plus + plus + '.');
      if (!role && p.s_r && p.s_r.overall - s.overall >= 20) out.push(G.role(Math.round(p.s_r.overall)));
    } else {
      const down = bad.length ? G.held + minus + '.' : G.fine;
      if (s.overall >= 50 || !good.length) out.push(...(good.length ? [cap1(plus) + '.'] : []), down); else out.push(down, G.plus + plus + '.');
      if (!animal && p.kind === 'produce' && n.sugars > 0.09 * n.kcal) out.push(G.sugar); // over a third of its calories
    }
    return out.join(' ');
  }

  /* ---------- product card (tooltip + detail panel) ---------- */
  const BAND_TEXT = t('band');
  function card(p, full) {
    const f = document.createDocumentFragment();
    const cat = CAT.get(p.cat);

    const head = el('div', 'card-head');
    head.style.setProperty('--k', catColor(p));
    const ic = iconImg(p);
    const tx = el('div');
    const produce = p.kind === 'produce', shop = p.kind === 'shop';
    const nm = el('div', 'nm', pname(p));
    if (p.vegan === false) nm.append(' ', el('span', 'badge bad', t('not_vegan')));
    tx.append(nm, el('div', 'sub', [produce && p.brand !== (cat && cat.label) ? p.brand : null, p.name_full && p.name_full !== p.name ? p.name_full : null, cat && cat.label].filter(Boolean).join(' · ')));
    head.append(ic, tx);
    f.append(head);

    if (full && !(shop && p.pic !== 'own')) { // a shop food without a pack photo has only its kind's small picture
      const ph = el('img', 'photo'); ph.src = `photos/${p.id}.jpg`; ph.alt = produce ? p.name : `${p.brand} ${p.name} — ${t('pack_photo')}`; ph.loading = 'lazy';
      ph.addEventListener('error', () => ph.remove(), { once: true }); // no picture yet: leave it out
      f.append(ph);
    }

    const kv = el('div', 'kv');
    const addKv = (label, value) => { const s = el('span', null, label + ' '); s.append(el('b', null, value)); kv.append(s); };
    const perKgPrice = produce && p.qty === 1000 && p.unit === 'g'; // generic foods priced per kg: the price is the €/kg as bought
    addKv(t('price'), p.price != null ? FMT.eur(p.price) + (perKgPrice ? t('per_kg_bought') : '') : t('unknown'));
    if (p.qty && !perKgPrice) addKv(t('pack'), `${p.qty} ${p.unit}` + (p.pieces ? ` (${p.pieces} ${t('pcs')})` : ''));
    if (p.per_kg != null && !perKgPrice) addKv(p.unit === 'ml' ? t('per_l') : t('per_kg'), FMT.eur(p.per_kg));
    if (p.price != null && finite(p.edible_pct) && p.edible_pct < 100) { // price figures count only the part that is eaten
      kv.append(el('span', null, t('edible')(FMT.pct(p.edible_pct), FMT.eur(p.c && p.c.kg))));
    }
    if (finite(p.priority)) addKv(t('priority'), FMT.score(p.priority));
    f.append(kv);

    /* scores */
    const sc = el('div', 'sect');
    sc.append(el('h3', null, t('scores_h')));
    if (p.band) {
      const v = el('p', 'verdict');
      const [pre, post] = HV === 'role' ? t('verdict')(p.role_label, p.serving) : t('verdict_kcal');
      v.append(pre, el('b', 'band ' + p.band, BAND_TEXT[p.band] || p.band), post);
      sc.append(v);
    }
    const why = el('p', 'gist'); why.append(el('b', null, t('gist').lead), gist(p)); sc.append(why);
    const same = groupOf(p);
    if (same.length > 1) { // is this the pick of its kind, and if not, which one is
      const g = D.groups[p.dup].label, b = same[0];
      sc.append(el('p', 'pick' + (b.id === p.id ? ' yes' : ''), b.id === p.id ? t('best_of')(same.length, g) : t('best_not')(g, pname(b))));
    }
    const meters = el('div', 'meters');
    D.scores.forEach(s => {
      const v = get(p, s.path);
      if (v == null) return; // sub-score not used for this kind of product
      const lab = el('span', 'lab' + (s.main ? ' main' : ''), s.label);
      const bar = el('span', 'bar'); const fill = el('i'); fill.style.width = (finite(v) ? Math.max(0, Math.min(100, v)) : 0) + '%'; bar.append(fill);
      meters.append(lab, bar, el('span', 'val', FMT.score(v)));
    });
    sc.append(meters);
    (p.ev || []).forEach(k => { // contaminants and disease risks the formulas cannot see
      const [pts, label, why, src] = D.evidence[k];
      const e = el('p', 'ev'); e.append(el('b', null, String(pts).replace('-', '−')), ' ', el('b', null, label));
      if (full) { e.append(': ' + why + '. '); if (src) { const a = el('a', null, src[0]); a.href = src[1]; a.target = '_blank'; a.rel = 'noopener'; e.append(a); } }
      sc.append(e);
    });
    f.append(sc);

    /* price for nutrition */
    const pr = el('div', 'sect');
    pr.append(el('h3', null, t('money_h')));
    const kv2 = el('div', 'kv'); kv2.style.marginTop = '0';
    MY.forEach(m => {
      if (m.card === false) return;
      const s = el('span', null, (m.short || m.label) + ' ');
      s.append(el('b', null, fmtBy(m)(get(p, m.path))));
      kv2.append(s);
    });
    pr.append(kv2);
    f.append(pr);

    /* nutrition */
    const n = p.n || {};
    const nu = el('div', 'sect');
    nu.append(el('h3', null, t('nutrition_h')(p.basis || '100 g') + (p.n_source ? ` — ${p.n_source}` : '')));
    if (finite(n.protein) && finite(n.carbs) && finite(n.fat)) {
      const e = { p: 4 * n.protein, c: 4 * n.carbs, f: 9 * n.fat };
      const tot = e.p + e.c + e.f || 1;
      const bar = el('div', 'macro');
      bar.setAttribute('role', 'img');
      bar.setAttribute('aria-label', t('energy_aria')(Math.round(100 * e.p / tot), Math.round(100 * e.c / tot), Math.round(100 * e.f / tot)));
      ['p', 'c', 'f'].forEach(k => { const i = el('i', k); i.style.flex = `${e[k]} 0 0`; bar.append(i); });
      const lg = el('div', 'macro-legend');
      [['p', t('protein'), '--c1'], ['c', t('carbs'), '--c2'], ['f', t('fat'), '--c3']].forEach(([k, name, v]) => {
        const s = el('span', null, name + ' '); s.style.setProperty('--k', `var(${v})`);
        s.append(el('b', null, FMT.pct(100 * e[k] / tot)));
        lg.append(s);
      });
      nu.append(bar, lg);
    }
    const grid = el('div', 'nut');
    const cell = (label, value, sub) => { const d = el('div', sub ? 'sub' : null); d.append(el('span', null, label), el('b', null, value)); grid.append(d); };
    // two columns, row-major: three equal columns overflow the 320px tooltip ("Ugljikohidrati", "zasićene masti")
    cell(t('energy'), FMT.kcal(n.kcal));
    cell(t('protein'), FMT.g(n.protein));
    cell(t('fat'), FMT.g(n.fat));
    cell(t('carbs'), FMT.g(n.carbs));
    cell(t('sat'), FMT.g(n.sat), true);
    cell(t('sugars'), FMT.g(n.sugars), true);
    cell(t('salt'), finite(n.salt) ? num(n.salt, 2) + ' g' : '—');
    cell(t('fiber'), n.fiber == null ? (finite(n.fiber_est) ? '~' + FMT.g(n.fiber_est) : t('na')) : FMT.g(n.fiber));
    cell('Nutri-Score*', p.grade || '—');
    nu.append(grid);
    f.append(nu);

    if (p.note) f.append(el('p', 'note', p.note));
    if (full) (p.flags || []).forEach(fl => f.append(el('p', 'note flag', fl))); // sources and estimates: on the pinned card only, the popup has to fit the screen

    if (full) {
      if (same.length > 1) { // the other brands: the list the toggle hides, one click away
        const s = el('div', 'sect'); s.append(el('h3', null, t('similar_h')(same.length, D.groups[p.dup].label)));
        const ul = el('div', 'similar');
        same.forEach(q => {
          const b = el('button', q.id === p.id ? 'me' : null); b.type = 'button';
          b.append(iconImg(q), el('span', 'nm', q.kind === 'shop' ? q.brand : pname(q)), el('span', 'num', `${FMT.score(q.s.overall)} ${t('health')}`), el('span', 'num', FMT.eur(q.per_kg) + (q.unit === 'ml' ? '/l' : '/kg')));
          if (q.id !== p.id) b.addEventListener('click', () => pin(q.id));
          ul.append(b);
        });
        s.append(ul, el('p', 'small', t('similar_note'))); f.append(s);
      }
      const more = el('div', 'sect small');
      const line = (label, text) => { if (!text) return; const d = el('p'); d.style.margin = '6px 0'; d.append(el('b', null, label + ' '), document.createTextNode(text)); more.append(d); };
      if (HV === 'kcal' && SALT !== 1) line('', t('salt_note')(dc(SALT.toFixed(2))));
      line(t('why'), p.why);
      if (!produce) line(t('ingredients'), p.ingredients); // a generic food's only ingredient is itself
      line(t('additives'), p.additives);
      if (p.vm && p.vm.length) line(t(produce || p.vmt ? 'vm_typ' : 'vm'), p.vm.map(v => `${v.name} ${dc(v.amount)} ${v.unit}` + (v.nrv ? ` (${FMT.pct(v.nrv)} ${t('nrv')})` : '')).join(', '));
      if (produce && p.fdc && p.fdc.id) { // the USDA FoodData Central entry the nutrition comes from
        const d = el('p'); d.style.margin = '6px 0';
        const a = el('a', null, `USDA FoodData Central #${p.fdc.id}` + (p.fdc.desc ? ` (${p.fdc.desc})` : ''));
        a.href = `https://fdc.nal.usda.gov/food-details/${encodeURIComponent(p.fdc.id)}/nutrients`; a.target = '_blank'; a.rel = 'noopener';
        d.append(el('b', null, t('n_src') + ' '), a); more.append(d);
      }
      if (p.src && p.src.u) { // where the numbers come from: food table entry or the page with the label
        const d = el('p'); d.style.margin = '6px 0';
        const a = el('a', null, p.src.t); a.href = p.src.u; a.target = '_blank'; a.rel = 'noopener';
        d.append(el('b', null, t(produce ? 'n_src' : 'lbl_src') + ' '), a); more.append(d);
      }
      line(t('price_src'), p.price_note);
      line('', produce ? t('footnote_produce') : shop && !(p.photos || []).length ? t('footnote_shop') : t('footnote')((p.photos || []).map(i => '#' + i).join(', ')));
      f.append(more);
    }
    return f;
  }

  /* ---------- table view ---------- */
  const COLS = [
    { key: 'name', label: t('col_product'), cls: 'l', val: p => (p.brand + ' ' + p.name).toLowerCase() },
    { key: 'cat', label: t('col_cat'), cls: 'l', val: p => (CAT.get(p.cat) || {}).label || '', text: p => (CAT.get(p.cat) || {}).label || '' },
    { key: 'priority', label: t('priority'), val: p => p.priority, text: p => FMT.score(p.priority), meter: true },
    { key: 'band', label: t('col_band'), cls: 'l', val: p => p.s.overall, text: p => BAND_TEXT[p.band] || '' },
    ...D.scores.map(s => ({ key: s.path, label: s.short || s.label, val: p => get(p, s.path), text: p => FMT.score(get(p, s.path)), meter: !!s.main })),
    { key: 'grade', label: 'Nutri-Score*', val: p => p.grade || 'Z', text: p => p.grade || '—' },
    { key: 'price', label: t('price'), val: p => p.price, text: p => FMT.eur(p.price) },
    { key: 'qty', label: t('pack'), val: p => p.qty, text: p => (p.qty ? `${p.qty} ${p.unit}` : '—') },
    ...MY.filter(m => m.card !== false).map(m => ({ key: m.path, label: m.short || m.label, val: p => get(p, m.path), text: p => fmtBy(m)(get(p, m.path)) })),
    { key: 'kcal', label: 'kcal', val: p => p.n.kcal, text: p => num(p.n.kcal, 0) },
    { key: 'protein', label: t('protein'), val: p => p.n.protein, text: p => num(p.n.protein, 1) },
    { key: 'fat', label: t('fat'), val: p => p.n.fat, text: p => num(p.n.fat, 1) },
    { key: 'sat', label: t('sat_col'), val: p => p.n.sat, text: p => num(p.n.sat, 1) },
    { key: 'carbs', label: t('carbs'), val: p => p.n.carbs, text: p => num(p.n.carbs, 1) },
    { key: 'sugars', label: t('sugars_col'), val: p => p.n.sugars, text: p => num(p.n.sugars, 1) },
    { key: 'fiber', label: t('fiber'), val: p => p.n.fiber, text: p => num(p.n.fiber, 1) },
    { key: 'salt', label: t('salt'), val: p => p.n.salt, text: p => num(p.n.salt, 2) },
  ];
  function renderTable() {
    const table = $('#table');
    const col = COLS.find(c => c.key === state.sort.key) || COLS[2];
    const rows = P.filter(matches).slice().sort((a, b) => {
      const va = col.val(a), vb = col.val(b);
      const na = va == null || (typeof va === 'number' && !isFinite(va)), nb = vb == null || (typeof vb === 'number' && !isFinite(vb));
      if (na || nb) return na - nb;
      return (va < vb ? -1 : va > vb ? 1 : 0) * state.sort.dir;
    });
    const thead = el('thead'), hr = el('tr');
    COLS.forEach(c => {
      const th = el('th', c.cls, c.label);
      th.scope = 'col';
      if (c.key === state.sort.key) th.setAttribute('aria-sort', state.sort.dir > 0 ? 'ascending' : 'descending');
      th.addEventListener('click', () => {
        state.sort = { key: c.key, dir: state.sort.key === c.key ? -state.sort.dir : (c.cls === 'l' ? 1 : -1) };
        renderTable();
      });
      hr.append(th);
    });
    thead.append(hr);
    const tb = el('tbody');
    rows.forEach(p => {
      const tr = el('tr', p.id === state.pinned ? 'pinned' : null);
      tr.dataset.id = p.id;
      COLS.forEach(c => {
        const td = el('td', c.cls);
        if (c.key === 'name') {
          td.className = 'l name';
          const row = el('div', 'row'); row.style.setProperty('--k', catColor(p));
          const im = iconImg(p); im.loading = 'lazy';
          const cellText = el('div'); const n1 = el('div', null, p.name);
          if (p.vegan === false) n1.append(' ', el('span', 'badge bad', t('not_vegan')));
          cellText.append(n1, el('div', 'b', p.brand));
          row.append(im, cellText); td.append(row);
        } else {
          if (c.meter && finite(c.val(p))) {
            const m = el('span', 'mini'); const i = el('i'); i.style.width = Math.max(0, Math.min(100, c.val(p))) + '%'; m.append(i); td.append(m);
          }
          td.append(document.createTextNode(c.text(p)));
        }
        tr.append(td);
      });
      tr.addEventListener('click', () => pin(p.id === state.pinned && state.panel ? null : p.id)); // stays in the table, keeps its scroll position
      tb.append(tr);
    });
    table.replaceChildren(thead, tb);
  }

  /* ---------- method page ---------- */
  if (window.METHOD_HTML) $('#method').innerHTML = window.METHOD_HTML; // authored content shipped with the app

  if (['table', 'method'].includes(location.hash.slice(1))) setView(location.hash.slice(1));
  resize();
})();
