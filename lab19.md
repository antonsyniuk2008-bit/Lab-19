# Лабораторна робота №19

**Тема:** Використання готових рішень — підключення сторонніх UI-бібліотек та плагінів через CDN (слайдери, іконки, анімації, сповіщення без складної збірки).

**Мета:** Навчитися підключати та налаштовувати сторонні UI-бібліотеки й плагіни через мережі доставки контенту (CDN), розуміти правильний порядок завантаження CSS та JS-ресурсів, інтегрувати зовнішні компоненти з динамічним DOM-рендерингом і CSS-змінними тем оформлення, а також забезпечувати безпечну ініціалізацію плагінів із перевіркою доступності (graceful degradation).

---

## Хід виконання роботи

### 1. Підключення CDN-бібліотек у `index.html`
Для дотримання правильного каскаду стилів CSS-файли бібліотек (`Swiper`, `AOS`, `Toastify`) підключено у секції `<head>` безпосередньо перед власним файлом `assets/css/style.css`. Скрипти підключено наприкінці `<body>` перед локальними модулями (`orderService.js`, `uiPlugins.js`, `main.js`), щоб глобальні об'єкти плагінів були доступні під час виконання нашого коду:

```html
<link rel="stylesheet" href="https://jsdelivr.net" crossorigin="anonymous">
<link rel="stylesheet" href="https://unpkg.com" crossorigin="anonymous">
<link rel="stylesheet" href="https://jsdelivr.net" crossorigin="anonymous">

<link rel="stylesheet" href="assets/css/style.css">

<script src="https://jsdelivr.net" crossorigin="anonymous"></script>
<script src="https://unpkg.com" crossorigin="anonymous"></script>
<script src="https://jsdelivr.net" crossorigin="anonymous"></script>
<script src="https://unpkg.com" crossorigin="anonymous"></script>

<script src="assets/scripts/orderService.js"></script>
<script src="assets/scripts/uiPlugins.js"></script>
<script src="assets/scripts/main.js"></script>
```

### 2. Модуль безпечної ініціалізації плагінів (`assets/scripts/uiPlugins.js`)
Для забезпечення принципу **graceful degradation** ініціалізацію кожного плагіна обгорнуто у перевірку наявності відповідного об'єкта у `window`:

* **`initPromoSlider()`** — перевіряє наявність контейнера `#promoSwiper` та конструктора `window.Swiper`. Ініціалізує слайдер акційних пропозицій із зацикленням (`loop: true`), автопрокруткою з паузою при наведенні курсора (`pauseOnMouseEnter: true`), пагінацією, стрілками навігації та адаптивними брейкпоінтами (`1 -> 2 -> 3` слайди).
  ```javascript
  function initPromoSlider() {
    const sliderEl = document.getElementById('promoSwiper');
    if (!sliderEl || typeof window.Swiper === 'undefined') {
      console.warn('ЛР №19: Swiper не завантажено або елемент #promoSwiper відсутній.');
      return null;
    }

    return new window.Swiper('#promoSwiper', {
      slidesPerView: 1,
      spaceBetween: 16,
      loop: true,
      autoplay: {
        delay: 4000,
        disableOnInteraction: false,
        pauseOnMouseEnter: true
      },
      pagination: { el: '.swiper-pagination', clickable: true },
      navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
      breakpoints: {
        640: { slidesPerView: 2, spaceBetween: 20 },
        1024: { slidesPerView: 3, spaceBetween: 24 }
      }
    });
  }
  ```

* **`refreshIcons()`** — безпечно викликає `window.lucide.createIcons()` для перетворення HTML-тегів `<i data-lucide="...">` у векторні `<svg>`. Викликається як при старті сторінки, так і після кожного перемальовування каталогу чи кошика.
  ```javascript
  function refreshIcons() {
    if (typeof window.lucide !== 'undefined' && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }
  ```

* **`showToast(message, type)`** — обгортка над `Toastify.js`, що замінює блокуючі вікна `alert()` на неблокуючі градієнтні сповіщення залежно від типу події (`success`, `error`, `info`). Якщо CDN недоступний, виводить повідомлення у консоль без зупинки скрипта.
  ```javascript
  function showToast(message, type = 'info') {
    if (typeof window.Toastify !== 'function') {
      console.log(`[Toast ${type}]:`, message);
      return;
    }

    const backgroundByType = {
      success: 'linear-gradient(135deg, #16a34a, #15803d)',
      error: 'linear-gradient(135deg, #dc2626, #b91c1c)',
      info: 'linear-gradient(135deg, #2563eb, #1d4ed8)'
    };

    window.Toastify({
      text: message,
      duration: 3200,
      close: true,
      gravity: 'top',
      position: 'right',
      stopOnFocus: true,
      style: {
        background: backgroundByType[type] || backgroundByType.info,
        borderRadius: '8px',
        boxShadow: '0 8px 20px rgba(0, 0, 0, 0.18)',
        fontSize: '14px'
      }
    }).showToast();
  }
  ```

---

## Виконання додаткових завдань

1. **Інтерактивні кнопки у слайдері Swiper:**
   До слайдів акційних товарів додано кнопки `.btn-promo-buy` з атрибутом `data-product-id`. Через делегування подій на контейнері `#promoSwiper` користувач може додати акційний товар безпосередньо у кошик із виведенням toast-сповіщення:
   ```javascript
   if (promoSwiperEl) {
       promoSwiperEl.addEventListener('click', (event) => {
           const promoBtn = event.target.closest('.btn-promo-buy');
           if (promoBtn) {
               const productId = Number(promoBtn.dataset.productId);
               const product = globalStoreProducts.find(p => p.id === productId);
               if (product) addToCartImmutable(product);
           }
       });
   }
   ```

2. **Підтримка `prefers-reduced-motion: reduce` для AOS:**
   У функції `initScrollAnimations()` перевіряється системне налаштування зменшення руху користувача (`window.matchMedia('(prefers-reduced-motion: reduce)').matches`), і анімації автоматично вимикаються (`disable: prefersReducedMotion`), якщо користувач вимкнув їх у налаштуваннях ОС.

3. **Кнопка «Копіювати JSON DTO» зі сповіщенням Toastify:**
   Реалізовано копіювання згенерованого DTO у буфер обміну через `navigator.clipboard.writeText()` з викликом `showToast('DTO скопійовано в буфер обміну', 'info')`.

4. **Кросдоменна безпека (`crossorigin="anonymous"`):**
   Усі теги `<link>` та `<script>` для CDN-ресурсів доповнено атрибутом `crossorigin="anonymous"` для коректної обробки CORS-запитів та діагностики мережевих помилок у DevTools.

---

## Скріншоти роботи

1. Головна сторінка «TechShop» зі слайдером Swiper та іконками Lucide у світлій темі.
2. Інтерфейс «TechShop» у темній темі.
3. Спливаюче сповіщення Toastify після додавання товару в кошик / оформлення замовлення.
4. Вкладка **Network** у Chrome DevTools зі статусами завантаження ресурсів.

---

## Відповіді на контрольні запитання

**1. Що таке CDN (Content Delivery Network) і які переваги та ризики має підключення UI-бібліотек через публічні CDN порівняно з локальним зберіганням файлів?**
* **CDN (Content Delivery Network)** — це географічно розподілена мережа серверів, яка доставляє статичний контент (CSS, JS, шрифти, медіафайли) користувачеві з найближчого до нього вузла.
* **Переваги:** висока швидкість завантаження завдяки мінімальній мережевій затримці, зменшення навантаження на власний сервер, висока ймовірність того, що популярна бібліотека вже закешована у браузері користувача з інших сайтів, а також відсутність потреби налаштовувати збирачі модулів.
* **Ризики:** залежність від доступності стороннього сервера (якщо CDN тимчасово не працює або заблокований, плагіни не завантажаться), ризик компрометації зовнішнього ресурсу без перевірки цілісності (SRI), а також неможливість роботи в повністю офлайн-режимі.

**2. Чому в URL CDN-посилань рекомендується явно фіксувати версію бібліотеки (наприклад, `@11` або `@2.3.4`), а не використовувати тег `@latest`?**
* Тег `@latest` завжди завантажує найновішу версію бібліотеки. Якщо розробники бібліотеки випустять мажорне оновлення зі зміною API або назв CSS-класів (breaking changes), ваш інтерфейс може раптово зламатися без жодних змін у вашому коді. Явна фіксація версії гарантує стабільність та передбачувану роботу сайту.

**3. Для чого призначені атрибути `integrity` (Subresource Integrity, SRI) та `crossorigin="anonymous"` у тегах `<link>` та `<script>`?**
* Атрибут **`integrity`** містить криптографічний хеш файлу (наприклад, `sha384-...`). Браузер обчислює хеш завантаженого з CDN файлу і порівнює його зі значенням в атрибуті — якщо файл було підмінено на сервері CDN, браузер заблокує його виконання.
* Атрибут **`crossorigin="anonymous"`** необхідний для виконання CORS-перевірки при завантаженні ресурсу зі стороннього домену без передачі облікових даних (cookies), що дає змогу браузеру прочитати вміст файлу для обчислення SRI-хешу та отримувати детальні повідомлення про помилки.

**4. Чому CSS-файли сторонніх бібліотек потрібно підключати у `<head>` перед власним `style.css`, а JS-файли бібліотек — перед локальними скриптами `uiPlugins.js` і `main.js`?**
* **Порядок CSS:** у каскадних таблицях стилів за однакової специфічності пріоритет має правило, оголошене нижче. Підключення власного `style.css` після CDN дозволяє перевизначати стандартні кольори, відступи та CSS-змінні плагінів під дизайн і теми нашого магазину.
* **Порядок JS:** скрипти виконуються послідовно зверху вниз. Якщо підключити `uiPlugins.js` раніше за скрипти бібліотек, глобальні об'єкти (`Swiper`, `lucide`, `AOS`, `Toastify`) на момент виклику ще не існуватимуть у `window`.

**5. Чому після динамічного оновлення списку товарів або кошика через `innerHTML` необхідно повторно викликати `lucide.createIcons()` та `AOS.refresh()`?**
