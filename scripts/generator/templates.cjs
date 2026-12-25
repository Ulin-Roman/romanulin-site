'use strict';

const {escape} = require('./markup.cjs');

// Content, geometry and card markup shared by both landing pages and the archive.
const arrow = '<span class="blog-link-arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14m-4-3 4 3-4 3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
// The tallest contained illustrations use only part of the 2:1 frame.
// Never apply the reduced width to cover crops. New images default to the full tile.
const narrowCovers = new Set([
  "img/blog/korrektirovki-po-ploshchadkam-yandex-direct.jpg",
  "img/blog/keys-ukladka-plitki-yandex-direct-9359f966.png",
  "img/blog/yandex-pay.png",
  "img/blog/rasshirenie-dlya-direktologa.jpg",
  "img/blog/klonirovanie-tmk-yandex-direct.png",
  "img/blog/yandex-direct-osnovnye-funktsii-vosstanovleny.jpg",
  "img/blog/yandex-ubral-stranitsy-kataloga-iz-epk.jpg",
  "img/blog/sayt-za-2-chasa-s-gpt.png",
  "img/blog/yandex-ads-highlighter.jpg",
  "img/blog/adaptatsiya-byudzheta-yandex-direct.jpg",
  "img/blog/telegram-245.png",
  "img/blog/telegram-239.jpg",
  "img/blog/telegram-2025-233.jpg",
  "img/blog/telegram-2025-229.png",
  "img/blog/telegram-2025-213.png",
  "img/blog/telegram-2025-212.jpg",
  "img/blog/telegram-2025-207.png",
  "img/blog/telegram-2025-203.png",
  "img/blog/telegram-2025-202.jpg",
  "img/blog/telegram-2025-198.png",
  "img/blog/telegram-2025-197.jpg",
  "img/blog/telegram-2025-196.png",
  "img/blog/telegram-2025-178.jpg",
  "img/blog/telegram-2025-173.png",
  "img/blog/telegram-2025-172.png",
  "img/blog/telegram-2025-151.jpg",
  "img/blog/telegram-2025-137.png",
  "img/blog/telegram-2025-129.jpg",
  "img/blog/telegram-2025-120.jpg",
  "img/blog/telegram-2025-113.jpg",
  "img/blog/telegram-2025-99.jpg",
  "img/telegram-channel-avatar.jpg",
  "img/blog/telegram-2025-69.jpg"
]);

const starters = [
  [
    "strategiya-na-poiske-v-2026",
    "Стратегия"
  ],
  [
    "reklamnyy-byudzhet-yandex-direct-2026",
    "Бюджет"
  ],
  [
    "analiz-poiska-i-rsya",
    "Поиск и РСЯ"
  ],
  [
    "kogda-nuzhen-kolltreking",
    "Коллтрекинг"
  ],
  [
    "samyy-vazhnyy-blok-sayta-pervyy",
    "Первый экран"
  ],
  [
    "kak-reklamirovat-internet-magazin-v-yandeks-direkt",
    "Интернет-магазин"
  ]
];

const blogIndexTabletStyles = `<style id="blog-index-tablet-layout">
@media (width > 680px) and (max-width: 900px) {
    .blog-index-grid .blog-card { display: flex; flex-direction: column; height: auto; border-radius: 24px; }
    .blog-index-grid .blog-card-image { flex: none; aspect-ratio: var(--preview-ratio, 2 / 1); }
    .blog-index-grid .blog-card-copy { flex: 1; justify-content: flex-start; padding: 22px 24px 24px; }
    .blog-index-grid .blog-card h2 { margin: 13px 0 11px; font-size: clamp(1.55rem, 1.7vw, 1.95rem); line-height: 1.08; }
    .blog-index-grid .blog-card-link { margin-top: auto; padding-top: 17px; }
}
</style>`;

function cardMarkup(a, heading, href, image, rootPrefix, sources) {
    return `<article class="blog-card"><a class="blog-card-image blog-card-image--document" href="${href}"><img src="${rootPrefix}${escape(image.file)}" width="${image.width}" height="${image.height}" alt="${escape(a.alt)}"${sources} loading="lazy" decoding="async"></a><div class="blog-card-copy"><div class="blog-card-meta"><span class="blog-card-category blog-card-category--${a.category}">${escape(a.categoryLabel)}</span><time datetime="${a.published}">${escape(a.date)}</time></div><${heading}><a href="${href}">${escape(a.title)}</a></${heading}><p>${escape(a.description)}</p><a class="blog-card-link" href="${href}">Читать статью ${arrow}</a></div></article>`;
}

const notice = '<script id="notice-layout">(function(){let pending=true;try{pending=!localStorage.getItem("romanulin.analytics.v1")}catch{}if(pending)document.documentElement.classList.add("notice-pending")})()</script>';
const mobile = [
    '<script id="hero-mobile-layout">',
    '            if (matchMedia("(max-width: 680px)").matches) {',
    '                const benefits = document.currentScript.previousElementSibling;',
    '                const button = benefits.parentElement.querySelector(".hero-copy .hero-consult-button");',
    '                if (button && benefits.classList.contains("hero-benefits")) button.before(benefits);',
    '            }',
    '            </script>'
].join('\n');
module.exports = {narrowCovers, starters, blogIndexTabletStyles, cardMarkup, notice, mobile};
