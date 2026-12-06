(function () {
  'use strict';

  var SERVICES = {
    'Догляд за обличчям': [
      ['Ультразвукова чистка обличчя', '60 хв', 1100],
      ['Пілінг + зволожувальна маска', '50 хв', 950],
      ['Альгінатна маска з масажем', '45 хв', 800]
    ],
    'Масаж та тіло': [
      ['Класичний масаж спини', '40 хв', 700],
      ['Релакс-масаж усього тіла', '75 хв', 1300],
      ['Антицелюлітний масаж', '50 хв', 900]
    ],
    'Брови та волосся': [
      ['Корекція та фарбування брів', '45 хв', 550],
      ['Ламінування брів', '60 хв', 750],
      ['Відновлювальний догляд за волоссям', '70 хв', 1200]
    ]
  };

  var $ = function (s) { return document.querySelector(s); };
  var tabs = $('#tabs'), list = $('#serviceList'), select = $('#service');
  var form = $('#bookingForm'), success = $('#success');
  var cats = Object.keys(SERVICES);

  function renderList(cat) {
    list.innerHTML = '';
    SERVICES[cat].forEach(function (s) {
      var li = document.createElement('li');
      li.className = 'item';
      li.innerHTML = '<span class="item__name"></span><span class="item__time"></span><span class="item__price"></span>' +
        '<button type="button" class="btn btn--sm btn--ghost">Обрати</button>';
      li.children[0].textContent = s[0];
      li.children[1].textContent = s[1];
      li.children[2].textContent = 'від ' + s[2] + ' грн';
      li.lastChild.addEventListener('click', function () { choose(s[0]); });
      list.appendChild(li);
    });
  }

  cats.forEach(function (cat, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'tab'; b.setAttribute('role', 'tab');
    b.textContent = cat;
    b.setAttribute('aria-selected', i === 0);
    b.addEventListener('click', function () {
      tabs.querySelectorAll('.tab').forEach(function (t) { t.setAttribute('aria-selected', t === b); });
      renderList(cat);
    });
    tabs.appendChild(b);

    var g = document.createElement('optgroup');
    g.label = cat;
    SERVICES[cat].forEach(function (s) {
      var o = document.createElement('option');
      o.value = o.textContent = s[0];
      g.appendChild(o);
    });
    select.appendChild(g);
  });
  select.insertAdjacentHTML('afterbegin', '<option value="" selected disabled>Оберіть послугу</option>');
  renderList(cats[0]);

  function choose(name) {
    resetForm();
    select.value = name;
    clearError(select);
    $('#booking').scrollIntoView({ behavior: 'smooth' });
    setTimeout(function () { $('#name').focus({ preventScroll: true }); }, 600);
  }

  // Мобільне меню
  var burger = $('#burger'), nav = $('#nav');
  function toggleMenu(open) {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  }
  burger.addEventListener('click', function () { toggleMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') toggleMenu(false); });

  // Валідація
  function setError(el, msg) {
    el.classList.add('bad');
    document.querySelector('[data-for="' + el.id + '"]').textContent = msg;
  }
  function clearError(el) {
    el.classList.remove('bad');
    document.querySelector('[data-for="' + el.id + '"]').textContent = '';
  }
  ['name', 'phone', 'service', 'datetime'].forEach(function (id) {
    var el = document.getElementById(id);
    el.addEventListener('input', function () { clearError(el); });
  });

  var dt = $('#datetime');
  var now = new Date(); now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  dt.min = now.toISOString().slice(0, 16);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('#name'), phone = $('#phone'), ok = true, first = null;
    function fail(el, msg) { setError(el, msg); ok = false; first = first || el; }

    if (name.value.trim().length < 2) fail(name, 'Вкажіть, будь ласка, ваше ім’я.');
    var digits = phone.value.replace(/\D/g, '');
    if (!/^(38)?0\d{9}$/.test(digits)) fail(phone, 'Введіть номер у форматі +38 (0XX) XXX-XX-XX.');
    if (!select.value) fail(select, 'Оберіть послугу зі списку.');
    if (!dt.value) fail(dt, 'Вкажіть бажані день і час.');
    else {
      var d = new Date(dt.value);
      if (d < new Date()) fail(dt, 'Оберіть дату й час у майбутньому.');
      else if (d.getDay() === 0) fail(dt, 'Неділя — вихідний. Оберіть інший день.');
      else if (d.getHours() < 9) fail(dt, 'Ми працюємо з 09:00. Оберіть пізніший час.');
    }
    if (!ok) { first.focus(); return; }

    var when = new Date(dt.value).toLocaleString('uk-UA', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
    $('#successText').textContent = name.value.trim() + ', ми отримали вашу заявку на «' + select.value +
      '» (' + when + '). Зателефонуємо за номером ' + phone.value.trim() + ', щоб підтвердити запис.';
    form.hidden = true;
    success.hidden = false;
    success.focus();
  });

  function resetForm() {
    form.reset();
    form.hidden = false;
    success.hidden = true;
  }
  $('#again').addEventListener('click', resetForm);

  $('#year').textContent = new Date().getFullYear();
})();
