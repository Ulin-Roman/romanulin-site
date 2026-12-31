const blogArticle = document.querySelector('.blog-article');

if (blogArticle) {
    const articleImages = blogArticle.querySelectorAll('.article-hero-image img, .article-inline-media img');
    const imageLightbox = document.createElement('div');
    const imageLightboxBackdrop = document.createElement('div');
    const imageLightboxDialog = document.createElement('div');
    const imageLightboxClose = document.createElement('button');
    const imageLightboxImage = document.createElement('img');
    let lastFocusedImageLink = null;

    imageLightbox.className = 'article-lightbox';
    imageLightbox.hidden = true;
    imageLightbox.setAttribute('aria-hidden', 'true');
    imageLightboxBackdrop.className = 'article-lightbox-backdrop';
    imageLightboxBackdrop.dataset.imageClose = '';
    imageLightboxDialog.className = 'article-lightbox-dialog';
    imageLightboxDialog.setAttribute('role', 'dialog');
    imageLightboxDialog.setAttribute('aria-modal', 'true');
    imageLightboxDialog.setAttribute('aria-label', 'Просмотр изображения');
    imageLightboxClose.className = 'article-lightbox-close';
    imageLightboxClose.type = 'button';
    imageLightboxClose.dataset.imageClose = '';
    imageLightboxClose.setAttribute('aria-label', 'Закрыть изображение');
    imageLightboxClose.innerHTML = '<span></span><span></span>';
    imageLightboxImage.alt = '';
    imageLightboxDialog.append(imageLightboxClose, imageLightboxImage);
    imageLightbox.append(imageLightboxBackdrop, imageLightboxDialog);
    document.body.append(imageLightbox);

    const closeImageLightbox = () => {
        if (imageLightbox.hidden) return;

        imageLightbox.hidden = true;
        imageLightbox.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('case-modal-open');
        imageLightboxImage.removeAttribute('src');
        if (lastFocusedImageLink instanceof HTMLElement) lastFocusedImageLink.focus();
        lastFocusedImageLink = null;
    };

    const openImageLightbox = (imageLink, image) => {
        lastFocusedImageLink = imageLink;
        imageLightboxImage.src = imageLink.href;
        imageLightboxImage.alt = image.alt || 'Изображение из статьи';
        imageLightbox.hidden = false;
        imageLightbox.setAttribute('aria-hidden', 'false');
        document.body.classList.add('case-modal-open');
        requestAnimationFrame(() => imageLightboxClose.focus());
    };

    articleImages.forEach((image) => {
        if (image.closest('a')) return;

        const imageLink = document.createElement('a');
        imageLink.className = 'article-image-link';
        imageLink.href = image.dataset.fullSrc || image.getAttribute('src');
        imageLink.title = 'Открыть изображение в полном размере';
        imageLink.setAttribute(
            'aria-label',
            image.alt ? `Открыть изображение: ${image.alt}` : 'Открыть изображение в полном размере'
        );
        image.before(imageLink);
        imageLink.append(image);
        imageLink.addEventListener('click', (event) => {
            event.preventDefault();
            openImageLightbox(imageLink, image);
        });
    });

    imageLightbox.addEventListener('click', (event) => {
        const target = event.target instanceof Element ? event.target : null;
        if (target?.closest('[data-image-close]')) closeImageLightbox();
    });

    document.addEventListener('keydown', (event) => {
        if (imageLightbox.hidden) return;

        if (event.key === 'Escape') closeImageLightbox();
        if (event.key === 'Tab') {
            event.preventDefault();
            imageLightboxClose.focus();
        }
    });

    const telegramChannelUrl = 'https://t.me/direct_ulin';
    const maxChannelUrl = 'https://max.ru/channel_direct_ulin';
    const articleCatalog = [{"slug":"itogi-2026-s-novym-2027-godom","title":"А вот и я! Успел до Нового Года!=)","date":"31 декабря 2026","image":"thumbnails/itogi-2026-s-novym-2027-godom.webp.webp?v=cadbcfd65be0","views":"219"},{"slug":"kolltreking-yandex-direct-dlya-saytov","title":"Яндекс допилил свой коллтрекинг для сайтов!","date":"17 декабря 2026","image":"thumbnails/kolltreking-yandex-direct-dlya-saytov.webp.webp?v=c1d82d9d53ad","views":"1.24K"},{"slug":"maksimum-vidimosti-v-poiske","title":"Новая стратегия в Яндекс Директе: «Максимум видимости в Поиске»!","date":"15 декабря 2026","image":"thumbnails/maksimum-vidimosti-v-poiske.jpg.webp?v=a05446dd9aed","views":"1.22K"},{"slug":"keys-avtovykup-yandex-direct","title":"1-й месяц автовыкупа в Яндекс Директ","date":"10 декабря 2026","image":"thumbnails/keys-avtovykup-yandex-direct.webp.webp?v=c22848c39cfd","views":"1.35K"},{"slug":"korrektirovki-po-ploshchadkam-yandex-direct","title":"В Яндекс Директе появились корректировки по площадкам!","date":"1 декабря 2026","image":"thumbnails/korrektirovki-po-ploshchadkam-yandex-direct.jpg.webp?v=278dd4474881","views":"1.51K"},{"slug":"keys-ukladka-plitki-yandex-direct","title":"2-й сезон по укладке плитки в Яндекс Директе закрыт!","date":"6 ноября 2026","image":"thumbnails/keys-ukladka-plitki-yandex-direct-9359f966.png.webp?v=03dcdc6bedf5","views":"2.12K"},{"slug":"yandex-pay-lichnyy-opyt","title":"А мы долго будем молчать, что Яндекс начал монополизировать банки?!","date":"3 ноября 2026","image":"thumbnails/yandex-pay.png.webp?v=7799dd99963d","views":"907"},{"slug":"rasshirenie-dlya-direktologa","title":"Расширение для директолога!","date":"30 октября 2026","image":"thumbnails/rasshirenie-dlya-direktologa.jpg.webp?v=f23bbbd71de7","views":"2.3K"},{"slug":"klonirovanie-tmk-yandex-direct","title":"Теперь можно клонировать ТМК!","date":"27 октября 2026","image":"thumbnails/klonirovanie-tmk-yandex-direct.png.webp?v=7f2d535daf1f","views":"2.19K"},{"slug":"yandex-direct-osnovnye-funktsii-vosstanovleny","title":"Работа основных функций Яндекс Директа восстановлена!","date":"20 октября 2026","image":"thumbnails/yandex-direct-osnovnye-funktsii-vosstanovleny.jpg.webp?v=84e3186981b6","views":"1.92K"},{"slug":"yandex-metrika-zarabotala","title":"Яндекс Метрика тоже заработала!","date":"16 октября 2026","image":"thumbnails/yandex-metrika-zarabotala.png.webp?v=a678de5c348a","views":"2.13K"},{"slug":"yandex-direct-zarabotal","title":"Яндекс Директ заработал!","date":"15 октября 2026","image":"thumbnails/yandex-direct-zarabotal.jpg.webp?v=010066f62457","views":"2K"},{"slug":"yandex-reklama-max-analog-tg-ads","title":"Яндекс раскатал свой аналог TG Ads в MAX!","date":"7 октября 2026","image":"thumbnails/yandex-reklama-max-analog-tg-ads.jpg.webp?v=53ef7204eaf4","views":"2.68K"},{"slug":"yandex-ubral-stranitsy-kataloga-iz-epk","title":"Яндекс убрал страницы каталога из ЕПК!","date":"22 сентября 2026","image":"thumbnails/yandex-ubral-stranitsy-kataloga-iz-epk.jpg.webp?v=caf8c9c1788b","views":"2.53K"},{"slug":"keys-seks-shop-1-god","title":"1 год ведения секс-шопа в Яндекс Директе!","date":"15 сентября 2026","image":"thumbnails/keys-seks-shop-1-god.jpg.webp?v=bd19c59e55f5","views":"2.3K"},{"slug":"sayt-za-2-chasa-s-gpt","title":"Сайт за 2 часа с GPT!","date":"8 сентября 2026","image":"thumbnails/sayt-za-2-chasa-s-gpt.png.webp?v=65f949f2da0a","views":"2.21K"},{"slug":"rasshirennyy-geotargeting-yandex-direct","title":"Расширенный геотаргетинг теперь не отключить!","date":"31 августа 2026","image":"thumbnails/rasshirennyy-geotargeting-yandex-direct.png.webp?v=9b50d957ad7c","views":"1.95K"},{"slug":"agentstvo-ili-frilans-v-2026","title":"Агентство или фриланс в 2026?!","date":"25 августа 2026","image":"thumbnails/agentstvo-ili-frilans-v-2026.jpg.webp?v=6bd855328438","views":"2.2K"},{"slug":"kak-otlichit-reklamu-ot-organiki","title":"А это реклама или органика?","date":"17 августа 2026","image":"thumbnails/yandex-ads-highlighter.jpg.webp?v=374208b7e174","views":"2.15K"},{"slug":"pamyatka-direktologa-2026","title":"Памятка директолога 2026","date":"3 августа 2026","image":"thumbnails/pamyatka-direktologa-2026.jpg.webp?v=0e4ed2ada4f5","views":"2.63K"},{"slug":"kolltreking-v-yandex-direct","title":"В Яндекс Директе появился свой коллтрекинг!","date":"30 июля 2026","image":"thumbnails/kolltreking-v-yandex-direct.jpg.webp?v=6f7e99f103ef","views":"2.42K"},{"slug":"adaptatsiya-byudzheta-yandex-direct","title":"В Яндекс Директе появилась адаптация бюджета","date":"24 июля 2026","image":"thumbnails/adaptatsiya-byudzheta-yandex-direct.jpg.webp?v=ff7ea608ff94","views":"2.44K"},{"slug":"raspisanie-pokazov-reklamy","title":"Какое поставить расписание показов?","date":"23 июля 2026","image":"thumbnails/telegram-280.jpg.webp?v=1f1af43f4984","views":"1.99K"},{"slug":"tsvet-knopki-i-konversiya","title":"Какой цвет кнопки конвертит лучше?","date":"13 июля 2026","image":"thumbnails/telegram-274.jpg.webp?v=db5b19a60049","views":"2.32K"},{"slug":"otklyuchat-li-personalizatsiyu","title":"Как понять, отключать ли персонализацию?","date":"7 июля 2026","image":"thumbnails/telegram-273.jpg.webp?v=4474fea23800","views":"2.27K"},{"slug":"zhdat-nedelyu-posle-izmeneniy","title":"Самое сложное в работе с Яндекс Директ","date":"29 июня 2026","image":"thumbnails/telegram-271.jpg.webp?v=8f17a2e19662","views":"2.42K"},{"slug":"vladelets-schetchika-metriki","title":"Кто владелец счётчика метрики?!","date":"10 июня 2026","image":"thumbnails/telegram-268.png.webp?v=8719e7d13ea8","views":"2.69K"},{"slug":"temnaya-tema-yandex-direct","title":"В Яндекс Директе появилась тёмная тема!","date":"9 июня 2026","image":"thumbnails/yandex-direct-dark-theme.png.webp?v=767718903b8a","views":"2.53K"},{"slug":"otdelnye-posadochnye-stranitsy","title":"Делай больше посадочных страниц!","date":"3 июня 2026","image":"thumbnails/telegram-265.jpg.webp?v=df8b8605266b","views":"2.5K"},{"slug":"semantika-i-avtotargeting","title":"Забудь ты уже про сбор семантики!!!","date":"25 мая 2026","image":"thumbnails/telegram-263.jpg.webp?v=b8490d5a4388","views":"2.68K"},{"slug":"reklama-v-messendzherah-yandex-direct","title":"В Яндекс Директе появилась реклама в мессенджерах!","date":"20 мая 2026","image":"thumbnails/telegram-262.jpg.webp?v=8990b723ae6c","views":"2.45K"},{"slug":"kak-otklyuchit-personalizatsiyu-v-mk","title":"Как отключить Персонализацию объявлений в МК","date":"13 мая 2026","image":"thumbnails/telegram-261.jpg.webp?v=9eff6bbd9a04","views":"2.52K"},{"slug":"personalizatsiya-obyavleniy-yandex-direct","title":"15 мая во всех рк автоматически включится &quot;Персонализация&quot;","date":"12 мая 2026","image":"thumbnails/telegram-260.png.webp?v=d030906629a6","views":"2.31K"},{"slug":"avtotargeting-yandex-direct","title":"Автотаргет Яндекс Директа опирается на:","date":"27 апреля 2026","image":"thumbnails/telegram-259.jpg.webp?v=94dbbcb6a58d","views":"2.86K"},{"slug":"sezonnost-v-reklame","title":"Как сезонность влияет на рекламу","date":"14 апреля 2026","image":"thumbnails/telegram-258.jpg.webp?v=e3bbb193d68e","views":"2.34K"},{"slug":"rezervnye-posadochnye-stranitsy-yandex-direct","title":"Резервные посадочные страницы в Яндекс Директ","date":"8 апреля 2026","image":"thumbnails/telegram-257.png.webp?v=0067dc0f89a8","views":"2.24K"},{"slug":"smena-atributsii-i-obuchenie-strategii","title":"Смена атрибуции больше не вызывает переобучение стратегий!","date":"26 марта 2026","image":"thumbnails/telegram-256.png.webp?v=dc7d67ef0804","views":"2.78K"},{"slug":"keys-seks-shop-yandex-direct","title":"Кейс: Секс-шоп в Яндекс Директ","date":"23 марта 2026","image":"thumbnails/adult-store-case.png.webp?v=a211d93cf56e","views":"2.37K"},{"slug":"kak-zapuskat-tmk","title":"Как правильно запускать ТМК?","date":"11 марта 2026","image":"thumbnails/telegram-254.png.webp?v=84ecb2c94d6a","views":"2.24K"},{"slug":"pylesosim-provalnye-auktsiony","title":"Пылесосим провальные аукционы!","date":"5 марта 2026","image":"thumbnails/telegram-253.jpg.webp?v=f36031b641f6","views":"2.39K"},{"slug":"masshtabirovanie-dublirovaniem-kampaniy","title":"Ещё один способ масштабирования кампаний","date":"3 марта 2026","image":"thumbnails/telegram-252.png.webp?v=c6d5eeac100c","views":"2.13K"},{"slug":"oshibka-postoyanno-menyat-nastroyki","title":"Самая распространенная ошибка с работой в Яндекс Директ","date":"26 февраля 2026","image":"thumbnails/telegram-251.jpg.webp?v=54770e5dbf10","views":"2.11K"},{"slug":"strategiya-na-poiske-v-2026","title":"Какую стратегию на поиске выбрать в 2026 году?","date":"18 февраля 2026","image":"thumbnails/telegram-250.jpg.webp?v=a92b3dcabd17","views":"2.07K"},{"slug":"analiz-poiska-i-rsya","title":"Как анализировать Поиск и РСЯ","date":"10 февраля 2026","image":"thumbnails/telegram-248.jpg.webp?v=a8772bb6985d","views":"2.41K"},{"slug":"minus-slova-v-novom-mastere-otchetov","title":"В новом мастере отчётов теперь можно минусовать слова!","date":"31 января 2026","image":"thumbnails/telegram-245.png.webp?v=c61539751fcd","views":"2.41K"},{"slug":"menshe-ogranicheniy-luchshe-reklama","title":"Чем меньше ограничений – тем лучше работает реклама!","date":"29 января 2026","image":"thumbnails/telegram-244.jpg.webp?v=4cc99fcb264d","views":"2.07K"},{"slug":"korrektirovki-v-reklamnoy-kampanii-na-starte","title":"Какие корректировки ставить в РК на старте?","date":"23 января 2026","image":"thumbnails/telegram-243.jpg.webp?v=7f345de8a61b","views":"2.09K"},{"slug":"stabilnaya-reklama-yandex-direct","title":"Как сделать рекламу в Яндекс Директ стабильной?","date":"19 января 2026","image":"thumbnails/telegram-241.jpg.webp?v=320b5360ed39","views":"2.07K"},{"slug":"reklamnyy-byudzhet-yandex-direct-2026","title":"Какой бюджет выделить на Яндекс Директ в 2026 году?","date":"15 января 2026","image":"thumbnails/telegram-240.jpg.webp?v=b520315fc16e","views":"2.25K"},{"slug":"130-lidov-dostavka-sushi","title":"130 лидов по доставке суши за прошлую неделю!","date":"12 января 2026","image":"thumbnails/telegram-239.jpg.webp?v=c162c6e5a30a","views":"2.13K"},{"slug":"chto-vazhno-direktologu-v-2026","title":"Что важно для директолога в 2026 году?","date":"9 января 2026","image":"thumbnails/telegram-236.jpg.webp?v=d3adf8513ce1","views":"1.97K"},{"slug":"s-1-yanvarya-nds-22","title":"С 1 января НДС 22%","date":"29 декабря 2025","image":"thumbnails/telegram-2025-233.jpg.webp?v=a71407548857","views":"1.79K"},{"slug":"vsegda-ostavlyay-dver-priotkrytoy","title":"Всегда оставляй дверь приоткрытой.","date":"25 декабря 2025","image":"thumbnails/telegram-2025-231.jpg.webp?v=ff9e1e9d3b05","views":"1.89K"},{"slug":"v-novom-mastere-otchetov-teper-mozhno-chistit-ploschadki","title":"В новом мастере отчётов теперь можно чистить площадки!","date":"16 декабря 2025","image":"thumbnails/telegram-2025-229.png.webp?v=f451930b1197","views":"2.08K"},{"slug":"chto-luchshe-zapuskat-v-internet-magazinah","title":"Что лучше запускать в интернет-магазинах?!","date":"11 декабря 2025","image":"thumbnails/telegram-2025-227.jpg.webp?v=2ead7cbfff3a","views":"2.21K"},{"slug":"zapuskay-vtoruyu-tmk","title":"Запускай вторую ТМК!","date":"8 декабря 2025","image":"thumbnails/telegram-2025-225.jpg.webp?v=68f0b56d600f","views":"1.95K"},{"slug":"nikogda-ne-stav-dnevnoe-ogranichenie-na-akkaunte","title":"Никогда не ставь дневное ограничение на аккаунте!","date":"5 декабря 2025","image":"thumbnails/telegram-2025-224.jpg.webp?v=94bea01cd698","views":"2.06K"},{"slug":"kak-zapuskat-ozk-chtoby-rabotala","title":"Как запускать ОЗК чтобы работала","date":"20 ноября 2025","image":"thumbnails/telegram-2025-222.jpg.webp?v=ca5b2be11341","views":"2.28K"},{"slug":"rasshirenie-dlya-chistki-ploschadok-v-setyah-v1-2","title":"Расширение для чистки площадок в сетях v1.2","date":"12 ноября 2025","image":"thumbnails/telegram-2025-221.png.webp?v=a0dbbee7ef0c","views":"2.42K"},{"slug":"kak-skachat-kartinki-s-lyubogo-sayta","title":"Как скачать картинки с любого сайта","date":"27 октября 2025","image":"thumbnails/telegram-2025-217.png.webp?v=9f5b9820003e","views":"2.44K"},{"slug":"tsifry-tsifry-tsifry","title":"Цифры, цифры, цифры!","date":"21 октября 2025","image":"thumbnails/telegram-2025-215.jpg.webp?v=9c7d7ad1ec9b","views":"2.14K"},{"slug":"yandeks-obnovil-direkt-kommander","title":"Яндекс обновил Директ Коммандер!","date":"17 октября 2025","image":"thumbnails/telegram-2025-213.png.webp?v=fe1c04470b9d","views":"2.02K"},{"slug":"v-tilde-est-odna-tsel-dlya-otslezhivaniya-vseh-form-na-sayte","title":"В Тильде есть одна цель для отслеживания всех форм на сайте!","date":"16 октября 2025","image":"thumbnails/telegram-2025-212.jpg.webp?v=c64488afcae2","views":"2.11K"},{"slug":"a-zachem-po-brendu-to-pokazyvatsya","title":"А зачем по бренду-то показываться?!","date":"13 октября 2025","image":"thumbnails/telegram-2025-211.jpg.webp?v=4d74100a6683","views":"1.93K"},{"slug":"yandeks-anonsiroval-naruzhnuyu-reklamu","title":"Яндекс анонсировал наружную рекламу!","date":"9 октября 2025","image":"thumbnails/telegram-2025-210.png.webp?v=898e6e962f74","views":"1.96K"},{"slug":"hotel-uvidet-kak-tvoe-obyavlenie-pokazyvaetsya-na-razlichnyh-saytah","title":"Хотел увидеть как твоё объявление показывается на различных сайтах?","date":"8 октября 2025","image":"thumbnails/telegram-2025-209.jpg.webp?v=c2f898f09c46","views":"1.83K"},{"slug":"a-tmk-na-klikah-ili-na-konversiyah-zapuskat","title":"А ТМК на кликах или на конверсиях запускать?","date":"3 октября 2025","image":"thumbnails/telegram-2025-207.png.webp?v=3be068226197","views":"2.01K"},{"slug":"yandeks-obnovil-sertifikatsiyu","title":"Яндекс обновил сертификацию!","date":"1 октября 2025","image":"thumbnails/telegram-2025-206.png.webp?v=ad5f9c35b5b2","views":"1.66K"},{"slug":"kak-reklamirovat-internet-magazin-v-yandeks-direkt","title":"Как рекламировать интернет-магазин в Яндекс Директ","date":"29 сентября 2025","image":"thumbnails/telegram-2025-205.jpg.webp?v=29cb1a88437c","views":"1.69K"},{"slug":"yandeks-raskatal-bolee-detalnoe-droblenie-po-geo-v-direkte","title":"Яндекс раскатал более детальное дробление по гео в Директе","date":"26 сентября 2025","image":"thumbnails/telegram-2025-203.png.webp?v=b9c4af1d6140","views":"1.78K"},{"slug":"kak-vam-otelnaya","title":"Как вам отельная?)","date":"22 сентября 2025","image":"thumbnails/telegram-2025-202.jpg.webp?v=d86b9f08f7f3","views":"1.9K"},{"slug":"vse-esche-delaesh-lendingi-na-tilde","title":"Всё ещё делаешь лендинги на Тильде?!","date":"16 сентября 2025","image":"thumbnails/telegram-2025-198.png.webp?v=2f488983cbac","views":"1.79K"},{"slug":"keys-dostavka-sushi-i-rollov-v-yandeks-direkt","title":"Кейс: Доставка суши и роллов в Рязани","date":"11 сентября 2025","image":"thumbnails/telegram-2025-197.jpg.webp?v=557899ceba9f","views":"1.7K"},{"slug":"kak-v-mk-otklyuchit-galochki-avtotargetinga","title":"Как в МК отключить галочки автотаргетинга","date":"8 сентября 2025","image":"thumbnails/telegram-2025-196.png.webp?v=db60e1d2f1b0","views":"1.94K"},{"slug":"1-sentyabrya-den-sushi-i-rollov","title":"1 сентября – ДЕНЬ СУШИ И РОЛЛОВ!!!","date":"2 сентября 2025","image":"thumbnails/telegram-2025-195.png.webp?v=1ff8c45f169e","views":"1.85K"},{"slug":"kursy-bespolezny","title":"Курсы бесполезны","date":"27 августа 2025","image":"thumbnails/telegram-2025-194.jpg.webp?v=f824ed1d9963","views":"2.04K"},{"slug":"kak-vesti-svoy-tg-kanal-i-zachem-on-voobsche","title":"Как вести свой тг канал и зачем он вообще?!","date":"19 августа 2025","image":"thumbnails/telegram-2025-191.jpg.webp?v=f06d4d2558e2","views":"1.58K"},{"slug":"kombinatornye-obyavleniya-novyy-tip-obyavleniy-v-yandeks-direkt","title":"Комбинаторные объявления – новый тип объявлений в Яндекс Директ!","date":"19 августа 2025","image":"thumbnails/telegram-2025-192.png.webp?v=229c24fd702f","views":"1.94K"},{"slug":"tam-dengi-esche-est-na-nedele-popolnyu","title":"Там деньги ещё есть, на неделе пополню","date":"18 августа 2025","image":"thumbnails/telegram-2025-190.jpg.webp?v=9bf6c8480730","views":"1.37K"},{"slug":"ne-rabotay-s-bednymi","title":"Не работай с бедными","date":"14 августа 2025","image":"thumbnails/telegram-2025-187.jpg.webp?v=e42fea8fc0c9","views":"1.25K"},{"slug":"ne-zhdi-krasnoy-plashki-a-obnovi-strategiyu","title":"Не жди красной плашки, а обнови стратегию","date":"11 августа 2025","image":"thumbnails/telegram-2025-185.png.webp?v=a8c70285789f","views":"1.32K"},{"slug":"novaya-strategiya-v-yandeks-direkt","title":"Новая стратегия в Яндекс Директ","date":"6 августа 2025","image":"thumbnails/telegram-2025-184.png.webp?v=7457a099e981","views":"1.72K"},{"slug":"nam-ne-nuzhen-kolltreking","title":"Нам не нужен коллтрекинг!","date":"23 июля 2025","image":"thumbnails/telegram-2025-179.jpg.webp?v=368e0a8b03bf","views":"1.86K"},{"slug":"ne-rabotay-bez-100-predoplaty","title":"Не работай без 100% предоплаты","date":"21 июля 2025","image":"thumbnails/telegram-2025-178.jpg.webp?v=2c951da19bed","views":"1.57K"},{"slug":"printsip-raboty-rsya-v-2025-godu","title":"Принцип работы РСЯ в 2025 году","date":"18 июля 2025","image":"thumbnails/telegram-2025-177.jpg.webp?v=ac550cbaeb52","views":"1.52K"},{"slug":"snizhaem-cpl-cherez-master-kampaniy","title":"Снижаем CPL через Мастер Кампаний","date":"9 июля 2025","image":"thumbnails/telegram-2025-176.png.webp?v=e8a20f3a9218","views":"1.89K"},{"slug":"kak-massovo-vo-vseh-rk-vybrat-pokazy-po-radiusu","title":"Как массово во всех рк выбрать показы по радиусу","date":"7 июля 2025","image":"thumbnails/telegram-2025-175.jpg.webp?v=27f540f068ef","views":"1.68K"},{"slug":"samyy-vazhnyy-blok-sayta-pervyy","title":"Самый важный блок сайта – первый!","date":"4 июля 2025","image":"thumbnails/telegram-2025-174.jpg.webp?v=d110f76b7c63","views":"1.68K"},{"slug":"kak-otklyuchit-stranitsy-kataloga-v-tmk","title":"Как отключить страницы каталога в ТМК","date":"2 июля 2025","image":"thumbnails/telegram-2025-173.png.webp?v=cfa695fbb421","views":"1.71K"},{"slug":"kak-ostavit-v-poiske-tolko-reklamnuyu-vydachu","title":"Как оставить в поиске только рекламную выдачу","date":"30 июня 2025","image":"thumbnails/telegram-2025-172.png.webp?v=51b8e60e26d2","views":"1.47K"},{"slug":"v-kakih-nishah-nuzhen-tolko-poisk","title":"В каких нишах нужен только Поиск?","date":"26 июня 2025","image":"thumbnails/telegram-2025-171.jpg.webp?v=ac4ee47b2909","views":"1.56K"},{"slug":"1-novoe-mesto-pokaza-na-poiske-galereya-uslug","title":"+1 новое место показа на поиске: Галерея услуг!","date":"25 июня 2025","image":"thumbnails/telegram-2025-169.png.webp?v=3208d738b2d8","views":"1.45K"},{"slug":"usloviya-pokaza-reklamy-na-poiske-i-v-rsya","title":"Условия показа рекламы на Поиске и в РСЯ","date":"23 июня 2025","image":"thumbnails/telegram-2025-168.jpg.webp?v=8df85ad224fb","views":"1.39K"},{"slug":"shapka-sayta-eto-baza","title":"Шапка сайта – это база!","date":"19 июня 2025","image":"thumbnails/telegram-2025-167.jpg.webp?v=a1fe1824be73","views":"1.45K"},{"slug":"tovarka-bomba-chestno-govorya","title":"Товарка – бомба, честно говоря!","date":"17 июня 2025","image":"thumbnails/telegram-2025-166.png.webp?v=86600884e147","views":"1.54K"},{"slug":"prosteyshiy-sposob-analizirovat-yandeks-direkt","title":"Простейший способ анализировать Яндекс Директ","date":"10 июня 2025","image":"thumbnails/telegram-2025-163.jpg.webp?v=b3c2832f9585","views":"1.57K"},{"slug":"pamyatka-direktologa","title":"Памятка директолога","date":"5 июня 2025","image":"thumbnails/telegram-2025-160.jpg.webp?v=1810c68a934c","views":"1.86K"},{"slug":"na-chem-sdelat-sayt-dlya-kontekstnoy-reklamy","title":"На чем сделать сайт для контекстной рекламы?","date":"3 июня 2025","image":"thumbnails/telegram-2025-159.jpg.webp?v=de7451c28f00","views":"1.52K"},{"slug":"drr-bolshe-ne-nuzhen","title":"ДРР больше не нужен!","date":"30 мая 2025","image":"thumbnails/telegram-2025-156.png.webp?v=a4957f85dfbe","views":"1.55K"},{"slug":"roman-ya-ne-vizhu-nashu-reklamu-na-poiske","title":"- Роман, я не вижу нашу рекламу на Поиске!","date":"29 мая 2025","image":"thumbnails/telegram-2025-155.png.webp?v=ee557fe76780","views":"1.44K"},{"slug":"3-usloviya-uspeshnoy-reklamy-v-yandeks-direkt","title":"3 условия успешной рекламы в Яндекс Директ","date":"27 мая 2025","image":"thumbnails/telegram-2025-154.jpg.webp?v=48cf69c00ecd","views":"1.66K"},{"slug":"a-ty-zaregistriroval-svoy-sayt-v-rkn","title":"А ты зарегистрировал свой сайт в РКН?","date":"26 мая 2025","image":"thumbnails/telegram-2025-153.jpg.webp?v=219b05104e8a","views":"1.86K"},{"slug":"kak-zapuskat-rsya-v-2025-godu","title":"Как запускать РСЯ в 2025 году?","date":"19 мая 2025","image":"thumbnails/telegram-2025-151.jpg.webp?v=d9cddbff361c","views":"2.55K"},{"slug":"3-glavnyh-voprosa-klientu","title":"3 главных вопроса клиенту","date":"15 мая 2025","image":"thumbnails/telegram-2025-150.jpg.webp?v=b8e350da441c","views":"1.75K"},{"slug":"nastroyka-yandeks-direkta-za-5-000r-i-za-50-000r","title":"Настройка Яндекс Директа за 5.000р. и за 50.000р.","date":"13 мая 2025","image":"thumbnails/telegram-2025-149.jpg.webp?v=02b927f6191f","views":"1.5K"},{"slug":"otzyvy-na-sayte-pokazatel-doveriya","title":"Отзывы на сайте - показатель доверия","date":"11 мая 2025","image":"thumbnails/telegram-2025-147.jpg.webp?v=c56ca13ae495","views":"1.07K"},{"slug":"sayt-iz-neyrokartinok-ne-prodaet","title":"Сайт из нейрокартинок не продает","date":"7 мая 2025","image":"thumbnails/telegram-2025-145.jpg.webp?v=fac379225bc8","views":"1.04K"},{"slug":"skolko-vremeni-nado-na-test-v-yandeks-direkt","title":"Сколько времени надо на тест в Яндекс Директ?","date":"5 мая 2025","image":"thumbnails/telegram-2025-143.jpg.webp?v=532b3dc14710","views":"922"},{"slug":"mk-za-ozk-ne-rabotaet-govorili-oni","title":"МК за ОЗК не работает, говорили они.","date":"2 мая 2025","image":"thumbnails/telegram-2025-142.png.webp?v=214b30d245e8","views":"1.03K"},{"slug":"kak-stat-krutym-direktologom","title":"Как стать крутым директологом","date":"1 мая 2025","image":"thumbnails/telegram-2025-141.jpg.webp?v=7c27858d86f9","views":"996"},{"slug":"reklamu-na-poiske-vidish-a-ona-est","title":"Рекламу на Поиске видишь? А она есть!","date":"30 апреля 2025","image":"thumbnails/telegram-2025-140.png.webp?v=81bdd8cf6b4c","views":"849"},{"slug":"korrektirovka-reklamy-na-smart-tv","title":"Корректировка рекламы на Smart TV","date":"29 апреля 2025","image":"thumbnails/telegram-2025-138.jpg.webp?v=3b6ed37c4c09","views":"862"},{"slug":"nedelnyy-otchet-zalog-uspeshnoy-reklamy","title":"Недельный отчёт - залог успешной рекламы.","date":"28 апреля 2025","image":"thumbnails/telegram-2025-137.png.webp?v=5aad44e9bb1e","views":"902"},{"slug":"zachem-tenchat-direktologu-frilanseru","title":"Зачем тенчат директологу фрилансеру?","date":"25 апреля 2025","image":"thumbnails/telegram-2025-136.jpg.webp?v=d5a35309895f","views":"930"},{"slug":"start-za-ozk-oplata-za-konversii","title":"Старт за ОЗК (оплата за конверсии)","date":"23 апреля 2025","image":"thumbnails/telegram-2025-135.jpg.webp?v=d1c1fd678d12","views":"948"},{"slug":"gde-brat-klientov-direktologu-frilanseru-v-2025-godu","title":"Где брать клиентов Директологу фрилансеру в 2025 году?","date":"22 апреля 2025","image":"thumbnails/telegram-2025-134.jpg.webp?v=833ea65c5777","views":"844"},{"slug":"kogda-nuzhen-kolltreking","title":"Когда нужен коллтрекинг?","date":"21 апреля 2025","image":"thumbnails/telegram-2025-133.jpg.webp?v=c2e27ba0271b","views":"755"},{"slug":"idealnoe-obyavlenie-na-poiske","title":"Идеальное объявление на Поиске","date":"18 апреля 2025","image":"thumbnails/telegram-2025-132.jpg.webp?v=9cf7d802be45","views":"874"},{"slug":"vse-esche-chistish-ploschadki-v-mk-togda-my-idem-k-vam","title":"Всё ещё чистишь площадки в МК? Тогда мы идём к вам!","date":"17 апреля 2025","image":"thumbnails/telegram-2025-129.jpg.webp?v=5a9cdb94f0f3","views":"850"},{"slug":"reputatsiya-dlya-direktologa","title":"Репутация для директолога","date":"16 апреля 2025","image":"thumbnails/telegram-2025-128.jpg.webp?v=3cf3e9d757a0","views":"678"},{"slug":"pochemu-mnogo-rk-na-klikah-ploho","title":"Почему много рк на кликах - плохо","date":"14 апреля 2025","image":"thumbnails/telegram-2025-126.jpg.webp?v=07fb1f35d5cc","views":"691"},{"slug":"zakladki-po-proektam-ili-kak-vesti-mnogo-proektov","title":"Закладки по проектам или как вести много проектов","date":"10 апреля 2025","image":"thumbnails/telegram-2025-125.jpg.webp?v=8bfd147526ff","views":"932"},{"slug":"kak-prokachat-rk-za-ozk","title":"Как прокачать рк за ОЗК","date":"9 апреля 2025","image":"thumbnails/telegram-2025-124.jpg.webp?v=81434ced0452","views":"826"},{"slug":"modifikatsiya-rasshireniya-dlya-chistki-ploschadok-v-setyah","title":"Модификация расширения для чистки площадок в сетях","date":"8 апреля 2025","image":"thumbnails/telegram-2025-123.jpg.webp?v=5241f29426fb","views":"817"},{"slug":"ponedelnik-direktologa","title":"Понедельник Директолога","date":"7 апреля 2025","image":"thumbnails/telegram-2025-122.jpg.webp?v=66d54c922fed","views":"745"},{"slug":"kak-raskrutit-svoy-tg-kanal","title":"Как раскрутить свой ТГ-канал","date":"4 апреля 2025","image":"thumbnails/telegram-2025-120.jpg.webp?v=4bea4ca8489a","views":"753"},{"slug":"kak-direktologu-besplatno-raskrutitsya-v-internete","title":"Как директологу бесплатно раскрутиться в интернете?","date":"2 апреля 2025","image":"thumbnails/telegram-2025-118.jpg.webp?v=7244660a8eb0","views":"799"},{"slug":"ne-delay-obschuyu-epk-na-poisk-i-seti-odnovremenno","title":"Не делай общую ЕПК на поиск и сети одновременно","date":"28 марта 2025","image":"thumbnails/telegram-2025-115.jpg.webp?v=7a28e49019c5","views":"732"},{"slug":"obuchenie-strategiy-vo-glave-ugla","title":"Обучение стратегий во главе угла.","date":"25 марта 2025","image":"thumbnails/telegram-2025-112.jpg.webp?v=94be4e3e28f1","views":"773"},{"slug":"reklamiruysya-vezde","title":"Рекламируйся везде!","date":"25 марта 2025","image":"thumbnails/telegram-2025-113.jpg.webp?v=1ed680cabbf8","views":"655"},{"slug":"rasshirenie-dlya-chistki-ploschadok-v-setyah","title":"Расширение для чистки площадок в сетях","date":"22 марта 2025","image":"thumbnails/telegram-2025-111.jpg.webp?v=343673786ce2","views":"1.3K"},{"slug":"snachala-sozdaetsya-sayt-potom-zapuskaetsya-reklama-ne-naoborot","title":"Сначала создаётся сайт, потом запускается реклама — не наоборот!","date":"20 марта 2025","image":"thumbnails/telegram-2025-110.jpg.webp?v=4b42e54dd063","views":"766"},{"slug":"nado-li-ogranichivat-stoimost-klika-v-setyah-i-na-poiske","title":"Надо ли ограничивать стоимость клика в Сетях и на Поиске","date":"15 марта 2025","image":"thumbnails/telegram-2025-108.jpg.webp?v=2fc31a5e61e6","views":"726"},{"slug":"kakoy-byudzhet-vydelit-na-yandeks-direkt-v-2025-godu","title":"Какой бюджет выделить на Яндекс Директ в 2025 году?","date":"13 марта 2025","image":"thumbnails/telegram-2025-107.jpg.webp?v=738a1f6f20e3","views":"697"},{"slug":"keys-dostavka-sushi-i-rollov-v-yandeks-direkt-106","title":"Кейс доставки суши и роллов — март 2025","date":"10 марта 2025","image":"thumbnails/telegram-2025-106.jpg.webp?v=1da5102054e5","views":"859"},{"slug":"ne-opuskay-balans-do-0","title":"Не опускай баланс до 0.","date":"9 марта 2025","image":"thumbnails/telegram-2025-105.jpg.webp?v=dbeafd374ab3","views":"648"},{"slug":"kak-umenshat-tsenu-lida-za-ozk","title":"Как уменьшать цену лида за ОЗК","date":"7 марта 2025","image":"thumbnails/telegram-2025-103.jpg.webp?v=594a21596584","views":"518"},{"slug":"ne-nado-obnovlyat-strategiyu-esli","title":"Не надо обновлять стратегию, если:","date":"6 марта 2025","image":"thumbnails/telegram-2025-102.jpg.webp?v=5264734479bf","views":"484"},{"slug":"kak-chasto-menyat-strategiyu-byudzhet-vnosit-korrektirovki","title":"Как часто менять стратегию/бюджет, вносить корректировки","date":"3 марта 2025","image":"thumbnails/telegram-2025-101.jpg.webp?v=7ab3209bd97b","views":"545"},{"slug":"v-ponedelnik-zhiznenno-vazhno-proverit-balans-akkaunta-on-ne-dolzhen-byt","title":"В понедельник жизненно важно проверить баланс аккаунта. Он не должен быть меньше недельного бюджета…","date":"2 марта 2025","image":"thumbnails/telegram-2025-100.jpg.webp?v=653ea0baa061","views":"546"},{"slug":"za-ozk-banyat","title":"За ОЗК банят","date":"28 февраля 2025","image":"thumbnails/telegram-2025-99.jpg.webp?v=6a419fd4ee32","views":"538"},{"slug":"kopirovat-zapuschennuyu-rk-luchshe-cherez-veb-interfeys-a-redaktirovat-u","title":"Копировать запущенную рк лучше через веб-интерфейс, а редактировать уже в Коммандере.","date":"27 февраля 2025","image":"thumbnails/telegram-2025-98.jpg.webp?v=c38f9553e30a","views":"544"},{"slug":"zachem-chistit-ploschadki-v-rk-za-ozk","title":"Зачем чистить площадки в рк за ОЗК","date":"25 февраля 2025","image":"thumbnails/telegram-2025-96.jpg.webp?v=5e38206f1b5c","views":"533"},{"slug":"zachem-vesti-istoriyu-otchety-po-proektam-dlya-sebya","title":"Зачем вести историю/отчёты по проектам для себя","date":"24 февраля 2025","image":"thumbnails/telegram-2025-94.jpg.webp?v=a92b3dcabd17","views":"504"},{"slug":"kak-iskat-klientov-direktologu-v-2025-godu","title":"Как искать клиентов директологу в 2025 году.","date":"23 февраля 2025","image":"thumbnails/telegram-2025-89.jpg.webp?v=fe049d559329","views":"476"},{"slug":"nikogda-ne-zapuskay-rsya-srazu-na-bolshom-byudzhete","title":"Никогда не запускай РСЯ сразу на большом бюджете.","date":"22 февраля 2025","image":"thumbnails/telegram-2025-88.jpg.webp?v=67d977c8a38b","views":"460"},{"slug":"ban-za-ozk-oplata-za-konversii-v-2025-godu","title":"Бан за ОЗК (оплата за конверсии) в 2025 году","date":"21 февраля 2025","image":"thumbnails/telegram-2025-87.jpg.webp?v=e68c96a8b894","views":"462"},{"slug":"uspeshnost-reklamy-v-yandeks-direkt-v-2025-godu-na-90-zavisit-ot-sayta-i","title":"Успешность рекламы в Яндекс Директ в 2025 году на 90% зависит от сайта и продукта.","date":"19 февраля 2025","image":"thumbnails/telegram-2025-86.jpg.webp?v=3d9bf7b020e5","views":"470"},{"slug":"chem-prosche-tem-luchshe","title":"&quot;Чем проще, тем лучше&quot;.","date":"18 февраля 2025","image":"thumbnails/telegram-2025-85.jpg.webp?v=d544d09d91a2","views":"440"},{"slug":"zachem-sobirat-semantiku-esli-est-avtotargeting","title":"Зачем собирать семантику, если есть автотаргетинг?)","date":"16 февраля 2025","image":"thumbnails/telegram-2025-83.jpg.webp?v=648212de0b7c","views":"476"},{"slug":"kakuyu-strategiyu-vybrat-v-yandeks-direkte-v-2025","title":"Какую стратегию выбрать в Яндекс Директе в 2025?","date":"15 февраля 2025","image":"thumbnails/telegram-2025-82.jpg.webp?v=803e348daaa2","views":"610"},{"slug":"osnovnye-kommercheskie-klyuchi-dlya-sbora-semantiki","title":"Основные коммерческие ключи для сбора семантики:","date":"7 февраля 2025","image":"thumbnails/telegram-channel-avatar.jpg.webp?v=fb5d0998e616","views":"783"},{"slug":"esli-u-vas-net-bogatyh-roditeley-svyazey-vy-rodilis-v-za-zho-muho-i-td-t","title":"Если у вас нет богатых родителей, связей, вы родились в за жо мухо и тд, то единственный выход в 2025…","date":"6 февраля 2025","image":"thumbnails/telegram-2025-75.jpg.webp?v=528da8b68d44","views":"521"},{"slug":"ocherednoy-raz-ubezhdayus-v-zolotom-pravile-direkta-rabotaet-ne-lez","title":"Очередной раз убеждаюсь в золотом правиле Директа: &quot;работает - не лезь&quot;.","date":"5 февраля 2025","image":"thumbnails/telegram-2025-74.jpg.webp?v=de640aefa9b9","views":"436"},{"slug":"master-kampaniy-v-2025-m-godu","title":"Мастер Кампаний в 2025-м году.","date":"30 января 2025","image":"thumbnails/telegram-2025-72.jpg.webp?v=45ab1e2af80f","views":"528"},{"slug":"v-etom-godu-v-direkte-poyavilsya-novyy-vid-reklamnogo-razmescheniya-dina","title":"В этом году в Директе появился новый вид рекламного размещения: &quot;Динамические места на Поиске&quot;","date":"27 января 2025","image":"thumbnails/telegram-channel-avatar.jpg.webp?v=fb5d0998e616","views":"595"},{"slug":"https-www-fotor-com","title":"Fotor: создание баннеров для РСЯ с помощью ИИ","date":"22 января 2025","image":"thumbnails/telegram-2025-69.jpg.webp?v=7351cddf1278","views":"738"},{"slug":"keys-mobilnyy-vyezdnoy-shinomontazh","title":"Кейс &quot;Мобильный/Выездной шиномонтаж&quot;.","date":"19 января 2025","image":"thumbnails/telegram-2025-67.jpg.webp?v=baf49c47e206","views":"598"},{"slug":"stoit-li-obuchat-rk-v-yandeks-direkte-na-tselyah-kolltrekinga","title":"Стоит ли обучать рк в Яндекс Директе на целях коллтрекинга.","date":"17 января 2025","image":"thumbnails/telegram-2025-66.jpg.webp?v=64581f508ae6","views":"487"},{"slug":"keys-prokat-gornolyzhnogo-snaryazheniya-v-yandeks-direkt","title":"Кейс: Прокат горнолыжного снаряжения в Яндекс Директ","date":"10 января 2025","image":"thumbnails/telegram-2025-64.jpg.webp?v=3c9d2464d567","views":"525"}];

    const canonicalUrl = document.querySelector('link[rel="canonical"]')?.href || window.location.href;
    const currentArticleIndex = articleCatalog.findIndex(({ slug }) => canonicalUrl.includes(`/${slug}/`));
    const currentArticle = articleCatalog[currentArticleIndex];
    const previousArticle = currentArticleIndex >= 0
        ? articleCatalog[(currentArticleIndex - 1 + articleCatalog.length) % articleCatalog.length]
        : null;
    const nextArticle = currentArticleIndex >= 0
        ? articleCatalog[(currentArticleIndex + 1) % articleCatalog.length]
        : null;
    const articleMeta = blogArticle.querySelector('.article-meta');

    if (currentArticle && articleMeta) {
        const views = document.createElement('span');
        views.className = 'article-views';
        views.title = 'Просмотры исходной публикации в Telegram';
        views.setAttribute('aria-label', `${currentArticle.views} просмотров исходной публикации в Telegram`);
        views.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6S2.5 12 2.5 12Z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="2.8" fill="none" stroke="currentColor" stroke-width="1.8"/></svg><span></span>';
        views.querySelector('span').textContent = currentArticle.views;

        const shareButton = document.createElement('button');
        shareButton.className = 'article-share';
        shareButton.type = 'button';
        shareButton.setAttribute('aria-label', 'Поделиться статьёй');
        shareButton.title = 'Поделиться';
        shareButton.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 11 14.5 5.5M20 11l-5.5 5.5M19.5 11H11c-4.1 0-7 2.4-7 7.2 1.6-2.3 3.8-3.4 7-3.4h3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="article-share-label">Поделиться</span>';

        const previousLink = document.createElement('a');
        previousLink.className = 'article-nav-arrow article-nav-arrow--previous';
        previousLink.href = `../${previousArticle.slug}/`;
        previousLink.setAttribute('aria-label', `Предыдущая статья: ${previousArticle.title}`);
        previousLink.title = 'Предыдущая статья';
        previousLink.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M19 12H5m6-6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

        const nextLink = document.createElement('a');
        nextLink.className = 'article-nav-arrow article-nav-arrow--next';
        nextLink.href = `../${nextArticle.slug}/`;
        nextLink.setAttribute('aria-label', `Следующая статья: ${nextArticle.title}`);
        nextLink.title = 'Следующая статья';
        nextLink.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

        const copyArticleLink = async () => {
            try {
                await navigator.clipboard.writeText(canonicalUrl);
            } catch (error) {
                const temporaryField = document.createElement('textarea');
                temporaryField.value = canonicalUrl;
                temporaryField.setAttribute('readonly', '');
                temporaryField.style.position = 'fixed';
                temporaryField.style.opacity = '0';
                document.body.append(temporaryField);
                try {
                    temporaryField.select();
                    if (!document.execCommand('copy')) throw new Error('Copy was not permitted');
                } finally {
                    temporaryField.remove();
                }
            }
        };

        shareButton.addEventListener('click', async () => {
            const label = shareButton.querySelector('.article-share-label');
            const showCopyResult = (copied) => {
                shareButton.classList.toggle('is-copied', copied);
                label.textContent = copied ? 'Ссылка скопирована' : 'Не удалось скопировать ссылку';
                shareButton.title = label.textContent;
                shareButton.setAttribute('aria-label', label.textContent);
                window.setTimeout(() => {
                    shareButton.classList.remove('is-copied');
                    label.textContent = 'Поделиться';
                    shareButton.title = 'Поделиться';
                    shareButton.setAttribute('aria-label', 'Поделиться статьёй');
                }, 1800);
            };

            if (navigator.share) {
                try {
                    await navigator.share({ title: document.querySelector('h1')?.textContent || document.title, url: canonicalUrl });
                    return;
                } catch (error) {
                    if (error?.name === 'AbortError') return;
                }
            }
            try {
                await copyArticleLink();
                showCopyResult(true);
            } catch (error) {
                showCopyResult(false);
            }
        });

        const articleBody = blogArticle.querySelector('.article-body');

        if (articleBody) {
            const reactionPromptPattern = /^(?:👍|🔥|❤️|❤|👏)\s*[,—:;-]?\s*если\b/iu;
            [...articleBody.querySelectorAll(':scope > p')].forEach((paragraph) => {
                if (reactionPromptPattern.test(paragraph.textContent.trim())) {
                    paragraph.remove();
                }
            });

            if (currentArticle.slug === 'pylesosim-provalnye-auktsiony') {
                const attributionParagraph = [...articleBody.querySelectorAll(':scope > p')]
                    .find((paragraph) => paragraph.textContent.includes('Кейс украл у Николая'));

                if (attributionParagraph) {
                    attributionParagraph.textContent = attributionParagraph.textContent
                        .replace(/\s*Кейс украл у Николая\.?/u, '')
                        .trim();
                }
            }

            const colorBulletParagraphs = [...articleBody.querySelectorAll(':scope > p')]
                .filter((paragraph) => paragraph.textContent.trim().startsWith('⏺'));

            if (colorBulletParagraphs.length === 3) {
                const colorList = document.createElement('ul');
                const colorNames = ['blue', 'green', 'red'];
                colorList.className = 'color-insights';
                colorBulletParagraphs.forEach((paragraph, index) => {
                    const item = document.createElement('li');
                    item.className = `color-insight color-insight--${colorNames[index]}`;
                    item.textContent = paragraph.textContent.trim().replace(/^⏺\s*/, '');
                    colorList.append(item);
                });
                colorBulletParagraphs[0].before(colorList);
                colorBulletParagraphs.forEach((paragraph) => paragraph.remove());
            }

            const footerActions = document.createElement('div');
            const footerUtilities = document.createElement('div');
            footerActions.className = 'article-footer-actions';
            footerActions.id = 'article-footer-actions';
            footerUtilities.className = 'article-footer-utilities';
            footerActions.setAttribute('aria-label', 'Навигация и публикация статьи');
            footerUtilities.append(views, shareButton, nextLink);
            footerActions.append(previousLink, footerUtilities);
            articleBody.append(footerActions);
        }
    }

    const articleContainer = blogArticle.querySelector('.container');

    if (currentArticle && articleContainer) {
        const orderedArticles = [
            ...articleCatalog.slice(currentArticleIndex),
            ...articleCatalog.slice(0, currentArticleIndex)
        ];
        const relatedItems = orderedArticles
            .slice(0, 12)
            .map((article) => {
                const isCurrent = article.slug === currentArticle.slug;
                return `
                <a class="related-article${isCurrent ? ' is-current' : ''}" href="../${article.slug}/"${isCurrent ? ' aria-current="page"' : ''}>
                    <img src="../../img/blog/${article.image}" width="168" height="124" alt="" loading="lazy" decoding="async">
                    <span><strong>${article.title}</strong><time>${article.date}</time></span>
                </a>
            `;
            })
            .join('');

        const sidebar = document.createElement('aside');
        sidebar.className = 'article-sidebar';
        sidebar.setAttribute('aria-label', 'Статьи блога');
        sidebar.innerHTML = `
                <div class="article-author-actions">
                    <a class="button button-telegram" href="${telegramChannelUrl}" target="_blank" rel="noopener noreferrer" aria-label="Открыть канал Романа Улина в Telegram">
                        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M21.6 3.2 18.5 20c-.2 1-1 1.2-1.8.8l-5.4-4-2.6 2.5c-.3.3-.5.5-1 .5l.4-5.6L18.3 5 5.7 12.9l-5.4-1.7c-1.2-.4-1.2-1.2.3-1.8L20 2c1-.4 1.9.2 1.6 1.2z" fill="currentColor"/></svg>
                        Читать в Telegram
                    </a>
                    <a class="button button-max" href="${maxChannelUrl}" target="_blank" rel="noopener noreferrer" aria-label="Открыть канал Романа Улина в MAX">
                        <img src="../../img/max-logo.svg" width="100" height="100" alt="" aria-hidden="true">
                        Читать в MAX
                    </a>
                </div>
            <section class="related-articles">
                <h2>Статьи блога</h2>
                <div class="related-articles-list">${relatedItems}</div>
                <a class="blog-all-link" href="../">Все статьи <span aria-hidden="true">→</span></a>
            </section>
        `;
        const channelActions = sidebar.querySelector('.article-author-actions');
        channelActions.classList.add('article-channel-actions');
        channelActions.setAttribute('aria-label', 'Читать в Telegram и MAX');
        const articleBody = blogArticle.querySelector('.article-body');
        if (articleBody) {
            const navigation = articleBody.querySelector('.article-footer-actions');
            if (navigation) navigation.before(channelActions);
            else articleBody.append(channelActions);
        } else {
            articleContainer.append(channelActions);
        }

        const articleHero = articleContainer.querySelector('.article-hero');
        if (articleHero && articleBody) {
            const articleLayout = document.createElement('div');
            articleLayout.className = 'article-layout';
            articleLayout.classList.add('article-layout--paper', 'article-content--paper');
            const readingPaper = document.createElement('div');
            const readingCopy = document.createElement('div');
            const footerActions = articleBody.querySelector('.article-footer-actions');

            readingPaper.className = 'article-reading-paper';
            readingCopy.className = 'article-body article-body--paper-copy';
            [...articleBody.childNodes].forEach((node) => {
                if (node !== footerActions) {
                    readingCopy.append(node);
                }
            });
            readingPaper.append(articleHero, readingCopy);
            if (footerActions) {
                readingPaper.append(footerActions);
            }
            articleLayout.append(readingPaper, sidebar);
            articleBody.remove();
            articleContainer.append(articleLayout);
        } else {
            articleContainer.append(sidebar);
        }

        const relatedArticlesList = sidebar.querySelector('.related-articles-list');
        if (relatedArticlesList) {
            window.requestAnimationFrame(() => {
                relatedArticlesList.scrollTop = 0;

                try {
                    const cleanUrl = new URL(window.location.href);
                    if (cleanUrl.searchParams.has('feedScroll')) {
                        const position = Number(cleanUrl.searchParams.get('feedScroll'));
                        const state = Number.isFinite(position) && position >= 0
                            ? { ...window.history.state, feedScroll: position }
                            : window.history.state;
                        cleanUrl.searchParams.delete('feedScroll');
                        window.history.replaceState(state, '', cleanUrl.href);
                    }
                } catch (error) {
                    // Cleaning an old scroll parameter is optional for local files.
                }
            });
        }
    }
}
