// Mobile menu
var toggle = document.querySelector('.nav-toggle');
var menu = document.getElementById('menu');
if (toggle && menu) {
  toggle.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
}

// Rotating role line (stays still if the visitor prefers reduced motion)
var role = document.getElementById('role');
var roles = ['email designer', 'email marketing specialist', 'newsletter strategist'];
if (role && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  var i = 0;
  setInterval(function () {
    role.classList.add('fade');
    setTimeout(function () {
      i = (i + 1) % roles.length;
      role.textContent = roles[i];
      role.classList.remove('fade');
    }, 250);
  }, 2800);
}

// "Does your brand need my service?" self check.
// Each option is [text, priority (1 = first), what I would do].
// The result appears only after "Show me" and changes with how many and which options are ticked.
var tracks = [
  { head: ['One gap is holding your sales back, and it’s fixable.', 'A few gaps are costing you sales.', 'You need a full email setup, not a patch.'],
    close: ['It’s a focused fix, and we can start straight away.', 'These gaps are connected, so fixing them together works better than one by one.', 'That’s a lot to carry alone. We can start with the essentials and build from there, week by week.'],
    items: [
      ['I get plenty of visitors, but few of them buy', 2, 'Add a sign up form and a welcome flow, so first time visitors become subscribers and first buyers.'],
      ['I pay for ads or posts, but have no follow up after the first visit', 3, 'Build follow up emails and campaigns, so the visitors you paid for hear from you again.'],
      ['Shoppers add to cart and disappear, and I do nothing about it', 1, 'Set up abandoned cart and abandoned checkout flows, so shoppers who leave get a reason to come back.'],
      ['I don’t have time to set up or learn an email platform', 4, 'I set up and run the email platform for you, so there is nothing to learn.'],
      ['I don’t have the budget for a full email setup', 5, 'Start with the essentials and add more as sales grow, so the setup fits your budget.'] ] },
  { head: ['One thing is holding your emails back, and it’s fixable.', 'A few things are holding your emails back.', 'Your email needs a rebuild, not a patch.'],
    close: ['It’s a focused fix, and we can get started quickly.', 'These connect, so improving them together works better than patching one at a time.', 'That’s a lot to manage alone. I can take it step by step, starting with what will move sales most.'],
    items: [
      ['My flows were built a few years ago and haven’t been updated since', 2, 'Review your current flows, then rebuild the ones that have gone stale.'],
      ['My emails get opened, but few people click or buy', 1, 'Redesign and rewrite each email around one clear goal, and test layouts and buttons to lift clicks.'],
      ['My emails look dated, or don’t match my website', 3, 'Refresh the email design so it matches your website and feels current.'],
      ['I’m paying more than I’d like for email, and I’m not sure it’s worth it', 4, 'Check which emails and flows actually earn, and put the effort there.'],
      ['I run my own emails, but I don’t have enough time', 5, 'Take the day to day work off your plate, from planning to sending.'] ] }
];
var checkList = document.getElementById('check-list');
var checkShow = document.getElementById('check-show');
var checkHint = document.getElementById('check-hint');
var checkResult = document.getElementById('check-result');
var tabButtons = document.querySelectorAll('.tabs button');
var current = 0;

function ticked() {
  var out = [];
  Array.prototype.forEach.call(checkList.querySelectorAll('input'), function (b, n) {
    if (b.checked) out.push(tracks[current].items[n]);
  });
  return out;
}
function resetResult() {
  var n = ticked().length;
  checkShow.disabled = !n;
  checkHint.hidden = !!n;
  checkResult.hidden = true;
}
function showResult() {
  var t = tracks[current], got = ticked(), n = got.length;
  if (!n) return;
  var k = n === 1 ? 0 : n < 4 ? 1 : 2;
  got.sort(function (a, b) { return a[1] - b[1]; });
  document.getElementById('check-title').textContent = t.head[k];
  var steps = document.getElementById('check-steps');
  steps.innerHTML = '';
  got.slice(0, 3).forEach(function (g) {
    var li = document.createElement('li');
    li.textContent = g[2];
    steps.appendChild(li);
  });
  document.getElementById('check-close').textContent = t.close[k] + (n > 3 ? ' The other points you ticked fit into the same plan.' : '');
  checkResult.hidden = false;
  checkResult.focus();
}
function renderTrack(n) {
  current = n;
  checkList.innerHTML = '';
  tracks[n].items.forEach(function (item) {
    var li = document.createElement('li');
    var label = document.createElement('label');
    var box = document.createElement('input');
    var span = document.createElement('span');
    box.type = 'checkbox';
    span.textContent = item[0];
    box.addEventListener('change', resetResult);
    label.appendChild(box);
    label.appendChild(span);
    li.appendChild(label);
    checkList.appendChild(li);
  });
  tabButtons.forEach(function (b, n2) { b.setAttribute('aria-selected', n2 === n); });
  resetResult();
}
if (checkList) {
  tabButtons.forEach(function (b, n) {
    b.addEventListener('click', function () { renderTrack(n); });
  });
  checkShow.addEventListener('click', showResult);
  renderTrack(0);
}

// Home page: moving preview of the designs you choose.
// Put them in images/home-preview/ named home-01.jpg, home-02.jpg and so on (no gaps).
var mq = document.getElementById('marquee');
if (mq) {
  var mqTrack = document.getElementById('track');
  var mqSection = document.getElementById('designs');
  var mqExt = ['jpg', 'jpeg', 'png', 'webp'];
  var mqFound = [];
  var mqBuild = function () {
    if (!mqFound.length) return;
    mqSection.hidden = false;
    mqTrack.innerHTML = '';
    var g = document.createElement('div');
    g.className = 'mq-group';
    mqTrack.appendChild(g);
    var rounds = 0;
    do {
      mqFound.forEach(function (src) {
        var c = document.createElement('div');
        c.className = 'mq-card';
        var img = document.createElement('img');
        img.src = src;
        img.alt = rounds ? '' : 'Sample email design';
        img.decoding = 'async';
        c.appendChild(img);
        g.appendChild(c);
      });
      rounds++;
    } while (g.offsetWidth < mq.clientWidth && rounds < 6);
    var clone = g.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    mqTrack.appendChild(clone);
    mqTrack.style.setProperty('--dur', Math.round(g.offsetWidth / 45) + 's');
  };
  var mqProbe = function (n, e) {
    if (n > 30) { mqBuild(); return; }
    var src = 'images/home-preview/home-' + (n < 10 ? '0' : '') + n + '.' + mqExt[e];
    var im = new Image();
    im.onload = function () { mqFound.push(src); mqProbe(n + 1, 0); };
    im.onerror = function () { if (e + 1 < mqExt.length) mqProbe(n, e + 1); else mqBuild(); };
    im.src = src;
  };
  mqProbe(1, 0);
  var mqWidth = window.innerWidth, mqTimer;
  window.addEventListener('resize', function () {
    clearTimeout(mqTimer);
    mqTimer = setTimeout(function () {
      if (window.innerWidth !== mqWidth) { mqWidth = window.innerWidth; mqBuild(); }
    }, 200);
  });
  var mqToggle = document.getElementById('mq-toggle');
  mqToggle.addEventListener('click', function () {
    var p = mq.classList.toggle('paused');
    mqToggle.setAttribute('aria-pressed', p);
    mqToggle.textContent = p ? 'Play' : 'Pause';
  });
}
