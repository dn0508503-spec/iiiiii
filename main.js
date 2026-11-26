(() => {
  'use strict';

  /* ==========================================================================
     1. STORAGE & APPLICATION STATE
     ========================================================================== */
  const STORAGE_KEYS = {
    LANG: 'discover_uzbekistan_lang',
    FAVORITES: 'discover_uzbekistan_favorites',
    NEWSLETTER: 'discover_uzbekistan_newsletter'
  };

  function readStorage(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // Ignore storage quota or private-mode errors
    }
  }

  const LANG_META = {
    en: { flag: '🇬🇧', code: 'EN', label: 'English' },
    ru: { flag: '🇷🇺', code: 'RU', label: 'Русский' },
    uz: { flag: '🇺🇿', code: 'UZ', label: 'O‘zbekcha' }
  };

  const savedLang = readStorage(STORAGE_KEYS.LANG, 'en');
  const initialLang = LANG_META[savedLang] ? savedLang : 'en';
  const savedFavorites = readStorage(STORAGE_KEYS.FAVORITES, []);

  const state = {
    lang: initialLang,
    favorites: Array.isArray(savedFavorites) ? savedFavorites : [],
    activeCategory: 'all',
    searchQuery: '',
    activeModalDestId: null,
    galleryFilter: 'all',
    filteredGalleryItems: [],
    lightboxIndex: 0,
    lastGeneratedPlan: null
  };

  /* ==========================================================================
     2. FULL THREE-LANGUAGE TRANSLATION DICTIONARIES (EN / RU / UZ)
     ========================================================================== */
  const TRANSLATIONS = {
    en: {
      'topbar.note': 'CURATED SILK ROAD EXPEDITIONS • SAMARKAND • BUKHARA • KHIVA • TASHKENT',
      'topbar.season': 'PRIME SEASON: MARCH – NOVEMBER',
      'brand.sub': 'SILK ROAD ATELIER',
      'nav.home': 'Home',
      'nav.about': 'About',
      'nav.destinations': 'Destinations',
      'nav.cities': 'Royal Cities',
      'nav.samarkand': 'Samarkand',
      'nav.bukhara': 'Bukhara',
      'nav.khiva': 'Khiva',
      'nav.tashkent': 'Tashkent',
      'nav.khorezm': 'Khorezm',
      'nav.nature': 'Nature',
      'nav.culture': 'Culture',
      'nav.cuisine': 'Cuisine',
      'nav.gallery': 'Gallery',
      'nav.planner': 'Travel Planner',
      'nav.contact': 'Contact',

      'hero.kicker': "39°39'N 66°58'E • JEWEL OF CENTRAL ASIA",
      'hero.title': 'DISCOVER THE MAGIC OF UZBEKISTAN',
      'hero.subtitle': 'A timeless journey through the heart of the Silk Road.',
      'hero.ctaExplore': 'EXPLORE DESTINATIONS',
      'hero.ctaPlan': 'PLAN YOUR JOURNEY',

      'about.eyebrow': 'THE CROSSROADS OF EMPIRES',
      'about.title': 'Where Azure Domes Meet Living Silk Road Legends',
      'about.lead':
        'For over two millennia, Uzbekistan stood as the luminous intellectual and commercial heart of the Great Silk Road—where astronomers mapped the heavens, poets composed verses in marble courtyards, and caravans traded lapis lazuli, silk, and saffron.',
      'about.body':
        'Today, discerning travelers glide effortlessly between UNESCO-listed oasis cities aboard high-speed Afrosiyob trains, staying in restored 19th-century caravanserai boutique hotels, dining in candlelit courtyards, and exploring untouched Tien Shan alpine valleys and ancient Kyzylkum desert citadels.',
      'about.stat1': 'Years of Recorded History',
      'about.stat2': 'UNESCO Heritage Inscriptions',
      'about.stat3': 'Days of Golden Sunshine',
      'about.caption': 'Hand-woven Margilan Silk & Bukhara Architecture',

      'dest.eyebrow': 'CURATED PORTFOLIO',
      'dest.title': 'Iconic Destinations Across Uzbekistan',
      'dest.subtitle':
        'Explore fourteen extraordinary landmarks—from Timurid architectural masterpieces to ancient desert fortresses and emerald mountain lakes.',
      'dest.searchPlaceholder': 'Search destinations, cities, or landmarks...',
      'dest.catAll': 'All (14)',
      'dest.catUnesco': 'UNESCO Cities',
      'dest.catFortresses': 'Ancient Fortresses',
      'dest.catNature': 'Alpine & Nature',
      'dest.catModern': 'Bazaars & Capital',
      'dest.catFavorites': 'Saved Favorites',
      'dest.emptyText': 'No destinations match your current filter or saved favorites list.',
      'dest.resetBtn': 'SHOW ALL DESTINATIONS',

      'samarkand.eyebrow': 'CHAPTER I • TIMURID CAPITAL',
      'samarkand.title': 'Samarkand: Mirror of the World',
      'samarkand.intro':
        'Crowned by Amir Timur in the 14th century as the dazzling capital of his empire, Samarkand radiates cobalt-blue majesty, monumental calligraphy, and celestial symmetry.',
      'samarkand.m1Title': 'Registan Square',
      'samarkand.m1Desc':
        'An ensemble of three monumental madrasahs—Ulugh Beg, Sher-Dor, and Tilya-Kori—framing the most celebrated public plaza in the Islamic world with gold-leaf domes and roaring mosaic tigers.',
      'samarkand.m2Title': 'Shah-i-Zinda Necropolis',
      'samarkand.m2Desc':
        'An intimate, ascending avenue of royal mausoleums clad in the richest spectrum of turquoise majolica, carved terracotta, and starry geometric tilework ever assembled.',
      'samarkand.m3Title': 'Gur-e-Amir Mausoleum',
      'samarkand.m3Desc':
        'The fluted azure dome resting place of Amir Timur and astronomer-king Ulugh Beg—an architectural masterpiece that directly inspired the Taj Mahal.',

      'bukhara.eyebrow': 'CHAPTER II • BUKHORO-I SHARIF',
      'bukhara.title': 'Bukhara: Two Millennia of Sacred Oasis Calm',
      'bukhara.intro':
        'With over 140 protected architectural monuments within walking distance, Bukhara feels untouched by time—a labyrinth of domed trading bazaars, mulberry-shaded stone pools, and soaring baked-brick minarets.',
      'bukhara.m1Title': 'Poi Kalyan Ensemble',
      'bukhara.m1Desc':
        'Anchored by the 47-meter Kalyan Minaret (1127)—so breathtaking it spared the tower from Genghis Khan—flanked by the grand Kalyan Mosque and Mir-i-Arab Madrasah.',
      'bukhara.m2Title': 'The Ark Fortress',
      'bukhara.m2Desc':
        'A colossal 5th-century royal citadel rising above Registan Square in Bukhara, serving as the fortified residence of Bukharan Emirs for over fifteen centuries.',
      'bukhara.m3Title': 'Lyabi-Hauz Plaza',
      'bukhara.m3Desc':
        'Bukhara’s serene social heart: a 17th-century stone reservoir framed by ancient mulberry trees, Nadir Divan-Begi Madrasah, and open-air tea pavilions.',

      'khiva.eyebrow': 'CHAPTER III • LIVING OPEN-AIR MUSEUM',
      'khiva.title': 'Khiva: The Walled Mirage of Itchan Kala',
      'khiva.intro':
        'Encircled by ten-meter crenellated mud-brick ramparts, Khiva’s inner city was Uzbekistan’s very first UNESCO World Heritage Site—a golden fairytale of carved elm pillars and emerald majolica.',
      'khiva.m1Title': 'Itchan Kala Inner Fortress',
      'khiva.m1Desc':
        'A perfectly preserved medieval Silk Road town housing over 50 historic monuments, 250 traditional courtyard homes, and the forest-like 213-column Juma Mosque.',
      'khiva.m2Title': 'Kalta Minor Minaret',
      'khiva.m2Desc':
        'Khiva’s unmistakable turquoise jewel: an extraordinarily wide, unfinished minaret wrapped entirely in glazed cerulean, emerald, and white ceramic bands.',
      'khiva.m3Title': 'Kunya-Ark Citadel',
      'khiva.m3Desc':
        'The private royal fortress of the Khiva Khans featuring tiled reception ayvans, a mint, and the Ak-Sheikh-Bobo watchtower offering sunset panoramas over the entire oasis.',

      'tashkent.eyebrow': 'CHAPTER IV • MODERN SILK ROAD METROPOLIS',
      'tashkent.title': 'Tashkent: Leafy Boulevards & Subterranean Palaces',
      'tashkent.intro':
        'Central Asia’s vibrant cultural capital seamlessly pairs centuries-old domed bazaars and Islamic manuscripts with wide plane-tree avenues, contemporary art galleries, and world-famous metro stations.',
      'tashkent.m1Title': 'Chorsu Bazaar',
      'tashkent.m1Desc':
        'Beneath a monumental turquoise geodesic dome, centuries of Silk Road commerce thrive with pyramids of saffron, dried figs, warm non flatbreads, and hand-forged knives.',
      'tashkent.m2Title': 'Tashkent Metro Art Palaces',
      'tashkent.m2Desc':
        'Central Asia’s first underground railway doubles as an architectural gallery—adorned with chandeliers, Alisher Navoi ceramic reliefs, and cosmonaut-inspired marble halls.',
      'tashkent.m3Title': 'Amir Timur Square',
      'tashkent.m3Desc':
        'The grand ceremonial heart of modern Tashkent, centered around the bronze equestrian monument of Amir Timur and surrounded by fountains, gardens, and historic landmarks.',

      'khorezm.eyebrow': 'CHAPTER V • GOLDEN RING OF ANCIENT FORTRESSES',
      'khorezm.title': 'Khorezm: Sand-Swept Citadels of Antiquity',
      'khorezm.intro':
        'Long before the Islamic Renaissance, the fertile Amu Darya delta birthed the legendary civilization of Khorezm—guarded by dozens of monumental mud-brick desert fortresses rising dramatically out of the Kyzylkum sands.',
      'khorezm.f1Title': 'Ayaz-Kala Fortress (4th–2nd Century BCE)',
      'khorezm.f1Desc':
        'Perched atop a windswept flat-topped mesa overlooking the red desert and Sultan Uizdag hills, Ayaz-Kala offers unforgettable stargazing and nomadic yurt stays beside ancient ramparts.',
      'khorezm.f2Title': 'Toprak-Kala Royal Palace (1st–5th Century CE)',
      'khorezm.f2Desc':
        'Once the high-walled capital of the Afrighid Khorezmian kings, famed for its Hall of Kings, fire temple sanctuaries, and extraordinary ancient mural fragments.',
      'khorezm.cap1': 'Ayaz-Kala Citadel overlooking the Kyzylkum Desert',
      'khorezm.cap2': 'Toprak-Kala — Royal Capital of Ancient Khorezm',

      'nature.eyebrow': 'ALPINE PEAKS & EMERALD RESERVOIRS',
      'nature.title': 'Untamed Natural Sanctuaries',
      'nature.subtitle':
        'Beyond its architectural marvels lies a dramatic landscape of snow-crowned Tien Shan ridges, turquoise alpine lakes, juniper forests, and starlit mountain villages.',
      'nature.n1Title': 'Chimgan Mountains',
      'nature.n1Desc':
        'Rising majestically in the Western Tien Shan just 85 km from Tashkent, Greater Chimgan offers summer wildflower trekking, paragliding, and crisp winter alpine skiing.',
      'nature.n2Title': 'Charvak Reservoir',
      'nature.n2Desc':
        'A dazzling jewel-toned alpine lake fed by three glacial rivers, framed by steep terraced peaks, lakeside resorts, and panoramic scenic drives.',
      'nature.n3Title': 'Zaamin National Park',
      'nature.n3Desc':
        'Celebrated as “Uzbek Switzerland,” Zaamin enchants visitors with centuries-old aromatic archa (juniper) forests, red sandstone canyons, and pure mountain air.',
      'nature.n4Title': 'Nuratau Mountains',
      'nature.n4Desc':
        'Nestled between the Kyzylkum Desert and Aydarkul Lake, Nuratau’s stone mountain villages offer authentic community-based stays, petroglyph hikes, and rare Severtzov sheep sightings.',

      'culture.eyebrow': 'INTANGIBLE HERITAGE',
      'culture.title': 'Living Traditions & Artisan Mastery',
      'culture.subtitle':
        'In Uzbekistan, artistry is woven into daily life—from royal silk looms and azure ceramic kilns to the sacred ritual of welcoming every guest as a blessing.',
      'culture.bannerTag': 'MEHMONDO‘STLIK • SACRED HOSPITALITY',
      'culture.bannerTitle': '“A Guest Is Greater Than Your Father”',
      'culture.bannerDesc':
        'Every arrival begins with a warm hand over the heart (“Assalomu alaykum”), freshly baked non bread broken by hand, and fragrant green tea poured thrice in cotton-flower porcelain piyola bowls.',
      'culture.c1Title': 'Artisan Guilds & Crafts',
      'culture.c1Desc':
        'Witness master potters in Rishtan glazing cobalt ceramics with natural mountain minerals, Margilan weavers dyeing cloud-like abrbandi ikat silk, and Bukharan artisans stitching 24-karat gold zardozi embroidery.',
      'culture.c2Title': 'National Attire & Suzani',
      'culture.c2Desc':
        'Vibrant striped bekasam and shimmering adras silk robes (chapan), hand-embroidered Chust skullcaps (tubeteika), and heirloom suzani tapestries blooming with pomegranates and solar medallions.',
      'culture.c3Title': 'Shashmaqom & Festive Arts',
      'culture.c3Desc':
        'UNESCO-recognized Shashmaqom classical court music, spirited Lazgi dances of Khorezm, and joyous Navruz spring celebrations bringing entire neighborhoods together around sunlit courtyards.',

      'cuisine.eyebrow': 'CULINARY HERITAGE',
      'cuisine.title': 'The Royal Table of Uzbekistan',
      'cuisine.subtitle':
        'Slow-simmered over fruitwood embers, seasoned with mountain cumin and barberries, and shared around abundant dastarkhan tables.',
      'cuisine.d1Tag': 'UNESCO HERITAGE DISH',
      'cuisine.d1Title': 'Osh (Uzbek Plov)',
      'cuisine.d1Desc':
        'The undisputed crown jewel of Uzbek gastronomy: fragrant Devzira or laser rice slow-cooked in a cast-iron kazan with tender lamb, golden yellow carrots, chickpeas, raisins, and whole garlic heads.',
      'cuisine.d2Tag': 'CLAY TANDOOR PASTRY',
      'cuisine.d2Title': 'Tandoor Samsa',
      'cuisine.d2Desc':
        'Flaky, sesame-crowned puff pastries baked directly against the searing clay walls of a traditional tandoor oven, filled with hand-minced spiced lamb, sweet onions, or seasonal pumpkin.',
      'cuisine.d3Tag': 'HAND-PULLED ARTISTRY',
      'cuisine.d3Title': 'Uzbek Lagman',
      'cuisine.d3Desc':
        'Long, elastic hand-stretched wheat noodles topped with a rich, aromatic stir-fry of seared beef, crisp bell peppers, tomatoes, radish, garlic shoots, and star anise.',
      'cuisine.d4Tag': 'SAXAUEL EMBER GRILL',
      'cuisine.d4Title': 'Charcoal Shashlik',
      'cuisine.d4Desc':
        'Succulent skewers of coriander-marinated lamb, beef, or minced lyulya grilled over glowing desert saxaul embers and served with sumac-dusted sweet onion rings.',

      'gallery.eyebrow': 'VISUAL ANTHOLOGY',
      'gallery.title': 'Captured Light Along the Silk Road',
      'gallery.subtitle':
        'Click any photograph to inspect architectural details and landscapes in full-screen high resolution.',
      'gallery.fAll': 'All Frames',
      'gallery.fArch': 'Architecture',
      'gallery.fNat': 'Landscapes',
      'gallery.fCul': 'Culture & Cuisine',

      'planner.eyebrow': 'BESPOKE EXPEDITION ATELIER',
      'planner.title': 'Design Your Personalized Uzbekistan Itinerary',
      'planner.subtitle':
        'Select your preferred cities, duration, and passions to generate a curated day-by-day Silk Road journey.',
      'planner.step1': 'Choose Your Destinations',
      'planner.destChimgan': 'Chimgan & Charvak',
      'planner.destZaamin': 'Zaamin & Nuratau',
      'planner.step2': 'Number of Travel Days',
      'planner.daysUnit': 'Days',
      'planner.step3': 'Primary Journey Focus',
      'planner.styleCultural': 'Cultural & Historical',
      'planner.styleCulturalSub': 'Timurid monuments, scholar tours & sacred architecture',
      'planner.styleAdventure': 'Nature & Adventure',
      'planner.styleAdventureSub': 'Tien Shan peaks, desert yurts & alpine lakes',
      'planner.styleCulinary': 'Culinary & Artisan',
      'planner.styleCulinarySub': 'Master plov feasts, silk weaving & ceramic studios',
      'planner.styleGrand': 'Grand Silk Road Luxury',
      'planner.styleGrandSub': 'Balanced royal cities, nature escapes & VIP rail',
      'planner.step4': 'Curated Experiences',
      'planner.intArch': 'UNESCO Monuments',
      'planner.intCrafts': 'Silk & Ceramic Workshops',
      'planner.intFood': 'Private Culinary & Bazaars',
      'planner.intNature': 'Mountain & Lake Excursions',
      'planner.intDesert': 'Desert Fortresses & Stargazing',
      'planner.generateBtn': 'GENERATE MY TRIP',

      'contact.eyebrow': 'PRIVATE TRAVEL CONCIERGE',
      'contact.title': 'Begin Your Silk Road Conversation',
      'contact.subtitle':
        'Whether you envision a private architectural expedition through Samarkand and Bukhara, a luxury Afrosiyob rail journey, or a bespoke family adventure, our Tashkent travel specialists reply within 24 hours.',
      'contact.officeLabel': 'TASHKENT ATELIER',
      'contact.officeAddr': '14 Amir Timur Avenue, Yunusabad District, Tashkent 100000, Uzbekistan',
      'contact.directLabel': 'DIRECT CONCIERGE',
      'contact.hoursLabel': 'CONSULTATION HOURS',
      'contact.hoursVal': 'Monday – Saturday, 09:00 – 20:00 (UZT / UTC+5)',
      'contact.nameLabel': 'Full Name *',
      'contact.namePlaceholder': 'Elena Rostova',
      'contact.emailLabel': 'Email Address *',
      'contact.emailPlaceholder': 'elena@example.com',
      'contact.seasonLabel': 'Preferred Travel Month',
      'contact.optSpring': 'Spring (March – May • Navruz & Blossoms)',
      'contact.optSummer': 'Summer (June – August • Alpine Peaks)',
      'contact.optAutumn': 'Autumn (September – November • Harvest & Silk)',
      'contact.optWinter': 'Winter (December – February • Quiet Monuments)',
      'contact.guestsLabel': 'Number of Travelers',
      'contact.optSolo': '1 Solo Traveler',
      'contact.optCouple': '2 Travelers (Couple / Duo)',
      'contact.optFamily': '3–5 Travelers (Family / Friends)',
      'contact.optGroup': '6+ Private Group',
      'contact.msgLabel': 'Your Travel Vision *',
      'contact.msgPlaceholder': 'Tell us about your dream cities, special interests, or preferred travel pace...',
      'contact.submitBtn': 'SEND TRAVEL INQUIRY',

      'footer.about':
        'An international luxury travel publication and bespoke journey atelier dedicated to the architectural splendor, living craftsmanship, and warm hospitality of Uzbekistan.',
      'footer.colExplore': 'Explore',
      'footer.colCities': 'Royal Cities',
      'footer.newsTitle': 'Silk Road Dispatch',
      'footer.newsDesc':
        'Receive seasonal travel notes, private palace openings, and curated cultural itineraries.',
      'footer.newsPlaceholder': 'Your email address',
      'footer.newsBtn': 'SUBSCRIBE',
      'footer.rights': '© 2026 Discover Uzbekistan Silk Road Atelier. All rights reserved.',
      'footer.tagline': 'Crafted for discerning travelers worldwide.',

      'modal.bestTime': 'BEST SEASON',
      'modal.duration': 'RECOMMENDED STAY',
      'modal.highlight': 'SIGNATURE HIGHLIGHT',
      'modal.addToPlan': 'ADD TO TRAVEL PLANNER'
    },

    ru: {
      'topbar.note': 'АВТОРСКИЕ ЭКСПЕДИЦИИ ПО ШЁЛКОВОМУ ПУТИ • САМАРКАНД • БУХАРА • ХИВА • ТАШКЕНТ',
      'topbar.season': 'ЛУЧШИЙ СЕЗОН: МАРТ – НОЯБРЬ',
      'brand.sub': 'АТЕЛЬЕ ШЁЛКОВОГО ПУТИ',
      'nav.home': 'Главная',
      'nav.about': 'Об Узбекистане',
      'nav.destinations': 'Направления',
      'nav.cities': 'Великие города',
      'nav.samarkand': 'Самарканд',
      'nav.bukhara': 'Бухара',
      'nav.khiva': 'Хива',
      'nav.tashkent': 'Ташкент',
      'nav.khorezm': 'Хорезм',
      'nav.nature': 'Природа',
      'nav.culture': 'Культура',
      'nav.cuisine': 'Кухня',
      'nav.gallery': 'Галерея',
      'nav.planner': 'Планировщик',
      'nav.contact': 'Контакты',

      'hero.kicker': "39°39'N 66°58'E • ЖЕМЧУЖИНА ЦЕНТРАЛЬНОЙ АЗИИ",
      'hero.title': 'ОТКРОЙТЕ МАГИЮ УЗБЕКИСТАНА',
      'hero.subtitle': 'Путешествие вне времени через сердце Великого Шёлкового пути.',
      'hero.ctaExplore': 'ИССЛЕДОВАТЬ НАПРАВЛЕНИЯ',
      'hero.ctaPlan': 'СПЛАНИРОВАТЬ ПОЕЗДКУ',

      'about.eyebrow': 'ПЕРЕКРЁСТОК ИМПЕРИЙ',
      'about.title': 'Где лазурные купола встречают живые легенды Шёлкового пути',
      'about.lead':
        'Более двух тысячелетий Узбекистан оставался сияющим интеллектуальным и торговым сердцем Великого Шёлкового пути — здесь астрономы составляли карты звёздного неба, поэты слагали стихи в мраморных дворах, а караваны везли лазурит, шёлк и шафран.',
      'about.body':
        'Сегодня взыскательные путешественники с комфортом перемещаются между городами-оазисами ЮНЕСКО на скоростных поездах «Афросиаб», останавливаются в отреставрированных бутик-отелях в стенах караван-сараев XIX века, ужинают при свечах и открывают альпийские долины Тянь-Шаня и древние крепости пустыни Кызылкум.',
      'about.stat1': 'Лет письменной истории',
      'about.stat2': 'Объектов наследия ЮНЕСКО',
      'about.stat3': 'Солнечных дней в году',
      'about.caption': 'Маргиланский шёлк ручной работы и архитектура Бухары',

      'dest.eyebrow': 'ИЗБРАННАЯ КОЛЛЕКЦИЯ',
      'dest.title': 'Знаковые направления Узбекистана',
      'dest.subtitle':
        'Откройте четырнадцать выдающихся достопримечательностей — от архитектурных шедевров эпохи Тимуридов до древних пустынных цитаделей и изумрудных горных озёр.',
      'dest.searchPlaceholder': 'Поиск направлений, городов или памятников...',
      'dest.catAll': 'Все (14)',
      'dest.catUnesco': 'Города ЮНЕСКО',
      'dest.catFortresses': 'Древние крепости',
      'dest.catNature': 'Горы и природа',
      'dest.catModern': 'Базары и столица',
      'dest.catFavorites': 'Избранное',
      'dest.emptyText': 'По вашему запросу или в списке избранного ничего не найдено.',
      'dest.resetBtn': 'ПОКАЗАТЬ ВСЕ НАПРАВЛЕНИЯ',

      'samarkand.eyebrow': 'ГЛАВА I • СТОЛИЦА ТИМУРИДОВ',
      'samarkand.title': 'Самарканд: Зеркало мира',
      'samarkand.intro':
        'Избранный Амиром Темуром в XIV веке блестящей столицей его империи, Самарканд излучает кобальтовое величие, монументальную каллиграфию и небесную симметрию.',
      'samarkand.m1Title': 'Площадь Регистан',
      'samarkand.m1Desc':
        'Ансамбль трёх монументальных медресе — Улугбека, Шер-Дор и Тилля-Кари — обрамляющий самую знаменитую площадь исламского мира с позолоченными куполами и мозаичными львами.',
      'samarkand.m2Title': 'Некрополь Шахи-Зинда',
      'samarkand.m2Desc':
        'Уединённая восходящая аллея царских усыпальниц, облачённых в богатейшую палитру бирюзовой майолики, резной терракоты и звёздчатых геометрических изразцов.',
      'samarkand.m3Title': 'Мавзолей Гур-Эмир',
      'samarkand.m3Desc':
        'Ребристый лазурный купол усыпальницы Амира Темура и правителя-астронома Улугбека — архитектурный шедевр, вдохновивший создателей Тадж-Махала.',

      'bukhara.eyebrow': 'ГЛАВА II • БУХОРОИ ШАРИФ',
      'bukhara.title': 'Бухара: Два тысячелетия тишины священного оазиса',
      'bukhara.intro':
        'Более 140 охраняемых памятников архитектуры в пешей доступности создают ощущение города вне времени — лабиринт купольных торговых рядов, каменных хаузов в тени тутовников и величественных кирпичных минаретов.',
      'bukhara.m1Title': 'Ансамбль Пои-Калян',
      'bukhara.m1Desc':
        'Увенчанный 47-метровым минаретом Калян (1127 г.), красота которого остановила даже Чингисхана, в обрамлении соборной мечети Калян и медресе Мир-и-Араб.',
      'bukhara.m2Title': 'Крепость Арк',
      'bukhara.m2Desc':
        'Монументальная царская цитадель V века, возвышающаяся над старой Бухарой и служившая укреплённой резиденцией бухарских эмиров более пятнадцати столетий.',
      'bukhara.m3Title': 'Площадь Ляби-Хауз',
      'bukhara.m3Desc':
        'Безмятежное сердце старой Бухары: каменный водоём XVII века в окружении столетних тутовых деревьев, медресе Надир Диван-Беги и уютных чайных террас.',

      'khiva.eyebrow': 'ГЛАВА III • МУЗЕЙ ПОД ОТКРЫТЫМ НЕБОМ',
      'khiva.title': 'Хива: Окружённый стенами мираж Ичан-Калы',
      'khiva.intro':
        'Опоясанный десятиметровыми зубчатыми глинобитными стенами внутренний город Хивы стал первым объектом Всемирного наследия ЮНЕСКО в Узбекистане — сказкой из резных колонн и изумрудной майолики.',
      'khiva.m1Title': 'Внутренняя крепость Ичан-Кала',
      'khiva.m1Desc':
        'Безупречно сохранившийся средневековый город Шёлкового пути, объединяющий более 50 исторических памятников, 250 старинных домов и мечеть Джума на 213 колоннах.',
      'khiva.m2Title': 'Минарет Кальта-Минор',
      'khiva.m2Desc':
        'Неповторимая бирюзовая жемчужина Хивы: необычайно широкий незавершённый минарет, сплошь покрытый глазурованными лазурными, изумрудными и белыми изразцами.',
      'khiva.m3Title': 'Цитадель Куня-Арк',
      'khiva.m3Desc':
        'Личная крепость хивинских ханов с изразцовыми приёмными айванами, монетным двором и дозорной башней Ак-Шейх-Бобо с закатной панорамой всего оазиса.',

      'tashkent.eyebrow': 'ГЛАВА IV • СОВРЕМЕННЫЙ МЕГАПОЛИС ШЁЛКОВОГО ПУТИ',
      'tashkent.title': 'Ташкент: Тенистые бульвары и подземные дворцы',
      'tashkent.intro':
        'Яркая культурная столица Центральной Азии органично сочетает многовековые купольные базары и исламские рукописи с широкими чинаровыми проспектами, галереями и знаменитыми станциями метро.',
      'tashkent.m1Title': 'Базар Чорсу',
      'tashkent.m1Desc':
        'Под монументальным бирюзовым геодезическим куполом кипит вековая торговля Шёлкового пути: пирамиды шафрана, инжир, горячие лепёшки из тандыра и кованые ножи.',
      'tashkent.m2Title': 'Дворцы Ташкентского метро',
      'tashkent.m2Desc':
        'Первый метрополитен Центральной Азии — настоящая подземная галерея искусства с хрустальными люстрами, панно по мотивам Алишера Навои и мраморными залами космонавтов.',
      'tashkent.m3Title': 'Сквер Амира Темура',
      'tashkent.m3Desc':
        'Торжественный центр современного Ташкента вокруг бронзового конного монумента Амира Темура в окружении фонтанов, садов и исторических зданий.',

      'khorezm.eyebrow': 'ГЛАВА V • ЗОЛОТОЕ КОЛЬЦО ДРЕВНИХ КРЕПОСТЕЙ',
      'khorezm.title': 'Хорезм: Песчаные цитадели античности',
      'khorezm.intro':
        'Задолго до исламского Ренессанса плодородная дельта Амударьи породила легендарную цивилизацию Хорезма, охраняемую десятками монументальных глинобитных крепостей посреди песков Кызылкума.',
      'khorezm.f1Title': 'Крепость Аяз-Кала (IV–II вв. до н. э.)',
      'khorezm.f1Desc':
        'Возвышаясь на обдуваемом ветрами плоском холме над красной пустыней и горами Султан-Уиздаг, Аяз-Кала дарит незабываемое звёздное небо и ночёвки в юртах у древних стен.',
      'khorezm.f2Title': 'Царский дворец Топрак-Кала (I–V вв. н. э.)',
      'khorezm.f2Desc':
        'Высокостенная столица хорезмских царей династии Афригидов, прославленная Залом царей, святилищами огня и уникальными фрагментами древних фресок.',
      'khorezm.cap1': 'Цитадель Аяз-Кала над пустыней Кызылкум',
      'khorezm.cap2': 'Топрак-Кала — царская столица древнего Хорезма',

      'nature.eyebrow': 'АЛЬПИЙСКИЕ ВЕРШИНЫ И ИЗУМРУДНЫЕ ОЗЁРА',
      'nature.title': 'Заповедная природа Узбекистана',
      'nature.subtitle':
        'За пределами архитектурных шедевров открываются величественные хребты Тянь-Шаня, бирюзовые горные озёра, арчовые леса и звёздные горные селения.',
      'nature.n1Title': 'Чимганские горы',
      'nature.n1Desc':
        'Возвышаясь в Западном Тянь-Шане всего в 85 км от Ташкента, Большой Чимган манит летним треккингом по альпийским лугам, парапланеризмом и зимними горнолыжными трассами.',
      'nature.n2Title': 'Чарвакское водохранилище',
      'nature.n2Desc':
        'Сияющее драгоценными оттенками бирюзы горное озеро, питаемое тремя ледниковыми реками в окружении скалистых вершин и панорамных серпантинов.',
      'nature.n3Title': 'Зааминский национальный парк',
      'nature.n3Desc':
        'Называемый «Узбекской Швейцарией», Заамин очаровывает вековыми ароматными арчовыми лесами, каньонами из красного песчаника и кристально чистым горным воздухом.',
      'nature.n4Title': 'Нуратинские горы',
      'nature.n4Desc':
        'Укрытые между пустыней Кызылкум и озером Айдаркуль, каменные горные деревни Нураты предлагают душевный эко-отдых, походы к петроглифам и встречу с редкими баранами Северцова.',

      'culture.eyebrow': 'НЕМАТЕРИАЛЬНОЕ НАСЛЕДИЕ',
      'culture.title': 'Живые традиции и мастерство ремесленников',
      'culture.subtitle':
        'В Узбекистане искусство вплетено в повседневную жизнь — от королевских шёлковых станков и гончарных горнов до священного ритуала встречи каждого гостя.',
      'culture.bannerTag': 'МЕХМОНДУСТЛИК • СВЯЩЕННОЕ ГОСТЕПРИИМСТВО',
      'culture.bannerTitle': '«Гость превыше отца»',
      'culture.bannerDesc':
        'Каждая встреча начинается с тёплого жеста руки у сердца («Ассалому алейкум»), свежеиспечённой лепёшки нон и ароматного зелёного чая, трижды перелитого в фарфоровые пиалы с узором «пахта гуль».',
      'culture.c1Title': 'Ремесленные гильдии и промыслы',
      'culture.c1Desc':
        'Наблюдайте за работой мастеров Риштана, покрывающих керамику кобальтовой глазурью из горных минералов, маргиланских ткачей шёлка абрового окрашивания и бухарских золотошвеев.',
      'culture.c2Title': 'Национальный костюм и сюзане',
      'culture.c2Desc':
        'Переливающиеся халаты из адраса и бекасама (чапаны), расшитые вручную чустские тюбетейки и фамильные панно сюзане с гранатами и солярными розетками.',
      'culture.c3Title': 'Шашмаком и праздничное искусство',
      'culture.c3Desc':
        'Классическая придворная музыка Шашмаком из списка ЮНЕСКО, зажигательный хорезмский танец Лязги и весенний праздник Навруз, объединяющий целые кварталы.',

      'cuisine.eyebrow': 'КУЛИНАРНОЕ НАСЛЕДИЕ',
      'cuisine.title': 'Царский дастархан Узбекистана',
      'cuisine.subtitle':
        'Томлёные на углях фруктовых деревьев, приправленные горной зирой и барбарисом блюда подаются к щедрому восточному столу.',
      'cuisine.d1Tag': 'БЛЮДО НАСЛЕДИЯ ЮНЕСКО',
      'cuisine.d1Title': 'Ош (Узбекский плов)',
      'cuisine.d1Desc':
        'Безусловная вершина узбекской гастрономии: ароматный рис девзира или лазер, томлённый в чугунном казане с нежной бараниной, жёлтой морковью, нутом, изюмом и целыми головками чеснока.',
      'cuisine.d2Tag': 'ВЫПЕЧКА ИЗ ГЛИНЯНОГО ТАНДЫРА',
      'cuisine.d2Title': 'Тандырная самса',
      'cuisine.d2Desc':
        'Слоёные пирожки с кунжутом, запечённые прямо на раскалённых стенках глиняного тандыра с рубленой бараниной, сладким луком и зирой или сезонной тыквой.',
      'cuisine.d3Tag': 'ИСКУССТВО ТЯНУТОЙ ЛАПШИ',
      'cuisine.d3Title': 'Узбекский лагман',
      'cuisine.d3Desc':
        'Длинная упругая пшеничная лапша ручной вытяжки с насыщенным ароматным соусом из обжаренной говядины, сладкого перца, томатов, редьки, джусая и бадьяна.',
      'cuisine.d4Tag': 'ЖАР УГЛЕЙ САКСАУЛА',
      'cuisine.d4Title': 'Шашлык на углях',
      'cuisine.d4Desc':
        'Сочные шампуры маринованной с кориандром баранины, говядины или нежного люля-кебаба, приготовленные на углях пустынного саксаула с кольцами лука и сумахом.',

      'gallery.eyebrow': 'ВИЗУАЛЬНАЯ АНТОЛОГИЯ',
      'gallery.title': 'Свет, запечатлённый вдоль Шёлкового пути',
      'gallery.subtitle':
        'Нажмите на любую фотографию, чтобы рассмотреть архитектурные детали и пейзажи в высоком разрешении.',
      'gallery.fAll': 'Все кадры',
      'gallery.fArch': 'Архитектура',
      'gallery.fNat': 'Пейзажи',
      'gallery.fCul': 'Культура и кухня',

      'planner.eyebrow': 'АТЕЛЬЕ ИНДИВИДУАЛЬНЫХ ЭКСПЕДИЦИЙ',
      'planner.title': 'Создайте свой персональный маршрут по Узбекистану',
      'planner.subtitle':
        'Выберите интересующие города, длительность поездки и предпочтения, чтобы получить продуманный маршрут по дням.',
      'planner.step1': 'Выберите направления',
      'planner.destChimgan': 'Чимган и Чарвак',
      'planner.destZaamin': 'Заамин и Нурата',
      'planner.step2': 'Количество дней путешествия',
      'planner.daysUnit': 'дн.',
      'planner.step3': 'Основной фокус путешествия',
      'planner.styleCultural': 'Культура и история',
      'planner.styleCulturalSub': 'Памятники Тимуридов, экскурсии с историками и святыни',
      'planner.styleAdventure': 'Природа и приключения',
      'planner.styleAdventureSub': 'Вершины Тянь-Шаня, пустынные юрты и горные озёра',
      'planner.styleCulinary': 'Гастрономия и ремёсла',
      'planner.styleCulinarySub': 'Мастер-классы по плову, шёлкоткачество и керамика',
      'planner.styleGrand': 'Гранд-тур по Шёлковому пути',
      'planner.styleGrandSub': 'Баланс великих городов, природы и скоростных поездов',
      'planner.step4': 'Особые впечатления',
      'planner.intArch': 'Памятники ЮНЕСКО',
      'planner.intCrafts': 'Мастерские шёлка и керамики',
      'planner.intFood': 'Частная гастрономия и базары',
      'planner.intNature': 'Горные и озёрные экскурсии',
      'planner.intDesert': 'Крепости пустыни и звёздное небо',
      'planner.generateBtn': 'СОЗДАТЬ МОЙ МАРШРУТ',

      'contact.eyebrow': 'ПЕРСОНАЛЬНЫЙ ТРЕВЕЛ-КОНСЬЕРЖ',
      'contact.title': 'Начните диалог о вашем путешествии',
      'contact.subtitle':
        'Планируете ли вы частную архитектурную экспедицию по Самарканду и Бухаре, поездку на скоростном «Афросиабе» или семейное путешествие — наши специалисты в Ташкенте ответят в течение 24 часов.',
      'contact.officeLabel': 'АТЕЛЬЕ В ТАШКЕНТЕ',
      'contact.officeAddr': 'Проспект Амира Темура, 14, Юнусабадский район, Ташкент 100000, Узбекистан',
      'contact.directLabel': 'ПРЯМАЯ СВЯЗЬ',
      'contact.hoursLabel': 'ЧАСЫ КОНСУЛЬТАЦИЙ',
      'contact.hoursVal': 'Понедельник – Суббота, 09:00 – 20:00 (UZT / UTC+5)',
      'contact.nameLabel': 'Ваше имя *',
      'contact.namePlaceholder': 'Елена Ростова',
      'contact.emailLabel': 'Электронная почта *',
      'contact.emailPlaceholder': 'elena@example.com',
      'contact.seasonLabel': 'Предпочтительный сезон',
      'contact.optSpring': 'Весна (Март – Май • Навруз и цветение)',
      'contact.optSummer': 'Лето (Июнь – Август • Альпийские вершины)',
      'contact.optAutumn': 'Осень (Сентябрь – Ноябрь • Урожай и шёлк)',
      'contact.optWinter': 'Зима (Декабрь – Февраль • Уединённые памятники)',
      'contact.guestsLabel': 'Количество путешественников',
      'contact.optSolo': '1 путешественник (Соло)',
      'contact.optCouple': '2 путешественника (Пара / Дуэт)',
      'contact.optFamily': '3–5 путешественников (Семья / Друзья)',
      'contact.optGroup': '6+ Частная группа',
      'contact.msgLabel': 'Ваши пожелания к маршруту *',
      'contact.msgPlaceholder': 'Расскажите о городах мечты, интересах или желаемом темпе поездки...',
      'contact.submitBtn': 'ОТПРАВИТЬ ЗАПРОС',

      'footer.about':
        'Международное издание о роскошных путешествиях и ателье индивидуальных маршрутов, посвящённое архитектурному величию, живому ремеслу и тёплому гостеприимству Узбекистана.',
      'footer.colExplore': 'Разделы',
      'footer.colCities': 'Великие города',
      'footer.newsTitle': 'Вестник Шёлкового пути',
      'footer.newsDesc':
        'Получайте сезонные заметки путешественников, анонсы закрытых показов и авторские маршруты.',
      'footer.newsPlaceholder': 'Ваш email',
      'footer.newsBtn': 'ПОДПИСАТЬСЯ',
      'footer.rights': '© 2026 Discover Uzbekistan Silk Road Atelier. Все права защищены.',
      'footer.tagline': 'Создано для взыскательных путешественников со всего мира.',

      'modal.bestTime': 'ЛУЧШИЙ СЕЗОН',
      'modal.duration': 'РЕКОМЕНДУЕМОЕ ВРЕМЯ',
      'modal.highlight': 'ГЛАВНАЯ ОСОБЕННОСТЬ',
      'modal.addToPlan': 'ДОБАВИТЬ В ПЛАНИРОВЩИК'
    },

    uz: {
      'topbar.note': 'IPAK YO‘LI BO‘YLAB SARA SAYOHATLAR • SAMARQAND • BUXORO • XIVA • TOSHKENT',
      'topbar.season': 'ENG QULAY MAVSUM: MART – NOYABR',
      'brand.sub': 'IPAK YO‘LI ATELYESI',
      'nav.home': 'Bosh sahifa',
      'nav.about': 'O‘zbekiston haqida',
      'nav.destinations': 'Manzillar',
      'nav.cities': 'Qadimiy shaharlar',
      'nav.samarkand': 'Samarqand',
      'nav.bukhara': 'Buxoro',
      'nav.khiva': 'Xiva',
      'nav.tashkent': 'Toshkent',
      'nav.khorezm': 'Xorazm',
      'nav.nature': 'Tabiat',
      'nav.culture': 'Madaniyat',
      'nav.cuisine': 'Milliy taomlar',
      'nav.gallery': 'Galereya',
      'nav.planner': 'Sayohat rejasi',
      'nav.contact': 'Aloqa',

      'hero.kicker': "39°39'N 66°58'E • MARKAZIY OSIYO JAVOHIRI",
      'hero.title': 'O‘ZBEKISTON SEHRINI KASHF ETING',
      'hero.subtitle': 'Buyuk Ipak yo‘lining yuragi bo‘ylab abadiyatga daxldor sayohat.',
      'hero.ctaExplore': 'MANZILLARNI KO‘RISH',
      'hero.ctaPlan': 'SAYOHATNI REJALASHTIRISH',

      'about.eyebrow': 'SIVILIZATSIYALAR CHORRAHASI',
      'about.title': 'Moviy gumbazlar va Buyuk Ipak yo‘li afsonalari tutashgan maskan',
      'about.lead':
        'Ikki ming yildan ziyod vaqt mobaynida O‘zbekiston Buyuk Ipak yo‘lining yorqin ilm-fan va savdo markazi bo‘lib kelgan — bu zaminda allomalar yulduzlar xaritasini tuzgan, shoirlar marmar hovlilarda g‘azallar bitgan, karvonlar esa lojuvard, ipak va za’faron tashigan.',
      'about.body':
        'Bugungi kunda sayohatchilar YUNESKO merosi ro‘yxatiga kirgan voha shaharlari o‘rtasida tezyurar «Afrosiyob» poyezdlarida qulay harakatlanib, XIX asr karvonsaroylari uslubidagi butik-mehmonxonalarda tunashlari hamda Tyanshan tog‘lari va Qizilqum qal’alarini kashf etishlari mumkin.',
      'about.stat1': 'Yillik yozma tarix',
      'about.stat2': 'YUNESKO merosi obyektlari',
      'about.stat3': 'Yil davomidagi quyoshli kunlar',
      'about.caption': 'Qo‘lda to‘qilgan Marg‘ilon ipagi va Buxoro me’morchiligi',

      'dest.eyebrow': 'SARA TO‘PLAM',
      'dest.title': 'O‘zbekistonning eng mashhur manzillari',
      'dest.subtitle':
        'Temuriylar davri me’moriy durdonalaridan tortib qadimiy sahro qal’alari va zumrad tog‘ ko‘llarigacha bo‘lgan o‘n to‘rtta betakror maskan bilan tanishing.',
      'dest.searchPlaceholder': 'Manzil, shahar yoki obida nomini qidiring...',
      'dest.catAll': 'Barchasi (14)',
      'dest.catUnesco': 'YUNESKO shaharlari',
      'dest.catFortresses': 'Qadimiy qal’alar',
      'dest.catNature': 'Tog‘ va tabiat',
      'dest.catModern': 'Bozorlar va poytaxt',
      'dest.catFavorites': 'Saqlanganlar',
      'dest.emptyText': 'Tanlangan filtr yoki saqlangan manzillar ro‘yxatida hech narsa topilmadi.',
      'dest.resetBtn': 'BARCHA MANZILLARNI KO‘RSATISH',

      'samarkand.eyebrow': 'I BOB • TEMURIYLAR POYTAXTI',
      'samarkand.title': 'Samarqand: Yer yuzining sayqali',
      'samarkand.intro':
        'XIV asrda Amir Temur tomonidan ulkan saltanat poytaxti etib bunyod etilgan Samarqand o‘zining lojuvard mahobati, nafis xattotligi va samoviy uyg‘unligi bilan hayratga soladi.',
      'samarkand.m1Title': 'Registon maydoni',
      'samarkand.m1Desc':
        'Ulug‘bek, Sherdor va Tillakori madrasalaridan iborat muhtasham majmua — tillarang gumbazlari va naqshinkor sher tasvirlari bilan Sharq me’morchiligining cho‘qqisi.',
      'samarkand.m2Title': 'Shohi Zinda majmuasi',
      'samarkand.m2Desc':
        'Feruza mayolika, o‘ymakor terrakota va yulduzsimon geometrik koshinlar bilan bezatilgan qirollik maqbaralarining betakror xiyoboni.',
      'samarkand.m3Title': 'Go‘ri Amir maqbarasi',
      'samarkand.m3Desc':
        'Amir Temur va buyuk munajjim Mirzo Ulug‘bek mangu qo‘nim topgan moviy gumbazli obida — Toj Mahal me’morchiligiga ilhom bergan durdona.',

      'bukhara.eyebrow': 'II BOB • BUXOROYI SHARIF',
      'bukhara.title': 'Buxoro: Ikki ming yillik muqaddas voha sukunati',
      'bukhara.intro':
        'Bir-biriga yaqin joylashgan 140 dan ortiq me’moriy yodgorliklarga ega Buxoro vaqt to‘xtab qolgandek taassurot uyg‘otadi — gumbazli toqilar, tut daraxtlari soyasidagi hovuzlar va pishiq g‘ishtli minoralar shahri.',
      'bukhara.m1Title': 'Poi Kalon majmuasi',
      'bukhara.m1Desc':
        '1127-yilda qurilgan 47 metrli Kalon minorasi, ulug‘vor Kalon masjidi va Mir Arab madrasasidan tashkil topgan muhtasham me’moriy ansambl.',
      'bukhara.m2Title': 'Ark qal’asi',
      'bukhara.m2Desc':
        'Buxoro Registoni uzra yuksalgan V asrga oid ulkan hukmdorlar qarorgohi — o‘n besh asr davomida Buxoro amirlarining tayanchi bo‘lgan.',
      'bukhara.m3Title': 'Labi Hovuz majmuasi',
      'bukhara.m3Desc':
        'Eski Buxoroning fayzli markazi: ko‘p asrlik tut daraxtlari, Nodir Devonbegi madrasasi va choyxonalar bilan o‘ralgan XVII asr tosh hovuzi.',

      'khiva.eyebrow': 'III BOB • OCHIQ OSMON OSTIDAGI MUZEY',
      'khiva.title': 'Xiva: Ichan Qal’aning devor bilan o‘ralgan mo‘jizasi',
      'khiva.intro':
        'O‘n metrli qadimiy mudofaa devorlari bilan o‘ralgan Xivaning ichki shahri O‘zbekistonda birinchi bo‘lib YUNESKO Jahon merosi ro‘yxatiga kiritilgan.',
      'khiva.m1Title': 'Ichan Qal’a ichki shahri',
      'khiva.m1Desc':
        '50 dan ortiq tarixiy obidalar, 250 ta an’anaviy hovli-joy va 213 ta o‘ymakor ustunli Juma masjidini o‘zida jamlagan o‘rta asr Ipak yo‘li shahri.',
      'khiva.m2Title': 'Kalta Minor minorasi',
      'khiva.m2Desc':
        'Xivaning o‘ziga xos feruza ramzi: moviy, zumrad va oq sirlangan koshinlar bilan to‘liq qoplangan mahobatli minora.',
      'khiva.m3Title': 'Ko‘hna Ark qal’asi',
      'khiva.m3Desc':
        'Xiva xonlarining koshinli ayvonlari, zarbxonasi va quyosh botishini tomosha qilish uchun eng go‘zal Oq Shayx Bobo kuzatuv minorasiga ega qarorgohi.',

      'tashkent.eyebrow': 'IV BOB • ZAMONAVIY IPAK YO‘LI POYTAXTI',
      'tashkent.title': 'Toshkent: Yashil xiyobonlar va yerosti saroylari',
      'tashkent.intro':
        'Markaziy Osiyoning jo‘shqin madaniy poytaxti ko‘p asrlik gumbazli bozorlar va qadimiy qo‘lyozmalarni keng chinor xiyobonlari, galereyalar va betakror metro bekatlari bilan uyg‘unlashtiradi.',
      'tashkent.m1Title': 'Chorsu bozori',
      'tashkent.m1Desc':
        'Ulkan feruza gumbaz ostida Ipak yo‘li savdo an’analari davom etmoqda: za’faron uyumlari, quritilgan mevalar, issiq tandir nonlar va hunarmandchilik buyumlari.',
      'tashkent.m2Title': 'Toshkent metrosi saroylari',
      'tashkent.m2Desc':
        'Markaziy Osiyodagi ilk metropoliten — billur qandillar, Alisher Navoiy koshinlari va kosmonavtikaga bag‘ishlangan marmar zallardan iborat yerosti muzeyi.',
      'tashkent.m3Title': 'Amir Temur xiyoboni',
      'tashkent.m3Desc':
        'Zamonaviy Toshkentning tantanali markazi: Amir Temurning bronza haykali atrofida favvoralar, bog‘lar va tarixiy binolar joylashgan.',

      'khorezm.eyebrow': 'V BOB • QADIMIY QAL’ALAR OLTIN HALQASI',
      'khorezm.title': 'Xorazm: Qumliklar bag‘ridagi antik qal’alar',
      'khorezm.intro':
        'Islom Renessansidan ancha avval unumdor Amudaryo deltasida buyuk Xorazm sivilizatsiyasi vujudga kelgan va Qizilqum sahrosida o‘nlab mudofaa qal’alari qad rostlagan.',
      'khorezm.f1Title': 'Ayoz Qal’a (mil. avv. IV–II asrlar)',
      'khorezm.f1Desc':
        'Qizilqum sahrosi va Sulton Uvays tog‘lari uzra baland tepalikda joylashgan Ayoz Qal’a yulduzli tunlar va qadimiy devorlar yonidagi o‘tovlarda tunash imkonini beradi.',
      'khorezm.f2Title': 'Tuproq Qal’a saroyi (milodiy I–V asrlar)',
      'khorezm.f2Desc':
        'Afrig‘iylar sulolasi Xorazmshohlarining baland devorli poytaxti — Shohlar zali, otashparastlik ibodatxonalari va noyob devoriy suratlari bilan mashhur.',
      'khorezm.cap1': 'Qizilqum sahrosi uzra yuksalgan Ayoz Qal’a',
      'khorezm.cap2': 'Tuproq Qal’a — qadimiy Xorazm shohlari poytaxti',

      'nature.eyebrow': 'TOG‘ CHO‘QQILARI VA ZUMRAD KO‘LLAR',
      'nature.title': 'Betakror tabiat qo‘riqxonalari',
      'nature.subtitle':
        'Me’moriy obidalardan tashqari O‘zbekistonda qorli Tyanshan tizmalari, feruza tog‘ ko‘llari, archazorlar va yulduzli tog‘ qishloqlari sizni kutmoqda.',
      'nature.n1Title': 'Chimyon tog‘lari',
      'nature.n1Desc':
        'Toshkentdan atigi 85 km uzoqlikda G‘arbiy Tyanshan bag‘rida joylashgan Katta Chimyon yozda tog‘ sayrlari va paraplanni, qishda esa chang‘i sportini taklif etadi.',
      'nature.n2Title': 'Chorvoq suv ombori',
      'nature.n2Desc':
        'Uchta muzlik daryosidan to‘yinadigan feruza rangli tog‘ ko‘li — go‘zal cho‘qqilar, dam olish maskanlari va manzarali yo‘llar bilan o‘ralgan.',
      'nature.n3Title': 'Zomin milliy bog‘i',
      'nature.n3Desc':
        '«O‘zbek Shveytsariyasi» deb ataluvchi Zomin ko‘p asrlik xushbo‘y archazorlari, qizil qoyalari va musaffo tog‘ havosi bilan maftun etadi.',
      'nature.n4Title': 'Nurota tog‘lari',
      'nature.n4Desc':
        'Qizilqum sahrosi va Aydarko‘l oralig‘ida joylashgan Nurota tog‘ qishloqlari samimiy ekoturizm, qoyatosh suratlari va noyob Severtsov qo‘ylarini ko‘rish imkonini beradi.',

      'culture.eyebrow': 'NOMODDIY MADANIY MEROS',
      'culture.title': 'Jonli an’analar va hunarmandchilik mahorati',
      'culture.subtitle':
        'O‘zbekistonda san’at kundalik hayotga singib ketgan — qirollik ipak dastgohlari va kulolchilik xumdonlaridan tortib muqaddas mehmondo‘stlik udumlarigacha.',
      'culture.bannerTag': 'MEHMONDO‘STLIK • MUQADDAS QADRIYAT',
      'culture.bannerTitle': '«Mehmon otangdan ulug‘»',
      'culture.bannerDesc':
        'Har bir tashrif qo‘lni ko‘ksiga qo‘yib samimiy «Assalomu alaykum» deyish, yangi uzilgan issiq non va «paxta gul» piyolada uch marta qaytarib quyiladigan ko‘k choy bilan boshlanadi.',
      'culture.c1Title': 'Hunarmandlar sulolasi',
      'culture.c1Desc':
        'Tabiiy tog‘ minerallaridan lojuvard sir tayyorlovchi Rishton kulollari, bulutdek mayin abrbandi ipak to‘quvchi Marg‘ilon ustalari va Buxoro zardo‘zlarini tomosha qiling.',
      'culture.c2Title': 'Milliy liboslar va so‘zana',
      'culture.c2Desc':
        'Tovlanuvchi adras va beqasam choponlar, qo‘lda tikilgan Chust do‘ppilari hamda anor va quyosh naqshlari tushirilgan merosiy so‘zana kashtalari.',
      'culture.c3Title': 'Shashmaqom va bayram san’ati',
      'culture.c3Desc':
        'YUNESKO ro‘yxatiga kirgan mumtoz Shashmaqom musiqasi, jo‘shqin Xorazm Lazgi raqsi va butun mahallani birlashtiruvchi Navro‘z sayillari.',

      'cuisine.eyebrow': 'GASTRONOMIK MEROS',
      'cuisine.title': 'O‘zbekistonning shohona dasturxoni',
      'cuisine.subtitle':
        'Mevali daraxt cho‘g‘ida maromiga yetkazib pishirilgan, tog‘ zirasi va zirk bilan boyitilgan taomlar saxiy dasturxonga tortiladi.',
      'cuisine.d1Tag': 'YUNESKO MEROSI TAOMI',
      'cuisine.d1Title': 'Osh (O‘zbek palovi)',
      'cuisine.d1Desc':
        'O‘zbek pazandaligining shoh taomi: cho‘yan qozonda mayin qo‘y go‘shti, sariq sabzi, no‘xat, mayiz va butun sarimsoq bilan damlangan xushbo‘y devzira yoki lazer guruchi.',
      'cuisine.d2Tag': 'LOY TANDIR TAOMI',
      'cuisine.d2Title': 'Tandir somsa',
      'cuisine.d2Desc':
        'Qizib turgan loy tandir devoriga yopib pishiriladigan, kunjut sepilgan qatlama xamirli somsa — ziravorli maydalangan go‘sht, shirin piyoz yoki qovoq qiymasi bilan.',
      'cuisine.d3Tag': 'QO‘LDA CHO‘ZILGAN MAHORAT',
      'cuisine.d3Title': 'O‘zbek lag‘moni',
      'cuisine.d3Desc':
        'Qo‘lda cho‘zilgan uzun va mayin xamir — qovurilgan mol go‘shti, bulg‘or qalampiri, pomidor, turp, jussay va yulduzcha arpabodiyonli xushbo‘y qayla bilan.',
      'cuisine.d4Tag': 'SAKSOVUL CHO‘G‘IDA KABOB',
      'cuisine.d4Title': 'Qo‘ra shashlik',
      'cuisine.d4Desc':
        'Kashnich urug‘i bilan marinadlangan qo‘y go‘shti, mol go‘shti yoki qiymali lyulya — saksovul cho‘g‘ida pishirilib, sumax sepilgan piyoz halqalari bilan tortiladi.',

      'gallery.eyebrow': 'VIZUAL ANTOLOGIYA',
      'gallery.title': 'Ipak yo‘li bo‘ylab muhrlangan lahzalar',
      'gallery.subtitle':
        'Me’moriy tafsilotlar va tabiat manzaralarini yuqori aniqlikda ko‘rish uchun istalgan suratni bosing.',
      'gallery.fAll': 'Barcha suratlar',
      'gallery.fArch': 'Me’morchilik',
      'gallery.fNat': 'Tabiat manzaralari',
      'gallery.fCul': 'Madaniyat va taomlar',

      'planner.eyebrow': 'INDIVIDUAL SAYOHAT ATELYESI',
      'planner.title': 'Shaxsiy O‘zbekiston sayohat rejangizni tuzing',
      'planner.subtitle':
        'O‘zingizga yoqqan shaharlar, sayohat kunlari va qiziqishlaringizni tanlab, kunbay tayyorlangan Ipak yo‘li marshrutiga ega bo‘ling.',
      'planner.step1': 'Manzillarni tanlang',
      'planner.destChimgan': 'Chimyon va Chorvoq',
      'planner.destZaamin': 'Zomin va Nurota',
      'planner.step2': 'Sayohat kunlari soni',
      'planner.daysUnit': 'kun',
      'planner.step3': 'Sayohatning asosiy yo‘nalishi',
      'planner.styleCultural': 'Madaniy va tarixiy',
      'planner.styleCulturalSub': 'Temuriylar obidalari, tarixchi gidlar va muqaddas qadamjolar',
      'planner.styleAdventure': 'Tabiat va sarguzasht',
      'planner.styleAdventureSub': 'Tyanshan cho‘qqilari, sahro o‘tovlari va tog‘ ko‘llari',
      'planner.styleCulinary': 'Gastronomiya va hunarmandchilik',
      'planner.styleCulinarySub': 'Palov mahorat darslari, ipak fabrikalari va kulolchilik',
      'planner.styleGrand': 'Buyuk Ipak yo‘li lyuks turi',
      'planner.styleGrandSub': 'Qadimiy shaharlar, tabiat va tezyurar poyezdlar uyg‘unligi',
      'planner.step4': 'Maxsus tajribalar',
      'planner.intArch': 'YUNESKO yodgorliklari',
      'planner.intCrafts': 'Ipak va kulolchilik ustaxonalari',
      'planner.intFood': 'Shaxsiy gastronomiya va bozorlar',
      'planner.intNature': 'Tog‘ va ko‘l ekskursiyalari',
      'planner.intDesert': 'Sahro qal’alari va yulduzli osmon',
      'planner.generateBtn': 'SAYOHAT REJASINI TUZISH',

      'contact.eyebrow': 'SHAXSIY SAYOHAT KONSYERJI',
      'contact.title': 'Ipak yo‘li sayohatingizni biz bilan boshlang',
      'contact.subtitle':
        'Samarqand va Buxoro bo‘ylab xususiy me’moriy ekspeditsiya, tezyurar «Afrosiyob» safari yoki oilaviy sayohatni rejalashtiryapsizmi — Toshkentdagi mutaxassislarimiz 24 soat ichida javob berishadi.',
      'contact.officeLabel': 'TOSHKENT ATELYESI',
      'contact.officeAddr': 'Amir Temur shoh ko‘chasi, 14, Yunusobod tumani, Toshkent 100000, O‘zbekiston',
      'contact.directLabel': 'TO‘G‘RIDAN-TO‘G‘RI ALOQA',
      'contact.hoursLabel': 'MASLAHAT VAQTI',
      'contact.hoursVal': 'Dushanba – Shanba, 09:00 – 20:00 (UZT / UTC+5)',
      'contact.nameLabel': 'To‘liq ismingiz *',
      'contact.namePlaceholder': 'Dilnoza Karimova',
      'contact.emailLabel': 'Elektron pochta *',
      'contact.emailPlaceholder': 'dilnoza@example.com',
      'contact.seasonLabel': 'Qulay sayohat mavsumi',
      'contact.optSpring': 'Bahor (Mart – May • Navro‘z va gullash fasli)',
      'contact.optSummer': 'Yoz (Iyun – Avgust • Tog‘ cho‘qqilari)',
      'contact.optAutumn': 'Kuz (Sentabr – Noyabr • Hosil va ipak mavsumi)',
      'contact.optWinter': 'Qish (Dekabr – Fevral • Sokin obidalar)',
      'contact.guestsLabel': 'Sayohatchilar soni',
      'contact.optSolo': '1 nafar sayohatchi (Solo)',
      'contact.optCouple': '2 nafar sayohatchi (Juftlik)',
      'contact.optFamily': '3–5 nafar sayohatchi (Oila / Do‘stlar)',
      'contact.optGroup': '6+ Shaxsiy guruh',
      'contact.msgLabel': 'Sayohat haqidagi istaklaringiz *',
      'contact.msgPlaceholder': 'Orzuingizdagi shaharlar, qiziqishlaringiz yoki sayohat sur’ati haqida yozing...',
      'contact.submitBtn': 'SO‘ROV YUBORISH',

      'footer.about':
        'O‘zbekistonning me’moriy ulug‘vorligi, jonli hunarmandchiligi va samimiy mehmondo‘stligiga bag‘ishlangan xalqaro sayohat nashri va individual marshrutlar atelyesi.',
      'footer.colExplore': 'Bo‘limlar',
      'footer.colCities': 'Qadimiy shaharlar',
      'footer.newsTitle': 'Ipak yo‘li xabarnomasi',
      'footer.newsDesc':
        'Mavsumiy sayohat qaydlari, maxsus madaniy tadbirlar va sara marshrutlarni qabul qiling.',
      'footer.newsPlaceholder': 'Email manzilingiz',
      'footer.newsBtn': 'OBUNA BO‘LISH',
      'footer.rights': '© 2026 Discover Uzbekistan Silk Road Atelier. Barcha huquqlar himoyalangan.',
      'footer.tagline': 'Butun dunyo sayohatchilari uchun mehr bilan yaratilgan.',

      'modal.bestTime': 'ENG YAXSHI MAVSUM',
      'modal.duration': 'TAVSIYA ETILGAN VAQT',
      'modal.highlight': 'ASOSIY XUSUSIYAT',
      'modal.addToPlan': 'SAYOHAT REJASIGA QO‘SHISH'
    }
  };

  /* ==========================================================================
     3. UI STRINGS FOR DYNAMIC COMPONENTS (CARDS, TOASTS, VALIDATION, PLANNER)
     ========================================================================== */
  const UI_TEXT = {
    en: {
      exploreBtn: 'EXPLORE',
      saveBtn: 'Save',
      savedBtn: 'Saved',
      modalSave: 'SAVE TO FAVORITES',
      modalSaved: 'SAVED IN FAVORITES ♥',
      catLabels: {
        unesco: 'UNESCO Cities',
        fortresses: 'Ancient Fortresses',
        nature: 'Alpine & Nature',
        modern: 'Bazaars & Capital'
      },
      toastSaved: 'Added "{name}" to your saved destinations.',
      toastRemoved: 'Removed "{name}" from your saved destinations.',
      toastAddedPlanner: '"{name}" added to your Travel Planner.',
      toastLangChanged: 'Language switched to English 🇬🇧',
      toastPlanReady: 'Your {days}-day personalized Uzbekistan itinerary is ready.',
      toastCopied: 'Itinerary copied to clipboard.',
      toastCopyFallback: 'Select and copy your itinerary below.',
      toastContactSent: 'Your private inquiry has been dispatched to our Tashkent concierge.',
      toastNewsSent: 'Subscribed to the Silk Road Dispatch.',
      errNameRequired: 'Please enter your full name (at least 2 characters).',
      errEmailRequired: 'Please enter a valid email address.',
      errMsgRequired: 'Please share a few details about your travel plans (at least 10 characters).',
      contactSuccess:
        'Thank you, {name}. Our Tashkent Silk Road specialist has received your request for {guests} traveler(s) and will reply to {email} within 24 hours.',
      newsInvalid: 'Please enter a valid email address.',
      newsSuccess: 'Thank you! Seasonal Silk Road dispatches will be sent to {email}.',
      plannerTitle: 'Your Bespoke {days}-Day Uzbekistan Expedition',
      plannerBadgeRail: 'Afrosiyob High-Speed Rail & Private Chauffeur',
      plannerBadgeCities: '{count} Selected Regions',
      plannerCopyBtn: 'COPY ITINERARY',
      plannerInquireBtn: 'BOOK THIS JOURNEY WITH CONCIERGE',
      plannerDayLabel: 'DAY {day}',
      plannerInquirePrefill:
        'Hello Silk Road Atelier, I would love to customize my generated {days}-day ({style}) itinerary covering: {cities}.'
    },
    ru: {
      exploreBtn: 'ПОДРОБНЕЕ',
      saveBtn: 'В избранное',
      savedBtn: 'Сохранено',
      modalSave: 'ДОБАВИТЬ В ИЗБРАННОЕ',
      modalSaved: 'В ИЗБРАННОМ ♥',
      catLabels: {
        unesco: 'Города ЮНЕСКО',
        fortresses: 'Древние крепости',
        nature: 'Горы и природа',
        modern: 'Базары и столица'
      },
      toastSaved: 'Направление «{name}» добавлено в избранное.',
      toastRemoved: 'Направление «{name}» удалено из избранного.',
      toastAddedPlanner: '«{name}» добавлено в планировщик маршрута.',
      toastLangChanged: 'Язык интерфейса: Русский 🇷🇺',
      toastPlanReady: 'Ваш персональный маршрут по Узбекистану на {days} дн. готов.',
      toastCopied: 'Маршрут скопирован в буфер обмена.',
      toastCopyFallback: 'Выделите и скопируйте маршрут ниже.',
      toastContactSent: 'Ваш запрос отправлен персональному консьержу в Ташкенте.',
      toastNewsSent: 'Вы подписались на «Вестник Шёлкового пути».',
      errNameRequired: 'Пожалуйста, введите ваше имя (минимум 2 символа).',
      errEmailRequired: 'Пожалуйста, введите корректный адрес электронной почты.',
      errMsgRequired: 'Расскажите немного о планах поездки (минимум 10 символов).',
      contactSuccess:
        'Благодарим, {name}! Наш специалист в Ташкенте получил вашу заявку ({guests} чел.) и свяжется с вами по адресу {email} в течение 24 часов.',
      newsInvalid: 'Пожалуйста, введите корректный email.',
      newsSuccess: 'Спасибо! Сезонные выпуски Шёлкового пути будут приходить на {email}.',
      plannerTitle: 'Ваш индивидуальный маршрут по Узбекистану ({days} дн.)',
      plannerBadgeRail: 'Скоростной поезд «Афросиаб» и частный трансфер',
      plannerBadgeCities: 'Регионов в маршруте: {count}',
      plannerCopyBtn: 'СКОПИРОВАТЬ МАРШРУТ',
      plannerInquireBtn: 'ЗАБРОНИРОВАТЬ С КОНСЬЕРЖЕМ',
      plannerDayLabel: 'ДЕНЬ {day}',
      plannerInquirePrefill:
        'Здравствуйте! Я хотел(а) бы обсудить мой индивидуальный маршрут по Узбекистану на {days} дн. ({style}) по направлениям: {cities}.'
    },
    uz: {
      exploreBtn: 'BATAFSIL',
      saveBtn: 'Saqlash',
      savedBtn: 'Saqlangan',
      modalSave: 'SAQLANGANLARGA QO‘SHISH',
      modalSaved: 'SAQLANGANLARDA ♥',
      catLabels: {
        unesco: 'YUNESKO shaharlari',
        fortresses: 'Qadimiy qal’alar',
        nature: 'Tog‘ va tabiat',
        modern: 'Bozorlar va poytaxt'
      },
      toastSaved: '«{name}» saqlangan manzillarga qo‘shildi.',
      toastRemoved: '«{name}» saqlangan manzillardan olib tashlandi.',
      toastAddedPlanner: '«{name}» sayohat rejangizga qo‘shildi.',
      toastLangChanged: 'Interfeys tili: O‘zbekcha 🇺🇿',
      toastPlanReady: '{days} kunlik shaxsiy O‘zbekiston sayohat rejangiz tayyor.',
      toastCopied: 'Sayohat rejasi buferga nusxalandi.',
      toastCopyFallback: 'Quyidagi matnni belgilab nusxa oling.',
      toastContactSent: 'So‘rovingiz Toshkentdagi shaxsiy konsyerjga yuborildi.',
      toastNewsSent: '«Ipak yo‘li xabarnomasi»ga muvaffaqiyatli obuna bo‘ldingiz.',
      errNameRequired: 'Iltimos, to‘liq ismingizni kiriting (kamida 2 ta belgi).',
      errEmailRequired: 'Iltimos, to‘g‘ri elektron pochta manzilini kiriting.',
      errMsgRequired: 'Sayohat rejalaringiz haqida qisqacha yozing (kamida 10 ta belgi).',
      contactSuccess:
        'Rahmat, {name}! Toshkentdagi mutaxassisimiz {guests} nafar sayohatchi uchun so‘rovingizni qabul qildi va 24 soat ichida {email} manziliga javob beradi.',
      newsInvalid: 'Iltimos, to‘g‘ri email manzilini kiriting.',
      newsSuccess: 'Rahmat! Ipak yo‘li xabarnomalari {email} manziliga yuboriladi.',
      plannerTitle: 'Sizning {days} kunlik shaxsiy O‘zbekiston sayohatingiz',
      plannerBadgeRail: '«Afrosiyob» tezyurar poyezdi va shaxsiy transport',
      plannerBadgeCities: 'Tanlangan hududlar: {count} ta',
      plannerCopyBtn: 'REJANI NUSXALASH',
      plannerInquireBtn: 'KONSYERJ BILAN BAND QILISH',
      plannerDayLabel: '{day}-KUN',
      plannerInquirePrefill:
        'Assalomu alaykum! Men {days} kunlik ({style}) quyidagi hududlarni o‘z ichiga olgan shaxsiy marshrutimni bron qilmoqchiman: {cities}.'
    }
  };

  /* ==========================================================================
     4. CURATED 14 DESTINATIONS DATABASE (REAL PHOTOGRAPHS + 3 LANGUAGES)
     ========================================================================== */
  const DESTINATIONS_DATA = [
    {
      id: 'registan-square',
      category: 'unesco',
      plannerKey: 'samarkand',
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Registan_Samarkand_Uzbekistan.JPG?width=1100',
      en: {
        title: 'Registan Square',
        location: 'Samarkand',
        shortDesc: 'Three gold-and-azure Timurid madrasahs framing the architectural heart of the Silk Road.',
        fullDesc:
          'Surrounded by the Ulugh Beg, Sher-Dor, and Tilya-Kori Madrasahs, Registan Square represents the zenith of Timurid urban design. At dusk, golden light illuminates intricate geometric mosaics and soaring turquoise domes.',
        season: 'March – June, Sept – Nov',
        duration: 'Half Day (3–4 Hours)',
        highlight: 'Gold-leaf dome of Tilya-Kori Madrasah'
      },
      ru: {
        title: 'Площадь Регистан',
        location: 'Самарканд',
        shortDesc: 'Три золото-лазурных медресе эпохи Тимуридов, образующих архитектурное сердце Шёлкового пути.',
        fullDesc:
          'Обрамлённая медресе Улугбека, Шер-Дор и Тилля-Кари, площадь Регистан воплощает вершину градостроительного искусства Тимуридов. На закате золотые лучи подсвечивают тончайшую мозаику и высокие бирюзовые купола.',
        season: 'Март – Июнь, Сент – Нояб',
        duration: 'Полдня (3–4 часа)',
        highlight: 'Позолоченный купол медресе Тилля-Кари'
      },
      uz: {
        title: 'Registon maydoni',
        location: 'Samarqand',
        shortDesc: 'Buyuk Ipak yo‘lining me’moriy yuragini tashkil etuvchi uchta muhtasham Temuriylar madrasasi.',
        fullDesc:
          'Ulug‘bek, Sherdor va Tillakori madrasalari bilan o‘ralgan Registon maydoni Temuriylar davri shaharsozlik san’atining cho‘qqisidir. Shom chog‘ida oltin nurlar nafis koshinlar va moviy gumbazlarni yoritadi.',
        season: 'Mart – Iyun, Sent – Noyabr',
        duration: 'Yarim kun (3–4 soat)',
        highlight: 'Tillakori madrasasining zarhal gumbazi'
      }
    },
    {
      id: 'shah-i-zinda',
      category: 'unesco',
      plannerKey: 'samarkand',
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Shah-i-Zinda.jpg?width=1100',
      en: {
        title: 'Shah-i-Zinda Necropolis',
        location: 'Samarkand',
        shortDesc: 'A sacred avenue of royal mausoleums dazzling with luminous turquoise and cobalt majolica.',
        fullDesc:
          'Ascending the southern slope of ancient Afrasiab, Shah-i-Zinda gathers the finest ceramic artistry of the 14th and 15th centuries—where carved terracotta meets deep lapis and aquamarine tilework.',
        season: 'Year-round (Morning light)',
        duration: '2–3 Hours',
        highlight: 'Shadi Mulk Aka Mausoleum facade'
      },
      ru: {
        title: 'Некрополь Шахи-Зинда',
        location: 'Самарканд',
        shortDesc: 'Священная аллея царских мавзолеев, сияющая бирюзовой и кобальтовой майоликой.',
        fullDesc:
          'Поднимаясь по южному склону древнего Афрасиаба, Шахи-Зинда объединяет лучшие образцы керамического искусства XIV–XV веков — резную терракоту и глубокую лазурную глазурь.',
        season: 'Круглый год (утренний свет)',
        duration: '2–3 часа',
        highlight: 'Портал мавзолея Шади-Мульк-ака'
      },
      uz: {
        title: 'Shohi Zinda majmuasi',
        location: 'Samarqand',
        shortDesc: 'Feruza va lojuvard mayolika koshinlari bilan tovlanuvchi muqaddas maqbaralar xiyoboni.',
        fullDesc:
          'Qadimiy Afrosiyob tepaligi yonbag‘rida joylashgan Shohi Zinda XIV–XV asrlar kulolchilik san’atining eng noyob durdonalarini o‘zida jamlagan.',
        season: 'Yil davomida (tonggi nurda)',
        duration: '2–3 soat',
        highlight: 'Shodimulk Oqo maqbarasi peshtoqi'
      }
    },
    {
      id: 'gur-e-amir',
      category: 'unesco',
      plannerKey: 'samarkand',
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Gur-e_Amir_-_tomb_of_Tamerlane.jpg?width=1100',
      en: {
        title: 'Gur-e-Amir Mausoleum',
        location: 'Samarkand',
        shortDesc: 'The fluted azure-domed resting place of Amir Timur and astronomer-king Ulugh Beg.',
        fullDesc:
          'Built in 1404, Gur-e-Amir’s ribbed turquoise dome and gilded papier-mâché interior set the architectural blueprint for great Mughal monuments across Asia.',
        season: 'March – November',
        duration: '1.5–2 Hours',
        highlight: 'Fluted cobalt dome & jade cenotaph'
      },
      ru: {
        title: 'Мавзолей Гур-Эмир',
        location: 'Самарканд',
        shortDesc: 'Ребристый лазурный купол усыпальницы Амира Темура и правителя-астронома Улугбека.',
        fullDesc:
          'Построенный в 1404 году Гур-Эмир с его ребристым бирюзовым куполом и позолоченным интерьером стал архитектурным прообразом великих монументов Азии.',
        season: 'Март – Ноябрь',
        duration: '1.5–2 часа',
        highlight: 'Ребристый купол и нефритовое надгробие'
      },
      uz: {
        title: 'Go‘ri Amir maqbarasi',
        location: 'Samarqand',
        shortDesc: 'Amir Temur va buyuk olim Mirzo Ulug‘bek dafn etilgan qovurg‘ali moviy gumbazli obida.',
        fullDesc:
          '1404-yilda bunyod etilgan Go‘ri Amir maqbarasining feruza gumbazi va zarhal ichki bezaklari keyingi asrlar me’morchiligi uchun andoza bo‘lib xizmat qilgan.',
        season: 'Mart – Noyabr',
        duration: '1.5–2 soat',
        highlight: 'Qovurg‘ali lojuvard gumbaz'
      }
    },
    {
      id: 'poi-kalyan',
      category: 'unesco',
      plannerKey: 'bukhara',
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Po-i-Kalyan_in_Bukhara.jpg?width=1100',
      en: {
        title: 'Poi Kalyan Ensemble',
        location: 'Bukhara',
        shortDesc: 'Bukhara’s spiritual skyline anchored by the 12th-century 47-meter Kalyan Minaret.',
        fullDesc:
          'Standing at the foot of the Great Minaret, Poi Kalyan unites the serene arcades of Kalyan Mosque with the twin turquoise domes of Mir-i-Arab Madrasah.',
        season: 'March – November',
        duration: '2–3 Hours',
        highlight: '1127 Karakhanid brick minaret'
      },
      ru: {
        title: 'Ансамбль Пои-Калян',
        location: 'Бухара',
        shortDesc: 'Духовный символ Бухары у подножия 47-метрового минарета Калян XII века.',
        fullDesc:
          'Расположенный у основания Великого минарета комплекс Пои-Калян объединяет просторные галереи мечети Калян и бирюзовые купола медресе Мир-и-Араб.',
        season: 'Март – Ноябрь',
        duration: '2–3 часа',
        highlight: 'Кирпичный минарет 1127 года'
      },
      uz: {
        title: 'Poi Kalon majmuasi',
        location: 'Buxoro',
        shortDesc: 'XII asrga oid 47 metrli Kalon minorasi atrofidagi Buxoroning ma’naviy markazi.',
        fullDesc:
          'Buyuk minora etagida joylashgan Poi Kalon majmuasi Kalon masjidi ravoqlari hamda Mir Arab madrasasining qo‘shaloq feruza gumbazlarini birlashtiradi.',
        season: 'Mart – Noyabr',
        duration: '2–3 soat',
        highlight: '1127-yilda qurilgan Kalon minorasi'
      }
    },
    {
      id: 'ark-fortress',
      category: 'fortresses',
      plannerKey: 'bukhara',
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Ark_of_Bukhara_(%D0%A6%D0%B8%D1%82%D0%B0%D0%B4%D0%B5%D0%BB%D1%8C_%D0%90%D1%80%D0%BA._Buxoro_arki).jpg?width=1100',
      en: {
        title: 'The Ark Royal Fortress',
        location: 'Bukhara',
        shortDesc: 'Monumental earthen citadel that served as the royal court of Bukhara for 1,500 years.',
        fullDesc:
          'Rising 20 meters above old Bukhara, the Ark housed emirs, scholars such as Avicenna and Ferdowsi, ceremonial reception courts, and royal treasuries.',
        season: 'March – November',
        duration: '2 Hours',
        highlight: 'Sloping ceremonial entrance ramp'
      },
      ru: {
        title: 'Цитадель Арк',
        location: 'Бухара',
        shortDesc: 'Монументальная крепость, служившая двором правителей Бухары на протяжении 1500 лет.',
        fullDesc:
          'Возвышаясь на 20 метров над старой Бухарой, Арк объединял дворцы эмиров, библиотеки, где работали Авиценна и Фирдоуси, и парадные приёмные дворы.',
        season: 'Март – Ноябрь',
        duration: '2 часа',
        highlight: 'Парадный въездной пандус крепости'
      },
      uz: {
        title: 'Buxoro Arki qal’asi',
        location: 'Buxoro',
        shortDesc: '1500 yil davomida Buxoro hukmdorlari qarorgohi bo‘lgan mahobatli qal’a.',
        fullDesc:
          'Eski Buxoro uzra 20 metr balandlikda qad rostlagan Ark ichida amirlar saroyi, Ibn Sino va Firdavsiy kabi allomalar foydalangan kutubxonalar joylashgan.',
        season: 'Mart – Noyabr',
        duration: '2 soat',
        highlight: 'Qal’aning tantanali kirish yo‘lagi'
      }
    },
    {
      id: 'lyabi-hauz',
      category: 'unesco',
      plannerKey: 'bukhara',
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Po-i-Kalyan_Courtyard.jpg?width=1100',
      en: {
        title: 'Lyabi-Hauz Oasis Plaza',
        location: 'Bukhara',
        shortDesc: 'Mulberry-shaded 17th-century stone pool framed by tiled madrasahs and tea pavilions.',
        fullDesc:
          'One of the few surviving historic water basins in Bukhara, Lyabi-Hauz invites unhurried afternoon tea beside the mosaic phoenixes of Nadir Divan-Begi Madrasah.',
        season: 'April – October',
        duration: '2 Hours',
        highlight: 'Mosaic simurgh birds on Nadir Divan-Begi'
      },
      ru: {
        title: 'Ансамбль Ляби-Хауз',
        location: 'Бухара',
        shortDesc: 'Каменный водоём XVII века в тени столетних тутовников в окружении медресе.',
        fullDesc:
          'Один из немногих сохранившихся исторических хаузов Бухары располагает к неспешному чаепитию у фасада медресе Надир Диван-Беги с мозаичными птицами счастья.',
        season: 'Апрель – Октябрь',
        duration: '2 часа',
        highlight: 'Мозаичные птицы Симург на фасаде медресе'
      },
      uz: {
        title: 'Labi Hovuz majmuasi',
        location: 'Buxoro',
        shortDesc: 'Ko‘p asrlik tut daraxtlari va naqshinkor madrasalar bilan o‘ralgan XVII asr hovuzi.',
        fullDesc:
          'Buxoroning saqlanib qolgan noyob tarixiy hovuzlaridan biri bo‘lgan Labi Hovuz Nodir Devonbegi madrasasi yonida sokin hordiq chiqarish uchun eng sevimli maskandir.',
        season: 'Aprel – Oktabr',
        duration: '2 soat',
        highlight: 'Madrasa peshtoqidagi Humo qushlari mozaikasi'
      }
    },
    {
      id: 'itchan-kala',
      category: 'unesco',
      plannerKey: 'khiva',
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/The_walled_Itchan_Kala.jpg?width=1100',
      en: {
        title: 'Itchan Kala Walled City',
        location: 'Khiva',
        shortDesc: 'Intact inner fortress city of Khiva — Uzbekistan’s first UNESCO World Heritage treasure.',
        fullDesc:
          'Behind massive mud-brick bastions lies a complete medieval Silk Road oasis with carved wooden mosques, royal harems, and sunlit sandy lanes.',
        season: 'March – May, Sept – Nov',
        duration: 'Full Day',
        highlight: '213-column wooden Juma Mosque'
      },
      ru: {
        title: 'Город-крепость Ичан-Кала',
        location: 'Хива',
        shortDesc: 'Неприступный внутренний город Хивы — первый объект ЮНЕСКО в Узбекистане.',
        fullDesc:
          'За мощными глинобитными бастионами сохранился целостный средневековый оазис Шёлкового пути с резными деревянными мечетями, дворцами и тихими улочками.',
        season: 'Март – Май, Сент – Нояб',
        duration: 'Целый день',
        highlight: 'Мечеть Джума на 213 резных колоннах'
      },
      uz: {
        title: 'Ichan Qal’a qo‘rg‘oni',
        location: 'Xiva',
        shortDesc: 'Xivaning yaxlit saqlangan ichki shahri — O‘zbekistondagi ilk YUNESKO obyekti.',
        fullDesc:
          'Ulkan mudofaa devorlari ortida o‘ymakor yog‘och masjidlar, xon saroylari va qadimiy ko‘chalardan iborat o‘rta asr Ipak yo‘li shahri mujassam.',
        season: 'Mart – May, Sent – Noyabr',
        duration: 'To‘liq kun',
        highlight: '213 ustunli qadimiy Juma masjidi'
      }
    },
    {
      id: 'kalta-minor-kunya-ark',
      category: 'fortresses',
      plannerKey: 'khiva',
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Kalta_Minor_Khiva_2012.jpg?width=1100',
      en: {
        title: 'Kalta Minor & Kunya-Ark',
        location: 'Khiva',
        shortDesc: 'Khiva’s iconic turquoise minaret beside the fortified royal citadel of the Khans.',
        fullDesc:
          'Admire the dazzling glazed ceramic bands of Kalta Minor before ascending Kunya-Ark’s watchtower for golden-hour views across every dome and minaret in Khiva.',
        season: 'March – November',
        duration: '2–3 Hours',
        highlight: 'Sunset panorama from Ak-Sheikh-Bobo'
      },
      ru: {
        title: 'Кальта-Минор и Куня-Арк',
        location: 'Хива',
        shortDesc: 'Знаменитый бирюзовый минарет Хивы у стен укреплённой ханской цитадели.',
        fullDesc:
          'Полюбуйтесь сверкающими изразцами Кальта-Минора, а затем поднимитесь на башню Куня-Арк ради панорамы закатной Хивы с высоты птичьего полёта.',
        season: 'Март – Ноябрь',
        duration: '2–3 часа',
        highlight: 'Закатная панорама с башни Ак-Шейх-Бобо'
      },
      uz: {
        title: 'Kalta Minor va Ko‘hna Ark',
        location: 'Xiva',
        shortDesc: 'Xonlar qarorgohi yonidagi Xivaning mashhur feruza minorasi.',
        fullDesc:
          'Kalta Minorning sirlangan moviy koshinlarini tomosha qiling va quyosh botishini ko‘rish uchun Ko‘hna Ark kuzatuv minorasiga ko‘tariling.',
        season: 'Mart – Noyabr',
        duration: '2–3 soat',
        highlight: 'Oq Shayx Bobo minorasidan shom manzarasi'
      }
    },
    {
      id: 'ayaz-kala',
      category: 'fortresses',
      plannerKey: 'khorezm',
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Ayaz-Kala_01.jpg?width=1100',
      en: {
        title: 'Ayaz-Kala Desert Fortress',
        location: 'Khorezm & Karakalpakstan',
        shortDesc: '4th-century BCE mud-brick citadel crowning a dramatic red-desert mesa.',
        fullDesc:
          'Overlooking the vast Kyzylkum sands and shimmering Ayazkul Lake, this wind-sculpted ancient fortress offers unforgettable sunset hikes and luxury yurt camps.',
        season: 'March – May, Sept – Nov',
        duration: 'Half Day / Overnight Yurt',
        highlight: 'Desert stargazing beside ancient walls'
      },
      ru: {
        title: 'Крепость Аяз-Кала',
        location: 'Хорезм и Каракалпакстан',
        shortDesc: 'Глинобитная цитадель IV века до н. э. на вершине красного плато в пустыне.',
        fullDesc:
          'Возвышаясь над песками Кызылкума и озером Аязкуль, древняя крепость дарит незабываемые прогулки на закате и ночёвки в традиционных юртах.',
        season: 'Март – Май, Сент – Нояб',
        duration: 'Полдня / Ночь в юрте',
        highlight: 'Наблюдение за звёздами у древних стен'
      },
      uz: {
        title: 'Ayoz Qal’a sahro qo‘rg‘oni',
        location: 'Xorazm va Qoraqalpog‘iston',
        shortDesc: 'Qizilqum tepaligi uzra qad rostlagan miloddan avvalgi IV asr qal’asi.',
        fullDesc:
          'Qizilqum qumliklari va Ayozko‘l manzarasiga qaragan ushbu qadimiy qal’a quyosh botishi sayrlari va o‘tovlarda tunash uchun betakror maskandir.',
        season: 'Mart – May, Sent – Noyabr',
        duration: 'Yarim kun / O‘tovda tunash',
        highlight: 'Qadimiy devorlar yonida yulduzli osmon'
      }
    },
    {
      id: 'toprak-kala',
      category: 'fortresses',
      plannerKey: 'khorezm',
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Toprak-Kala_01.jpg?width=1100',
      en: {
        title: 'Toprak-Kala Royal Citadel',
        location: 'Khorezm',
        shortDesc: 'Ancient high-walled capital of the Khorezmian kings from the 1st century CE.',
        fullDesc:
          'Walk through monumental palace corridors where archaeologists uncovered the celebrated Hall of Kings, polychrome sculptures, and early Khorezmian archives.',
        season: 'March – May, Sept – Nov',
        duration: '2 Hours',
        highlight: 'Three-towered royal palace complex'
      },
      ru: {
        title: 'Цитадель Топрак-Кала',
        location: 'Хорезм',
        shortDesc: 'Древняя столица хорезмских царей I века нашей эры с мощными стенами.',
        fullDesc:
          'Пройдите по залам царского дворца, где археологи обнаружили знаменитый Зал царей, полихромную скульптуру и древнейшие архивы Хорезма.',
        season: 'Март – Май, Сент – Нояб',
        duration: '2 часа',
        highlight: 'Трёхбашенный царский дворец'
      },
      uz: {
        title: 'Tuproq Qal’a shohlar saroyi',
        location: 'Xorazm',
        shortDesc: 'Milodiy I asrga oid Xorazm hukmdorlarining baland devorli poytaxti.',
        fullDesc:
          'Arxeologlar mashhur Shohlar zali, haykallar va qadimiy Xorazm bitiklarini topgan muhtasham saroy yo‘laklari bo‘ylab sayr qiling.',
        season: 'Mart – May, Sent – Noyabr',
        duration: '2 soat',
        highlight: 'Uch minorali shohlar saroyi majmuasi'
      }
    },
    {
      id: 'chimgan-mountains',
      category: 'nature',
      plannerKey: 'chimgan',
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Greater_Chimgan_Mountain.JPG?width=1100',
      en: {
        title: 'Chimgan Mountains',
        location: 'Western Tien Shan',
        shortDesc: 'Dramatic 3,309-meter alpine peak offering wildflower trails, cable cars, and winter skiing.',
        fullDesc:
          'Just ninety minutes from Tashkent, Greater Chimgan welcomes travelers with crisp mountain air, panoramic chairlifts, horseback ridges, and alpine resorts.',
        season: 'May – Oct (Trekking), Dec – Mar (Ski)',
        duration: 'Full Day / Weekend',
        highlight: 'Summit panoramas of Western Tien Shan'
      },
      ru: {
        title: 'Чимганские горы',
        location: 'Западный Тянь-Шань',
        shortDesc: 'Живописная вершина высотой 3309 м с альпийскими тропами, канатными дорогами и лыжами.',
        fullDesc:
          'Всего в полутора часах от Ташкента Большой Чимган встречает свежим горным воздухом, панорамными подъёмниками, конными маршрутами и курортами.',
        season: 'Май – Окт (треккинг), Дек – Март (лыжи)',
        duration: 'Целый день / Уикенд',
        highlight: 'Панорама хребтов Западного Тянь-Шаня'
      },
      uz: {
        title: 'Chimyon tog‘lari',
        location: 'G‘arbiy Tyanshan',
        shortDesc: '3309 metr balandlikdagi alp cho‘qqisi, dor yo‘llari va tog‘ sayohatlari maskani.',
        fullDesc:
          'Toshkentdan atigi bir yarim soatlik masofada joylashgan Katta Chimyon musaffo tog‘ havosi, manzarali dor yo‘llari va dam olish maskanlari bilan kutib oladi.',
        season: 'May – Okt (sayr), Dek – Mart (chang‘i)',
        duration: 'To‘liq kun / Dam olish kunlari',
        highlight: 'G‘arbiy Tyanshan tizmalari manzarasi'
      }
    },
    {
      id: 'charvak-reservoir',
      category: 'nature',
      plannerKey: 'chimgan',
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Uzbekistan_Chimgan_Mountains.jpg?width=1100',
      en: {
        title: 'Charvak Alpine Reservoir',
        location: 'Ugam-Chatkal National Park',
        shortDesc: 'Emerald-turquoise mountain lake cradled by dramatic Tien Shan peaks.',
        fullDesc:
          'Fed by the Chatkal, Koksu, and Pskem glacial rivers, Charvak’s jewel-colored waters shimmer beneath terraced limestone cliffs and scenic mountain lookouts.',
        season: 'April – October',
        duration: 'Half Day / Full Day',
        highlight: 'Panoramic viewpoint above emerald waters'
      },
      ru: {
        title: 'Чарвакское водохранилище',
        location: 'Угам-Чаткальский парк',
        shortDesc: 'Изумрудно-бирюзовое горное озеро в окружении величественных вершин Тянь-Шаня.',
        fullDesc:
          'Питаемое ледниковыми реками Чаткал, Коксу и Пскем, Чарвакское водохранилище сияет драгоценными оттенками среди скалистых горных террас.',
        season: 'Апрель – Октябрь',
        duration: 'Полдня / Целый день',
        highlight: 'Смотровая площадка над бирюзовой гладью'
      },
      uz: {
        title: 'Chorvoq suv ombori',
        location: 'Ugom-Chotqol milliy bog‘i',
        shortDesc: 'Tyanshan cho‘qqilari bag‘ridagi zumrad-feruza rangli tog‘ ko‘li.',
        fullDesc:
          'Chotqol, Ko‘ksuv va Piskom muzlik daryolaridan to‘yinadigan Chorvoq suvlari go‘zal tog‘ yonbag‘irlari ostida jilvalanadi.',
        season: 'Aprel – Oktabr',
        duration: 'Yarim kun / To‘liq kun',
        highlight: 'Feruza ko‘l uzra panoramali tomosha maydoni'
      }
    },
    {
      id: 'zaamin-nuratau',
      category: 'nature',
      plannerKey: 'zaamin',
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Shah-i_Zinda_mausoleums_and_domes_in_Samarkand.jpg?width=1100',
      en: {
        title: 'Zaamin & Nuratau Highlands',
        location: 'Jizzakh & Navoi Regions',
        shortDesc: 'Ancient juniper forests, red canyons, and tranquil stone mountain eco-villages.',
        fullDesc:
          'Combine Zaamin’s fragrant archa pine sanctuaries with Nuratau’s hospitable mountain villages, Bronze Age petroglyphs, and desert-edge lake horizons.',
        season: 'April – October',
        duration: '2 Days / 1 Night',
        highlight: 'Centuries-old juniper forests & eco-lodges'
      },
      ru: {
        title: 'Заамин и Нуратинские горы',
        location: 'Джизакская и Навоийская области',
        shortDesc: 'Вековые арчовые леса, красные каньоны и уютные каменные эко-деревни в горах.',
        fullDesc:
          'Совместите хвойные заповедники Заамина с гостеприимными горными кишлаками Нураты, петроглифами бронзового века и видами на озеро Айдаркуль.',
        season: 'Апрель – Октябрь',
        duration: '2 дня / 1 ночь',
        highlight: 'Вековые арчовые рощи и горные эко-дома'
      },
      uz: {
        title: 'Zomin va Nurota tog‘lari',
        location: 'Jizzax va Navoiy viloyatlari',
        shortDesc: 'Ko‘p asrlik archazorlar, qizil daralar va sokin tosh tog‘ qishloqlari.',
        fullDesc:
          'Zominning xushbo‘y archazor qo‘riqxonalarini Nurotaning mehmondo‘st tog‘ qishloqlari, qoyatosh suratlari va Aydarko‘l manzaralari bilan uyg‘unlashtiring.',
        season: 'Aprel – Oktabr',
        duration: '2 kun / 1 tun',
        highlight: 'Ko‘p asrlik archazorlar va eko-qishloqlar'
      }
    },
    {
      id: 'chorsu-tashkent-metro',
      category: 'modern',
      plannerKey: 'tashkent',
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Toshkent_station_of_Tashkent_metro_on_Uzbekistan_Line_in_Tashkent_Uzbekistan.jpg?width=1100',
      en: {
        title: 'Chorsu Bazaar & Tashkent Metro',
        location: 'Tashkent',
        shortDesc: 'Monumental turquoise bazaar dome paired with Central Asia’s ornate subterranean palaces.',
        fullDesc:
          'Experience Tashkent’s living soul—from spice pyramids and warm tandoor non at Chorsu to the chandeliered marble halls of Alisher Navoi and Kosmonavtlar metro stations.',
        season: 'Year-round',
        duration: 'Half Day',
        highlight: 'Geodesic bazaar dome & Alisher Navoi station'
      },
      ru: {
        title: 'Базар Чорсу и Ташкентское метро',
        location: 'Ташкент',
        shortDesc: 'Бирюзовый купол древнего базара и знаменитые подземные дворцы столицы.',
        fullDesc:
          'Почувствуйте живой ритм Ташкента — от рядов шафрана и горячих лепёшек на Чорсу до мраморных залов станций «Алишер Навои» и «Космонавтов».',
        season: 'Круглый год',
        duration: 'Полдня',
        highlight: 'Купол базара Чорсу и станция «Алишер Навои»'
      },
      uz: {
        title: 'Chorsu bozori va Toshkent metrosi',
        location: 'Toshkent',
        shortDesc: 'Mahobatli feruza bozor gumbazi va Markaziy Osiyoning bezakli yerosti saroylari.',
        fullDesc:
          'Toshkentning jonli ruhini his eting — Chorsudagi ziravorlar va issiq tandir nonlardan tortib «Alisher Navoiy» va «Kosmonavtlar» bekatlarigacha.',
        season: 'Yil davomida',
        duration: 'Yarim kun',
        highlight: 'Chorsu gumbazi va «Alisher Navoiy» bekati'
      }
    }
  ];

  /* ==========================================================================
     5. GALLERY ANTHOLOGY ITEMS (REAL PHOTOGRAPHS + 3 LANGUAGES)
     ========================================================================== */
  const GALLERY_DATA = [
    {
      id: 'gal-1',
      category: 'architecture',
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Registan_01.jpg?width=1400',
      en: { title: 'Registan Ensemble at Golden Hour, Samarkand', tag: 'Architecture' },
      ru: { title: 'Ансамбль Регистан в золотой час, Самарканд', tag: 'Архитектура' },
      uz: { title: 'Oltin soatda Registon majmuasi, Samarqand', tag: 'Me’morchilik' }
    },
    {
      id: 'gal-2',
      category: 'architecture',
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Po-i-Kalyan_in_Bukhara.jpg?width=1400',
      en: { title: 'Poi Kalyan Minaret & Mosque, Bukhara', tag: 'Architecture' },
      ru: { title: 'Минарет и мечеть Пои-Калян, Бухара', tag: 'Архитектура' },
      uz: { title: 'Poi Kalon minorasi va masjidi, Buxoro', tag: 'Me’morchilik' }
    },
    {
      id: 'gal-3',
      category: 'architecture',
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Kalta_Minor_Khiva_2012.jpg?width=1400',
      en: { title: 'Turquoise Majolica of Kalta Minor, Khiva', tag: 'Architecture' },
      ru: { title: 'Бирюзовая майолика Кальта-Минора, Хива', tag: 'Архитектура' },
      uz: { title: 'Kalta Minorning feruza koshinlari, Xiva', tag: 'Me’morchilik' }
    },
    {
      id: 'gal-4',
      category: 'nature',
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Greater_Chimgan_Mountain.JPG?width=1400',
      en: { title: 'Greater Chimgan Ridge, Western Tien Shan', tag: 'Landscapes' },
      ru: { title: 'Хребет Большой Чимган, Западный Тянь-Шань', tag: 'Пейзажи' },
      uz: { title: 'Katta Chimyon tizmasi, G‘arbiy Tyanshan', tag: 'Tabiat manzaralari' }
    },
    {
      id: 'gal-5',
      category: 'nature',
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Ayaz-Kala_01.jpg?width=1400',
      en: { title: 'Ayaz-Kala Citadel Above Kyzylkum Sands', tag: 'Landscapes' },
      ru: { title: 'Цитадель Аяз-Кала над песками Кызылкума', tag: 'Пейзажи' },
      uz: { title: 'Qizilqum qumliklari uzra Ayoz Qal’a', tag: 'Tabiat manzaralari' }
    },
    {
      id: 'gal-6',
      category: 'culture',
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Woman_in_traditional_Uzbek_long_adras_dress_(Po-i-Kalyan_complex,_2025_Buhara).jpg?width=1400',
      en: { title: 'Hand-Woven Silk Adras Attire in Bukhara', tag: 'Culture & Cuisine' },
      ru: { title: 'Традиционный шёлковый адрас в Бухаре', tag: 'Культура и кухня' },
      uz: { title: 'Buxoroda milliy ipak adras libosi', tag: 'Madaniyat va taomlar' }
    },
    {
      id: 'gal-7',
      category: 'culture',
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Plov_Tashkent.jpg?width=1400',
      en: { title: 'Royal Uzbek Osh Cooked in a Cast-Iron Kazan', tag: 'Culture & Cuisine' },
      ru: { title: 'Царский узбекский плов в чугунном казане', tag: 'Культура и кухня' },
      uz: { title: 'Cho‘yan qozonda damlangan shohona o‘zbek oshi', tag: 'Madaniyat va taomlar' }
    },
    {
      id: 'gal-8',
      category: 'architecture',
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Toshkent_station_of_Tashkent_metro_on_Uzbekistan_Line_in_Tashkent_Uzbekistan.jpg?width=1400',
      en: { title: 'Marble & Chandelier Halls of Tashkent Metro', tag: 'Architecture' },
      ru: { title: 'Мраморные залы Ташкентского метрополитена', tag: 'Архитектура' },
      uz: { title: 'Toshkent metrosining marmar va qandilli zallari', tag: 'Me’morchilik' }
    }
  ];

  /* ==========================================================================
     6. TRAVEL PLANNER CONTENT BANK (MULTILINGUAL CITY & EXPERIENCE MODULES)
     ========================================================================== */
  const PLANNER_MODULES = {
    tashkent: {
      en: {
        city: 'Tashkent',
        cultural: {
          title: 'Arrival in Tashkent & Khast Imam Manuscript Sanctuary',
          desc: 'Private airport welcome and transfer to your boutique hotel. Explore the 16th-century Khast Imam Complex housing the historic Uthman Quran, followed by a sunset stroll through Amir Timur Square and ornate Tashkent Metro stations.'
        },
        adventure: {
          title: 'Tashkent Boulevards & Preparation for Mountain Horizons',
          desc: 'Morning walk along leafy Ankhor Canal and Japanese Garden, artisan market exploration at Chorsu’s turquoise dome, and evening briefing with your mountain expedition guide.'
        },
        culinary: {
          title: 'Chorsu Spice Domes & Master Plov Tasting in Tashkent',
          desc: 'Guided culinary walk through Chorsu Bazaar sampling saffron, dried apricots, and warm patir bread, followed by a private tasting of festive Tashkent Wedding Plov.'
        },
        grand: {
          title: 'Grand Arrival in Tashkent — Subterranean Palaces & Old Mahalla',
          desc: 'VIP arrival in Central Asia’s cultural capital. Tour the chandeliered Tashkent Metro art stations, historic Chorsu Bazaar, and dine in an atmospheric courtyard restaurant.'
        }
      },
      ru: {
        city: 'Ташкент',
        cultural: {
          title: 'Прибытие в Ташкент и комплекс Хаст-Имам',
          desc: 'Встреча в аэропорту и трансфер в бутик-отель. Посещение ансамбля Хаст-Имам XVI века, сквера Амира Темура и вечерняя экскурсия по дворцовым станциям Ташкентского метро.'
        },
        adventure: {
          title: 'Зелёные проспекты Ташкента и подготовка к горному маршруту',
          desc: 'Утренняя прогулка вдоль канала Анхор, посещение купольного базара Чорсу и встреча с горным гидом перед выездом в Тянь-Шань.'
        },
        culinary: {
          title: 'Купола специй Чорсу и дегустация ташкентского плова',
          desc: 'Гастрономическая прогулка по базару Чорсу с дегустацией шафрана, сухофруктов и горячих лепёшек патыр, а затем обед с праздничным ташкентским пловом.'
        },
        grand: {
          title: 'Гранд-старт в Ташкенте — подземные дворцы и старая махалля',
          desc: 'VIP-прибытие в столицу Центральной Азии. Осмотр знаменитых станций метро, базара Чорсу и приветственный ужин в старинном внутреннем дворике.'
        }
      },
      uz: {
        city: 'Toshkent',
        cultural: {
          title: 'Toshkentga tashrif va Hazrati Imom majmuasi',
          desc: 'Aeroportda kutib olish va butik-mehmonxonaga joylashish. XVI asr Hazrati Imom majmuasi, Amir Temur xiyoboni va Toshkent metrosining bezakli bekatlari bo‘ylab sayohat.'
        },
        adventure: {
          title: 'Toshkent xiyobonlari va tog‘ safariga tayyorgarlik',
          desc: 'Anhor kanali bo‘ylab tonggi sayr, Chorsu feruza gumbazi ostidagi bozor bilan tanishuv va tog‘ yo‘lboshchisi bilan uchrashuv.'
        },
        culinary: {
          title: 'Chorsu ziravorlar bozori va Toshkent oshi degustatsiyasi',
          desc: 'Chorsu bozorida za’faron, quritilgan mevalar va issiq patir nonlarni tatib ko‘rish, so‘ngra bayramona Toshkent to‘y oshidan bahramand bo‘lish.'
        },
        grand: {
          title: 'Toshkentda tantanali boshlanish — yerosti saroylari va eski mahalla',
          desc: 'Markaziy Osiyo poytaxtida VIP kutib olish. Toshkent metrosining san’at zallari, Chorsu bozori va shinam hovli-restoranda kechki ziyofat.'
        }
      }
    },

    samarkand: {
      en: {
        city: 'Samarkand',
        cultural: {
          title: 'Registan Square, Gur-e-Amir & Shah-i-Zinda Masterpieces',
          desc: 'Glide aboard the high-speed Afrosiyob train to Samarkand. Stand beneath the three monumental madrasahs of Registan Square, admire the fluted azure dome of Gur-e-Amir, and walk the turquoise avenue of Shah-i-Zinda.'
        },
        adventure: {
          title: 'Afrasiab Hills, Ulugh Beg Observatory & Zarafshan Horizons',
          desc: 'Explore the ancient mounds of Afrasiab, inspect the giant 15th-century marble sextant of Ulugh Beg Observatory, and hike above the Zarafshan Valley at sunset.'
        },
        culinary: {
          title: 'Konigil Mulberry Paper Mill & Samarkand Lamb Plov',
          desc: 'Visit master artisans crafting ancient Samarkand silk paper in Konigil village, followed by a private Samarkand zigir-oil plov feast and golden tandoor samsa tasting.'
        },
        grand: {
          title: 'Royal Samarkand — Timurid Splendor & Private Evening Illumination',
          desc: 'First-class Afrosiyob rail journey to Samarkand. Scholar-led tour of Registan, Bibi-Khanym Mosque, and Shah-i-Zinda, concluding with private courtyard dining.'
        }
      },
      ru: {
        city: 'Самарканд',
        cultural: {
          title: 'Площадь Регистан, Гур-Эмир и некрополь Шахи-Зинда',
          desc: 'Переезд на скоростном поезде «Афросиаб» в Самарканд. Осмотр трёх величественных медресе Регистана, ребристого купола Гур-Эмира и бирюзовой аллеи Шахи-Зинда.'
        },
        adventure: {
          title: 'Городище Афрасиаб, обсерватория Улугбека и долина Зеравшана',
          desc: 'Прогулка по древним холмам Афрасиаба, осмотр гигантского секстанта обсерватории Улугбека XV века и закатная панорама долины Зеравшана.'
        },
        culinary: {
          title: 'Бумажная мастерская Конигил и самаркандский плов',
          desc: 'Визит в ремесленную деревню Конигил, где возрождено производство шёлковой бумаги, а затем дегустация самаркандского плова и хрустящей тандырной самсы.'
        },
        grand: {
          title: 'Царский Самарканд — величие Тимуридов и вечерняя подсветка',
          desc: 'Путешествие первым классом поезда «Афросиаб». Экскурсия с историком по Регистану, мечети Биби-Ханым и Шахи-Зинда с ужином при свечах.'
        }
      },
      uz: {
        city: 'Samarqand',
        cultural: {
          title: 'Registon maydoni, Go‘ri Amir va Shohi Zinda durdonalari',
          desc: 'Tezyurar «Afrosiyob» poyezdida Samarqandga safar. Registonning uch mahobatli madrasasi, Go‘ri Amirning moviy gumbazi va Shohi Zinda majmuasi ziyorati.'
        },
        adventure: {
          title: 'Afrosiyob tepaliklari, Ulug‘bek rasadxonasi va Zarafshon manzarasi',
          desc: 'Qadimiy Afrosiyob xarobalari, XV asrga oid Ulug‘bek rasadxonasining ulkan sekstanti va Zarafshon vodiysi uzra quyosh botishini tomosha qilish.'
        },
        culinary: {
          title: 'Konigil ipak qog‘ozi ustaxonasi va Samarqand palovi',
          desc: 'Konigil qishlog‘ida qadimiy Samarqand qog‘ozi tayyorlanishini ko‘rish hamda zig‘ir yog‘ida damlangan Samarqand oshi va tandir somsa ziyofati.'
        },
        grand: {
          title: 'Shohona Samarqand — Temuriylar ulug‘vorligi va tungi chiroqlar',
          desc: '«Afrosiyob» poyezdining birinchi klassida Samarqandga safar. Registon, Bibixonim masjidi va Shohi Zinda bo‘ylab ekskursiya.'
        }
      }
    },

    bukhara: {
      en: {
        city: 'Bukhara',
        cultural: {
          title: 'Poi Kalyan, The Ark Citadel & Sacred Sufi Courtyards',
          desc: 'Wander Bukhara’s car-free historic heart: ascend the royal ramp of the Ark Fortress, marvel at the 1127 Kalyan Minaret, and admire the brickwork of Samanid Mausoleum.'
        },
        adventure: {
          title: 'Ancient Trading Domes, Chor Minor & Kyzylkum Edge',
          desc: 'Explore the hidden four-towered Chor Minor monument, cycle or walk through historic mahallas, and venture toward the desert horizon outside Bukhara.'
        },
        culinary: {
          title: 'Bukharan Suzani Embroidery, Zardozi Gold & Tea at Lyabi-Hauz',
          desc: 'Meet master gold-thread embroiderers and miniature painters, savor green tea with cardamom under centuries-old mulberry trees at Lyabi-Hauz, and enjoy Bukharan shashlik.'
        },
        grand: {
          title: 'Noble Bukhara — Caravanserai Boutique & Private Hammam Ritual',
          desc: 'Immerse yourself in two millennia of oasis heritage: Poi Kalyan, Bolo-Hauz Mosque’s wooden pillars, private artisan studios, and a traditional 16th-century Bozori Kord hammam.'
        }
      },
      ru: {
        city: 'Бухара',
        cultural: {
          title: 'Пои-Калян, крепость Арк и священные дворы Бухары',
          desc: 'Прогулка по пешеходному центру старой Бухары: подъём в цитадель Арк, минарет Калян 1127 года и узорчатая кирпичная кладка мавзолея Саманидов.'
        },
        adventure: {
          title: 'Торговые купола, Чор-Минор и дыхание пустыни Кызылкум',
          desc: 'Посещение изящного четырёхбашенного медресе Чор-Минор, прогулка по старинным кварталам и выезд к кромке пустыни на закате.'
        },
        culinary: {
          title: 'Бухарское золотошвейное искусство, сюзане и чай у Ляби-Хауза',
          desc: 'Встреча с мастерами зардузи и миниатюры, чаепитие с кардамоном под столетними тутовниками Ляби-Хауза и ужин с бухарским шашлыком.'
        },
        grand: {
          title: 'Благородная Бухара — бутик-караван-сарай и древний хаммам',
          desc: 'Погружение в двухтысячелетнюю историю: Пои-Калян, резные колонны мечети Боло-Хауз, закрытые мастерские и посещение старинного хаммама XVI века.'
        }
      },
      uz: {
        city: 'Buxoro',
        cultural: {
          title: 'Poi Kalon, Ark qal’asi va muqaddas Buxoro hovlilari',
          desc: 'Eski Buxoroning piyodalar hududi bo‘ylab sayr: Ark qal’asiga ko‘tarilish, 1127-yilgi Kalon minorasi va Somoniylar maqbarasining noyob g‘isht naqshlari.'
        },
        adventure: {
          title: 'Qadimiy savdo toqilari, Chor Minor va Qizilqum etaklari',
          desc: 'To‘rt minorali Chor Minor obidasi, qadimiy mahallalar bo‘ylab sayr va Buxoro atrofidagi sahro ufqlariga safar.'
        },
        culinary: {
          title: 'Buxoro zardo‘zligi, so‘zana va Labi Hovuzda choy marosimi',
          desc: 'Zardo‘zlik va miniatyura ustalari bilan uchrashuv, Labi Hovuzdagi ko‘p asrlik tut daraxtlari ostida hil choyi va Buxoro shashligi.'
        },
        grand: {
          title: 'Buxoroyi Sharif — karvonsaroy butik-mehmonxonasi va qadimiy hammom',
          desc: 'Ikki ming yillik merosga sho‘ng‘ish: Poi Kalon, Bolohovuz masjidining o‘ymakor ustunlari, hunarmandlar ustaxonalari va XVI asr hammomi.'
        }
      }
    },

    khiva: {
      en: {
        city: 'Khiva',
        cultural: {
          title: 'Itchan Kala Inner Fortress, Kalta Minor & Juma Mosque',
          desc: 'Step inside Khiva’s ten-meter mud-brick walls to explore the 213 carved wooden columns of Juma Mosque, turquoise-tiled Kalta Minor, and Tosh-Hovli Palace.'
        },
        adventure: {
          title: 'Rampart Walk & Sunset Over Kunya-Ark Watchtower',
          desc: 'Walk along the ancient city ramparts of Itchan Kala and climb Ak-Sheikh-Bobo tower as the setting sun turns Khiva’s minarets to burnished gold.'
        },
        culinary: {
          title: 'Khorezmian Shivit Oshi (Dill Noodles) & Woodcarving Guilds',
          desc: 'Learn woodcarving traditions from Khivan masters and taste regional specialties including green herb-infused shivit oshi and crispy tukhum barak.'
        },
        grand: {
          title: 'Walled Mirage of Khiva — Private Courtyard Concert & Lazgi Dance',
          desc: 'Full exploration of Itchan Kala’s royal palaces and mausoleums, followed by a private evening performance of Khorezmian music and UNESCO-listed Lazgi dance.'
        }
      },
      ru: {
        city: 'Хива',
        cultural: {
          title: 'Крепость Ичан-Кала, Кальта-Минор и мечеть Джума',
          desc: 'Шагните за десятиметровые стены Хивы, чтобы увидеть 213 резных колонн мечети Джума, бирюзовый минарет Кальта-Минор и дворец Таш-Хаули.'
        },
        adventure: {
          title: 'Прогулка по крепостным стенам и закат на башне Куня-Арк',
          desc: 'Пройдите вдоль древних бастионов Ичан-Калы и поднимитесь на башню Ак-Шейх-Бобо, когда закат окрашивает минареты Хивы в золото.'
        },
        culinary: {
          title: 'Хорезмский шивит-оши и мастерские резьбы по дереву',
          desc: 'Знакомство с хивинскими резчиками по карагачу и дегустация фирменных блюд Хорезма — зелёной лапши шивит-оши и тухум-барака.'
        },
        grand: {
          title: 'Сказочная Хива — вечерний концерт и танец Лязги',
          desc: 'Полное знакомство с дворцами и минаретами Ичан-Калы, завершающееся камерным вечером хорезмской музыки и знаменитого танца Лязги.'
        }
      },
      uz: {
        city: 'Xiva',
        cultural: {
          title: 'Ichan Qal’a, Kalta Minor va Juma masjidi',
          desc: 'Xivaning o‘n metrli qadimiy devorlari ichiga kirib, 213 ustunli Juma masjidi, feruza Kalta Minor va Toshhovli saroyini kashf eting.'
        },
        adventure: {
          title: 'Qal’a devorlari bo‘ylab sayr va Ko‘hna Arkda quyosh botishi',
          desc: 'Ichan Qal’aning qadimiy mudofaa devorlari bo‘ylab yuring va Xiva minoralari oltin tusga kirganda Oq Shayx Bobo minorasiga ko‘tariling.'
        },
        culinary: {
          title: 'Xorazm shivit oshi va yog‘och o‘ymakorligi ustaxonalari',
          desc: 'Xivalik yog‘och o‘ymakor ustalari mahoratini tomosha qiling hamda ko‘katli shivit oshi va tuxum barak taomlarini tatib ko‘ring.'
        },
        grand: {
          title: 'Xiva mo‘jizasi — saroy hovlisida konsert va Lazgi raqsi',
          desc: 'Ichan Qal’aning barcha saroy va maqbaralari bo‘ylab sayohat hamda kechki Xorazm musiqasi va Lazgi raqsi tomoshasi.'
        }
      }
    },

    khorezm: {
      en: {
        city: 'Khorezm Fortresses',
        cultural: {
          title: 'Toprak-Kala Royal Palace & Kyzyl-Kala Antiquity',
          desc: 'Journey across the Amu Darya oasis to explore the 1st-century Afrighid capital of Toprak-Kala and uncover the pre-Islamic civilization of ancient Khorezm.'
        },
        adventure: {
          title: 'Ayaz-Kala Desert Citadel & Nomadic Yurt Stargazing',
          desc: 'Climb the wind-carved mesa of Ayaz-Kala overlooking the Kyzylkum Desert, enjoy camel trekking across red dunes, and dine under a canopy of desert stars.'
        },
        culinary: {
          title: 'Oasis Hospitality & Open-Fire Desert Feast at Ayaz-Kala',
          desc: 'Savor freshly baked tandoor bread, saxaul-grilled shashlik, and sweet Khorezmian melons beside a crackling desert campfire.'
        },
        grand: {
          title: 'Golden Ring of Khorezm — Private 4x4 Expedition & Yurt Camp',
          desc: 'Chauffeur-driven expedition linking Toprak-Kala and Ayaz-Kala fortresses with sunset sundowners on the mesa and a comfortable nomadic yurt stay.'
        }
      },
      ru: {
        city: 'Крепости Хорезма',
        cultural: {
          title: 'Царский дворец Топрак-Кала и античный Хорезм',
          desc: 'Путешествие через оазис Амударьи к столице древних хорезмских царей I века Топрак-Кала и крепости Кызыл-Кала.'
        },
        adventure: {
          title: 'Пустынная цитадель Аяз-Кала и звёздная ночь в юрте',
          desc: 'Подъём на плато Аяз-Кала над пустыней Кызылкум, прогулка по красным барханам и ужин под ярким звёздным небом.'
        },
        culinary: {
          title: 'Гостеприимство оазиса и ужин у костра под стенами Аяз-Калы',
          desc: 'Свежие тандырные лепёшки, шашлык на углях саксаула и медовые хорезмские дыни у вечернего костра в пустыне.'
        },
        grand: {
          title: 'Золотое кольцо Хорезма — экспедиция на внедорожниках и юртовый лагерь',
          desc: 'Частная экспедиция по крепостям Топрак-Кала и Аяз-Кала с закатом на вершине плато и комфортным отдыхом в юрте.'
        }
      },
      uz: {
        city: 'Xorazm qal’alari',
        cultural: {
          title: 'Tuproq Qal’a shohlar saroyi va antik Xorazm',
          desc: 'Amudaryo vohasi bo‘ylab milodiy I asrga oid Xorazmshohlar poytaxti Tuproq Qal’a va Qizil Qal’aga sayohat.'
        },
        adventure: {
          title: 'Ayoz Qal’a sahro qo‘rg‘oni va o‘tovda yulduzli tun',
          desc: 'Qizilqum sahrosi uzra yuksalgan Ayoz Qal’a tepaligiga chiqish, qum barxanlari bo‘ylab sayr va yulduzli osmon ostida kechki ovqat.'
        },
        culinary: {
          title: 'Voha mehmondo‘stligi va Ayoz Qal’a etagida gulxan ziyofati',
          desc: 'Issiq tandir nonlar, saksovul cho‘g‘ida pishgan shashlik va shirin Xorazm qovunlaridan bahramand bo‘ling.'
        },
        grand: {
          title: 'Xorazm oltin halqasi — yo‘ltanlamaslarda ekspeditsiya va o‘tov lageri',
          desc: 'Tuproq Qal’a va Ayoz Qal’a qal’alarini bog‘lovchi shaxsiy ekspeditsiya, tepalikda quyosh botishi va qulay o‘tovda tunash.'
        }
      }
    },

    chimgan: {
      en: {
        city: 'Chimgan & Charvak',
        cultural: {
          title: 'Tien Shan Mountain Villages & Hodjikent Petroglyphs',
          desc: 'Scenic drive into the Ugam-Chatkal foothills to inspect ancient rock carvings and experience warm mountain village hospitality.'
        },
        adventure: {
          title: 'Greater Chimgan Cable Car & Charvak Turquoise Panorama',
          desc: 'Ascend the Western Tien Shan slopes by scenic chairlift, hike alpine wildflower trails, and take in sweeping views over emerald Charvak Reservoir.'
        },
        culinary: {
          title: 'Lakeside Charvak Feast — Mountain Trout & Tandoor Specialties',
          desc: 'Enjoy a leisurely lunch overlooking Charvak’s turquoise waters featuring freshly grilled mountain trout, mountain honey, and herbal teas.'
        },
        grand: {
          title: 'Alpine Escape to Chimgan & Charvak Resort',
          desc: 'Private chauffeur excursion to the Western Tien Shan peaks with panoramic chairlift rides, lakeside relaxation, and sunset mountain dining.'
        }
      },
      ru: {
        city: 'Чимган и Чарвак',
        cultural: {
          title: 'Горные селения Тянь-Шаня и петроглифы Ходжикента',
          desc: 'Живописная поездка в предгорья Угам-Чаткальского парка с осмотром древних наскальных рисунков и знакомством с горным бытом.'
        },
        adventure: {
          title: 'Канатная дорога Большого Чимгана и панорама Чарвака',
          desc: 'Подъём по склонам Западного Тянь-Шаня, прогулка по альпийским лугам и впечатляющие виды на изумрудное Чарвакское водохранилище.'
        },
        culinary: {
          title: 'Обед у бирюзового Чарвака — горная форель и мёд',
          desc: 'Неспешный обед с видом на горное озеро: запечённая на углях форель, душистый горный мёд и травяной чай.'
        },
        grand: {
          title: 'Альпийский уикенд в Чимгане и на Чарваке',
          desc: 'Частная поездка в Западный Тянь-Шань с подъёмом по канатной дороге, отдыхом у озера и ужином на закате в горах.'
        }
      },
      uz: {
        city: 'Chimyon va Chorvoq',
        cultural: {
          title: 'Tyanshan tog‘ qishloqlari va Xo‘jakent qoyatosh suratlari',
          desc: 'Ugom-Chotqol tog‘ etaklariga manzarali safar, qadimiy qoyatosh suratlarini ko‘rish va tog‘ qishloqlari mehmondo‘stligi.'
        },
        adventure: {
          title: 'Katta Chimyon dor yo‘li va Chorvoq feruza manzarasi',
          desc: 'G‘arbiy Tyanshan yonbag‘irlariga dor yo‘lida ko‘tarilish, alp o‘tloqlari bo‘ylab sayr va zumrad Chorvoq suv ombori manzarasi.'
        },
        culinary: {
          title: 'Chorvoq bo‘yida tushlik — tog‘ foreli va asal',
          desc: 'Feruza ko‘lga qaragan ayvonda ko‘mir cho‘g‘ida pishirilgan tog‘ foreli, xushbo‘y tog‘ asali va giyohli choylar.'
        },
        grand: {
          title: 'Chimyon va Chorvoq kurortlariga tog‘ sayohati',
          desc: 'G‘arbiy Tyanshan cho‘qqilariga shaxsiy transportda sayohat, dor yo‘llari, ko‘l bo‘yida hordiq va tog‘da kechki ovqat.'
        }
      }
    },

    zaamin: {
      en: {
        city: 'Zaamin & Nuratau',
        cultural: {
          title: 'Nuratau Stone Villages & Sarmyshsay Petroglyph Gorge',
          desc: 'Discover centuries-old stone mountain architecture, traditional watermills, and Bronze Age rock carvings nestled between the steppe and mountains.'
        },
        adventure: {
          title: 'Zaamin Juniper Canyons & Nuratau Ridge Trekking',
          desc: 'Breathe pure mountain air among Zaamin’s ancient archa forests and red sandstone gorges before hiking scenic trails above Aydarkul Lake.'
        },
        culinary: {
          title: 'Zaamin Tandoor Lamb & Village Organic Table',
          desc: 'Taste Zaamin’s legendary slow-roasted mountain lamb (tandoor gusht), freshly churned kaymak cream, and wildflower mountain honey.'
        },
        grand: {
          title: 'Sanctuary of Zaamin & Nuratau Eco-Retreat',
          desc: 'Unwind in Uzbekistan’s emerald highlands with guided forest walks, authentic village hospitality, and tranquil stargazing far from city lights.'
        }
      },
      ru: {
        city: 'Заамин и Нурата',
        cultural: {
          title: 'Каменные деревни Нураты и ущелье петроглифов Сармышсай',
          desc: 'Знакомство со старинной каменной архитектурой горных кишлаков, водяными мельницами и наскальными рисунками бронзового века.'
        },
        adventure: {
          title: 'Арчовые каньоны Заамина и треккинг в горах Нураты',
          desc: 'Прогулки среди вековых хвойных лесов и красных скал Заамина, а также горные тропы с видами на озеро Айдаркуль.'
        },
        culinary: {
          title: 'Зааминский тандыр-гушт и фермерский дастархан',
          desc: 'Дегустация знаменитой зааминской баранины из тандыра, свежего каймака, домашних лепёшек и горного мёда.'
        },
        grand: {
          title: 'Заповедный Заамин и эко-отдых в Нуратинских горах',
          desc: 'Уединённый отдых в изумрудных горах Узбекистана с прогулками по лесным тропам, домашним уютом и звёздным небом.'
        }
      },
      uz: {
        city: 'Zomin va Nurota',
        cultural: {
          title: 'Nurota tosh qishloqlari va Sarmishsoy qoyatosh suratlari',
          desc: 'Ko‘p asrlik tosh me’morchiligi, qadimiy suv tegirmonlari va bronza davriga oid qoyatosh tasvirlari bilan tanishuv.'
        },
        adventure: {
          title: 'Zomin archazor daralari va Nurota tizmalari bo‘ylab sayr',
          desc: 'Zominning qadimiy archazorlari va qizil qoyalari orasida musaffo havodan bahramand bo‘lish hamda Aydarko‘l uzra tog‘ sayri.'
        },
        culinary: {
          title: 'Zomin tandir go‘shti va qishloq dasturxoni',
          desc: 'Mashhur Zomin tandir go‘shti, yangi qaymoq, issiq patir non va tog‘ asalidan iborat tabiiy dasturxon.'
        },
        grand: {
          title: 'Zomin qo‘riqxonasi va Nurota eko-dam olish maskani',
          desc: 'O‘zbekistonning zumrad tog‘larida o‘rmon sayrlari, samimiy qishloq mehmondo‘stligi va yulduzli osmon ostida hordiq.'
        }
      }
    }
  };

  const INTEREST_ADDONS = {
    en: {
      architecture: 'Includes priority morning entry to UNESCO monuments.',
      crafts: 'Features a private visit to a master ceramic or silk-weaving studio.',
      gastronomy: 'Paired with a curated regional tasting menu and bazaar walk.',
      nature: 'Includes scenic highland viewpoints and gentle nature trails.',
      desert: 'Includes golden-hour desert panorama and stargazing.'
    },
    ru: {
      architecture: 'Включает утренний визит к памятникам ЮНЕСКО без суеты.',
      crafts: 'Дополнено частным визитом в мастерскую керамики или шёлкоткачества.',
      gastronomy: 'Сопровождается дегустацией региональных блюд и прогулкой по базару.',
      nature: 'Включает панорамные горные площадки и природные тропы.',
      desert: 'Включает закатную панораму пустыни и наблюдение за звёздами.'
    },
    uz: {
      architecture: 'YUNESKO obidalariga tonggi osoyishta tashrifni o‘z ichiga oladi.',
      crafts: 'Kulolchilik yoki ipak to‘qish ustaxonasiga shaxsiy tashrif bilan boyitilgan.',
      gastronomy: 'Hududiy milliy taomlar degustatsiyasi va bozor sayri bilan uyg‘unlashgan.',
      nature: 'Manzarali tog‘ nuqtalari va tabiat so‘qmoqlarini o‘z ichiga oladi.',
      desert: 'Sahroda quyosh botishi manzarasi va yulduzli osmon tomoshasini o‘z ichiga oladi.'
    }
  };

  /* ==========================================================================
     7. DOM REFERENCES
     ========================================================================== */
  const dom = {
    siteHeader: document.getElementById('siteHeader'),
    langSwitcher: document.getElementById('langSwitcher'),
    langToggleBtn: document.getElementById('langToggleBtn'),
    currentLangFlag: document.getElementById('currentLangFlag'),
    currentLangLabel: document.getElementById('currentLangLabel'),
    langOptions: document.querySelectorAll('.lang-option'),
    mobileLangBtns: document.querySelectorAll('.mobile-lang-btn'),

    navDropdown: document.querySelector('.nav-dropdown'),
    dropdownTrigger: document.querySelector('.dropdown-trigger'),
    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    mobileDrawer: document.getElementById('mobileDrawer'),
    mobileCloseBtn: document.getElementById('mobileCloseBtn'),
    mobileLinks: document.querySelectorAll('.mobile-link'),

    headerFavBtn: document.getElementById('headerFavBtn'),
    favCountBadge: document.getElementById('favCountBadge'),
    favFilterCount: document.getElementById('favFilterCount'),
    favFilterBtn: document.getElementById('favFilterBtn'),

    destSearchInput: document.getElementById('destSearchInput'),
    filterPills: document.querySelectorAll('.filter-pill'),
    destinationsGrid: document.getElementById('destinationsGrid'),
    destEmptyState: document.getElementById('destEmptyState'),
    resetDestFiltersBtn: document.getElementById('resetDestFiltersBtn'),

    destinationModal: document.getElementById('destinationModal'),
    closeDestModalBtn: document.getElementById('closeDestModalBtn'),
    modalDestImg: document.getElementById('modalDestImg'),
    modalDestCategory: document.getElementById('modalDestCategory'),
    modalDestLocation: document.getElementById('modalDestLocation'),
    modalDestTitle: document.getElementById('modalDestTitle'),
    modalDestDesc: document.getElementById('modalDestDesc'),
    modalDestSeason: document.getElementById('modalDestSeason'),
    modalDestDuration: document.getElementById('modalDestDuration'),
    modalDestHighlight: document.getElementById('modalDestHighlight'),
    modalAddPlannerBtn: document.getElementById('modalAddPlannerBtn'),
    modalFavToggleBtn: document.getElementById('modalFavToggleBtn'),

    galleryTabs: document.querySelectorAll('.gallery-tab'),
    galleryGrid: document.getElementById('galleryGrid'),
    galleryLightbox: document.getElementById('galleryLightbox'),
    lightboxCloseBtn: document.getElementById('lightboxCloseBtn'),
    lightboxPrevBtn: document.getElementById('lightboxPrevBtn'),
    lightboxNextBtn: document.getElementById('lightboxNextBtn'),
    lightboxImg: document.getElementById('lightboxImg'),
    lightboxTitle: document.getElementById('lightboxTitle'),
    lightboxCounter: document.getElementById('lightboxCounter'),

    tripPlannerForm: document.getElementById('tripPlannerForm'),
    tripDaysRange: document.getElementById('tripDaysRange'),
    daysValueDisplay: document.getElementById('daysValueDisplay'),
    dayPresetBtns: document.querySelectorAll('.day-preset-btn'),
    itineraryOutput: document.getElementById('itineraryOutput'),

    contactForm: document.getElementById('contactForm'),
    contactName: document.getElementById('contactName'),
    contactEmail: document.getElementById('contactEmail'),
    contactSeason: document.getElementById('contactSeason'),
    contactGuests: document.getElementById('contactGuests'),
    contactMessage: document.getElementById('contactMessage'),
    errorName: document.getElementById('errorName'),
    errorEmail: document.getElementById('errorEmail'),
    errorMessage: document.getElementById('errorMessage'),
    contactSuccessBanner: document.getElementById('contactSuccessBanner'),

    newsletterForm: document.getElementById('newsletterForm'),
    newsletterEmail: document.getElementById('newsletterEmail'),
    newsletterFeedback: document.getElementById('newsletterFeedback'),

    backToTopBtn: document.getElementById('backToTopBtn'),
    toastContainer: document.getElementById('toastContainer')
  };

  /* ==========================================================================
     8. HELPER UTILITIES (FORMATTING, ESCAPING, TOAST NOTIFICATIONS)
     ========================================================================== */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatTemplate(template, vars = {}) {
    return template.replace(/\{(\w+)\}/g, (_, key) =>
      Object.prototype.hasOwnProperty.call(vars, key) ? vars[key] : ''
    );
  }

  function t(key) {
    const dict = TRANSLATIONS[state.lang] || TRANSLATIONS.en;
    return dict[key] || TRANSLATIONS.en[key] || key;
  }

  function ui(key) {
    const dict = UI_TEXT[state.lang] || UI_TEXT.en;
    return dict[key] !== undefined ? dict[key] : UI_TEXT.en[key];
  }

  function showToast(message) {
    if (!dom.toastContainer) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);

    window.setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      window.setTimeout(() => toast.remove(), 320);
    }, 3400);
  }

  /* ==========================================================================
     9. THREE-LANGUAGE ENGINE (EN / RU / UZ)
     ========================================================================== */
  function applyLanguage(lang, announce = false) {
    if (!LANG_META[lang]) return;
    state.lang = lang;
    writeStorage(STORAGE_KEYS.LANG, lang);
    document.documentElement.lang = lang;

    const meta = LANG_META[lang];
    if (dom.currentLangFlag) dom.currentLangFlag.textContent = meta.flag;
    if (dom.currentLangLabel) dom.currentLangLabel.textContent = meta.code;

    dom.langOptions.forEach((btn) => {
      const isSelected = btn.dataset.lang === lang;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
    });

    dom.mobileLangBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const translated = t(key);
      if (translated) {
        el.textContent = translated;
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      const translated = t(key);
      if (translated) {
        el.setAttribute('placeholder', translated);
      }
    });

    renderDestinations();
    renderGallery();
    updateFavoriteCounters();

    if (state.activeModalDestId) {
      populateDestinationModal(state.activeModalDestId);
    }

    if (dom.galleryLightbox && !dom.galleryLightbox.classList.contains('hidden')) {
      updateLightboxView();
    }

    if (state.lastGeneratedPlan) {
      generateAndRenderItinerary(false);
    }

    if (announce) {
      showToast(ui('toastLangChanged'));
    }
  }

  function initLanguageSwitcher() {
    if (dom.langToggleBtn && dom.langSwitcher) {
      dom.langToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = dom.langSwitcher.classList.toggle('open');
        dom.langToggleBtn.setAttribute('aria-expanded', String(isOpen));
      });
    }

    dom.langOptions.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selectedLang = btn.dataset.lang;
        if (dom.langSwitcher) {
          dom.langSwitcher.classList.remove('open');
          dom.langToggleBtn.setAttribute('aria-expanded', 'false');
        }
        applyLanguage(selectedLang, true);
      });
    });

    dom.mobileLangBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        applyLanguage(btn.dataset.lang, true);
        closeMobileDrawer();
      });
    });

    document.addEventListener('click', (e) => {
      if (dom.langSwitcher && !dom.langSwitcher.contains(e.target)) {
        dom.langSwitcher.classList.remove('open');
        if (dom.langToggleBtn) {
          dom.langToggleBtn.setAttribute('aria-expanded', 'false');
        }
      }
    });
  }

  /* ==========================================================================
     10. NAVIGATION, DROPDOWN, MOBILE DRAWER & SCROLL SPY
     ========================================================================== */
  function openMobileDrawer() {
    if (!dom.mobileDrawer) return;
    dom.mobileDrawer.classList.add('open');
    dom.mobileDrawer.setAttribute('aria-hidden', 'false');
    if (dom.mobileMenuBtn) dom.mobileMenuBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileDrawer() {
    if (!dom.mobileDrawer) return;
    dom.mobileDrawer.classList.remove('open');
    dom.mobileDrawer.setAttribute('aria-hidden', 'true');
    if (dom.mobileMenuBtn) dom.mobileMenuBtn.setAttribute('aria-expanded', 'false');
    if (
      dom.destinationModal.classList.contains('hidden') &&
      dom.galleryLightbox.classList.contains('hidden')
    ) {
      document.body.style.overflow = '';
    }
  }

  function initNavigation() {
    if (dom.dropdownTrigger && dom.navDropdown) {
      dom.dropdownTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = dom.navDropdown.classList.toggle('open');
        dom.dropdownTrigger.setAttribute('aria-expanded', String(isOpen));
      });

      document.addEventListener('click', (e) => {
        if (!dom.navDropdown.contains(e.target)) {
          dom.navDropdown.classList.remove('open');
          dom.dropdownTrigger.setAttribute('aria-expanded', 'false');
        }
      });

      dom.navDropdown.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          dom.navDropdown.classList.remove('open');
          dom.dropdownTrigger.setAttribute('aria-expanded', 'false');
        });
      });
    }

    if (dom.mobileMenuBtn) {
      dom.mobileMenuBtn.addEventListener('click', openMobileDrawer);
    }
    if (dom.mobileCloseBtn) {
      dom.mobileCloseBtn.addEventListener('click', closeMobileDrawer);
    }
    if (dom.mobileDrawer) {
      dom.mobileDrawer.addEventListener('click', (e) => {
        if (e.target === dom.mobileDrawer) closeMobileDrawer();
      });
    }
    dom.mobileLinks.forEach((link) => {
      link.addEventListener('click', closeMobileDrawer);
    });

    if (dom.headerFavBtn) {
      dom.headerFavBtn.addEventListener('click', () => {
        state.activeCategory = 'favorites';
        state.searchQuery = '';
        if (dom.destSearchInput) dom.destSearchInput.value = '';
        syncFilterPills();
        renderDestinations();

        const destSection = document.getElementById('destinations');
        if (destSection) {
          destSection.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }

    if (dom.backToTopBtn) {
      dom.backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    const sections = Array.from(document.querySelectorAll('main section[id]'));
    const navLinks = Array.from(document.querySelectorAll('.desktop-nav .nav-link[href^="#"]'));

    function handleScroll() {
      const y = window.scrollY;
      if (dom.siteHeader) {
        dom.siteHeader.classList.toggle('scrolled', y > 40);
      }
      if (dom.backToTopBtn) {
        dom.backToTopBtn.classList.toggle('visible', y > 520);
      }

      let currentId = 'home';
      const offset = 180;
      for (const sec of sections) {
        if (y + offset >= sec.offsetTop) {
          currentId = sec.id;
        }
      }

      navLinks.forEach((link) => {
        const href = link.getAttribute('href');
        link.classList.toggle('active', href === `#${currentId}`);
      });
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
  }

  /* ==========================================================================
     11. FAVORITES SYSTEM (LOCALSTORAGE + BADGES + TOASTS)
     ========================================================================== */
  function isFavorite(destId) {
    return state.favorites.includes(destId);
  }

  function updateFavoriteCounters() {
    const count = state.favorites.length;
    if (dom.favCountBadge) dom.favCountBadge.textContent = String(count);
    if (dom.favFilterCount) dom.favFilterCount.textContent = `(${count})`;
  }

  function toggleFavorite(destId) {
    const dest = DESTINATIONS_DATA.find((item) => item.id === destId);
    if (!dest) return;

    const localized = dest[state.lang] || dest.en;
    const exists = isFavorite(destId);

    if (exists) {
      state.favorites = state.favorites.filter((id) => id !== destId);
      showToast(formatTemplate(ui('toastRemoved'), { name: localized.title }));
    } else {
      state.favorites.push(destId);
      showToast(formatTemplate(ui('toastSaved'), { name: localized.title }));
    }

    writeStorage(STORAGE_KEYS.FAVORITES, state.favorites);
    updateFavoriteCounters();
    renderDestinations();

    if (state.activeModalDestId === destId) {
      populateDestinationModal(destId);
    }
  }

  /* ==========================================================================
     12. DESTINATIONS DIRECTORY (14 CARDS, SEARCH, CATEGORY & FAVORITES FILTER)
     ========================================================================== */
  function syncFilterPills() {
    dom.filterPills.forEach((pill) => {
      pill.classList.toggle('active', pill.dataset.category === state.activeCategory);
    });
  }

  function renderDestinations() {
    if (!dom.destinationsGrid) return;

    const query = state.searchQuery.trim().toLowerCase();
    const catLabels = ui('catLabels');

    const filtered = DESTINATIONS_DATA.filter((dest) => {
      if (state.activeCategory === 'favorites' && !isFavorite(dest.id)) {
        return false;
      }
      if (
        state.activeCategory !== 'all' &&
        state.activeCategory !== 'favorites' &&
        dest.category !== state.activeCategory
      ) {
        return false;
      }

      if (!query) return true;

      const activeText = dest[state.lang] || dest.en;
      const enText = dest.en;
      const haystack = [
        activeText.title,
        activeText.location,
        activeText.shortDesc,
        enText.title,
        enText.location
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });

    if (filtered.length === 0) {
      dom.destinationsGrid.innerHTML = '';
      if (dom.destEmptyState) dom.destEmptyState.classList.remove('hidden');
      return;
    }

    if (dom.destEmptyState) dom.destEmptyState.classList.add('hidden');

    dom.destinationsGrid.innerHTML = filtered
      .map((dest) => {
        const info = dest[state.lang] || dest.en;
        const saved = isFavorite(dest.id);
        const categoryText = catLabels[dest.category] || dest.category;

        return `
          <article class="dest-card" data-dest-id="${escapeHtml(dest.id)}">
            <div class="dest-card-media">
              <img src="${escapeHtml(dest.image)}" alt="${escapeHtml(info.title)}" loading="lazy" />
              <span class="dest-cat-tag">${escapeHtml(categoryText)}</span>
              <button
                type="button"
                class="fav-heart-btn ${saved ? 'saved' : ''}"
                data-fav-id="${escapeHtml(dest.id)}"
                aria-label="${escapeHtml(saved ? ui('savedBtn') : ui('saveBtn'))}"
                aria-pressed="${saved}"
              >
                ${saved ? '♥' : '♡'}
              </button>
            </div>
            <div class="dest-card-body">
              <span class="dest-location">✦ ${escapeHtml(info.location)}</span>
              <h3 class="dest-title">${escapeHtml(info.title)}</h3>
              <p class="dest-desc">${escapeHtml(info.shortDesc)}</p>
              <div class="dest-card-footer">
                <button
                  type="button"
                  class="explore-card-btn"
                  data-explore-id="${escapeHtml(dest.id)}"
                >
                  ${escapeHtml(ui('exploreBtn'))}
                </button>
                <button
                  type="button"
                  class="save-text-btn ${saved ? 'saved' : ''}"
                  data-fav-id="${escapeHtml(dest.id)}"
                >
                  ${saved ? '♥ ' + escapeHtml(ui('savedBtn')) : '♡ ' + escapeHtml(ui('saveBtn'))}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function initDestinationsControls() {
    if (dom.destSearchInput) {
      dom.destSearchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value;
        renderDestinations();
      });
    }

    dom.filterPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        state.activeCategory = pill.dataset.category || 'all';
        syncFilterPills();
        renderDestinations();
      });
    });

    if (dom.resetDestFiltersBtn) {
      dom.resetDestFiltersBtn.addEventListener('click', () => {
        state.activeCategory = 'all';
        state.searchQuery = '';
        if (dom.destSearchInput) dom.destSearchInput.value = '';
        syncFilterPills();
        renderDestinations();
      });
    }

    if (dom.destinationsGrid) {
      dom.destinationsGrid.addEventListener('click', (e) => {
        const favBtn = e.target.closest('[data-fav-id]');
        if (favBtn) {
          e.stopPropagation();
          toggleFavorite(favBtn.getAttribute('data-fav-id'));
          return;
        }

        const exploreBtn = e.target.closest('[data-explore-id]');
        if (exploreBtn) {
          openDestinationModal(exploreBtn.getAttribute('data-explore-id'));
          return;
        }

        const cardMedia = e.target.closest('.dest-card-media');
        if (cardMedia) {
          const card = cardMedia.closest('.dest-card');
          if (card) openDestinationModal(card.getAttribute('data-dest-id'));
        }
      });
    }
  }

  /* ==========================================================================
     13. DESTINATION DETAIL MODAL
     ========================================================================== */
  function populateDestinationModal(destId) {
    const dest = DESTINATIONS_DATA.find((item) => item.id === destId);
    if (!dest) return;

    const info = dest[state.lang] || dest.en;
    const catLabels = ui('catLabels');
    const saved = isFavorite(dest.id);

    dom.modalDestImg.src = dest.image;
    dom.modalDestImg.alt = info.title;
    dom.modalDestCategory.textContent = catLabels[dest.category] || dest.category;
    dom.modalDestLocation.textContent = info.location;
    dom.modalDestTitle.textContent = info.title;
    dom.modalDestDesc.textContent = info.fullDesc;
    dom.modalDestSeason.textContent = info.season;
    dom.modalDestDuration.textContent = info.duration;
    dom.modalDestHighlight.textContent = info.highlight;

    dom.modalFavToggleBtn.textContent = saved ? ui('modalSaved') : ui('modalSave');
  }

  function openDestinationModal(destId) {
    state.activeModalDestId = destId;
    populateDestinationModal(destId);
    dom.destinationModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeDestinationModal() {
    state.activeModalDestId = null;
    dom.destinationModal.classList.add('hidden');
    if (
      dom.galleryLightbox.classList.contains('hidden') &&
      !dom.mobileDrawer.classList.contains('open')
    ) {
      document.body.style.overflow = '';
    }
  }

  function initDestinationModal() {
    if (dom.closeDestModalBtn) {
      dom.closeDestModalBtn.addEventListener('click', closeDestinationModal);
    }
    if (dom.destinationModal) {
      dom.destinationModal.addEventListener('click', (e) => {
        if (e.target === dom.destinationModal) closeDestinationModal();
      });
    }
    if (dom.modalFavToggleBtn) {
      dom.modalFavToggleBtn.addEventListener('click', () => {
        if (state.activeModalDestId) {
          toggleFavorite(state.activeModalDestId);
        }
      });
    }
    if (dom.modalAddPlannerBtn) {
      dom.modalAddPlannerBtn.addEventListener('click', () => {
        const dest = DESTINATIONS_DATA.find((item) => item.id === state.activeModalDestId);
        if (!dest) return;

        const info = dest[state.lang] || dest.en;
        const checkbox = document.querySelector(
          `#plannerDestinations input[value="${dest.plannerKey}"]`
        );
        if (checkbox) {
          checkbox.checked = true;
        }

        closeDestinationModal();
        generateAndRenderItinerary(false);
        showToast(formatTemplate(ui('toastAddedPlanner'), { name: info.title }));

        const plannerSection = document.getElementById('planner');
        if (plannerSection) {
          plannerSection.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }
  }

  /* ==========================================================================
     14. INTERACTIVE PHOTO GALLERY & LIGHTBOX
     ========================================================================== */
  function renderGallery() {
    if (!dom.galleryGrid) return;

    state.filteredGalleryItems = GALLERY_DATA.filter(
      (item) => state.galleryFilter === 'all' || item.category === state.galleryFilter
    );

    dom.galleryGrid.innerHTML = state.filteredGalleryItems
      .map((item, idx) => {
        const info = item[state.lang] || item.en;
        return `
          <div class="gallery-item" data-gallery-idx="${idx}" tabindex="0" role="button" aria-label="${escapeHtml(info.title)}">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(info.title)}" loading="lazy" />
            <div class="gallery-item-overlay">
              <span>${escapeHtml(info.tag)}</span>
              <strong>${escapeHtml(info.title)}</strong>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function updateLightboxView() {
    const items = state.filteredGalleryItems;
    if (!items.length) return;

    if (state.lightboxIndex < 0) state.lightboxIndex = items.length - 1;
    if (state.lightboxIndex >= items.length) state.lightboxIndex = 0;

    const current = items[state.lightboxIndex];
    const info = current[state.lang] || current.en;

    dom.lightboxImg.src = current.image;
    dom.lightboxImg.alt = info.title;
    dom.lightboxTitle.textContent = info.title;
    dom.lightboxCounter.textContent = `${state.lightboxIndex + 1} / ${items.length}`;
  }

  function openLightbox(index) {
    state.lightboxIndex = index;
    updateLightboxView();
    dom.galleryLightbox.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    dom.galleryLightbox.classList.add('hidden');
    if (
      dom.destinationModal.classList.contains('hidden') &&
      !dom.mobileDrawer.classList.contains('open')
    ) {
      document.body.style.overflow = '';
    }
  }

  function initGallery() {
    dom.galleryTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        state.galleryFilter = tab.dataset.galleryFilter || 'all';
        dom.galleryTabs.forEach((btn) => btn.classList.toggle('active', btn === tab));
        renderGallery();
      });
    });

    if (dom.galleryGrid) {
      dom.galleryGrid.addEventListener('click', (e) => {
        const item = e.target.closest('.gallery-item');
        if (item) {
          openLightbox(Number(item.dataset.galleryIdx) || 0);
        }
      });

      dom.galleryGrid.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          const item = e.target.closest('.gallery-item');
          if (item) {
            e.preventDefault();
            openLightbox(Number(item.dataset.galleryIdx) || 0);
          }
        }
      });
    }

    if (dom.lightboxCloseBtn) dom.lightboxCloseBtn.addEventListener('click', closeLightbox);
    if (dom.lightboxPrevBtn) {
      dom.lightboxPrevBtn.addEventListener('click', () => {
        state.lightboxIndex -= 1;
        updateLightboxView();
      });
    }
    if (dom.lightboxNextBtn) {
      dom.lightboxNextBtn.addEventListener('click', () => {
        state.lightboxIndex += 1;
        updateLightboxView();
      });
    }
    if (dom.galleryLightbox) {
      dom.galleryLightbox.addEventListener('click', (e) => {
        if (e.target === dom.galleryLightbox) closeLightbox();
      });
    }
  }

  /* ==========================================================================
     15. BESPOKE INTERACTIVE TRAVEL PLANNER
     ========================================================================== */
  function getPlannerSelections() {
    const destInputs = Array.from(
      document.querySelectorAll('#plannerDestinations input[name="destinations"]:checked')
    );
    let selectedCities = destInputs.map((input) => input.value);

    if (selectedCities.length === 0) {
      selectedCities = ['tashkent', 'samarkand'];
      selectedCities.forEach((key) => {
        const box = document.querySelector(`#plannerDestinations input[value="${key}"]`);
        if (box) box.checked = true;
      });
    }

    const routeOrder = ['tashkent', 'chimgan', 'zaamin', 'samarkand', 'bukhara', 'khiva', 'khorezm'];
    selectedCities.sort((a, b) => routeOrder.indexOf(a) - routeOrder.indexOf(b));

    const days = dom.tripDaysRange ? Number(dom.tripDaysRange.value) || 7 : 7;
    const styleInput = document.querySelector('input[name="travelStyle"]:checked');
    const style = styleInput ? styleInput.value : 'cultural';

    const interestInputs = Array.from(
      document.querySelectorAll('#plannerInterests input[name="interests"]:checked')
    );
    const interests = interestInputs.map((input) => input.value);

    return { selectedCities, days, style, interests };
  }

  function generateAndRenderItinerary(announce = true) {
    if (!dom.itineraryOutput) return;

    const { selectedCities, days, style, interests } = getPlannerSelections();
    state.lastGeneratedPlan = { selectedCities, days, style, interests };

    const langModules = PLANNER_MODULES;
    const addonsMap = INTEREST_ADDONS[state.lang] || INTEREST_ADDONS.en;
    const styleLabelMap = {
      cultural: t('planner.styleCultural'),
      adventure: t('planner.styleAdventure'),
      culinary: t('planner.styleCulinary'),
      grand: t('planner.styleGrand')
    };

    const cityNamesList = selectedCities.map((key) => {
      const mod = langModules[key] && (langModules[key][state.lang] || langModules[key].en);
      return mod ? mod.city : key;
    });

    const dayCardsHtml = [];
    for (let dayIndex = 0; dayIndex < days; dayIndex++) {
      const cityKey = selectedCities[Math.floor((dayIndex * selectedCities.length) / days)];
      const cityPack = langModules[cityKey][state.lang] || langModules[cityKey].en;
      const focusContent = cityPack[style] || cityPack.cultural;

      let addonSentence = '';
      if (interests.length > 0) {
        const interestKey = interests[dayIndex % interests.length];
        if (addonsMap[interestKey]) {
          addonSentence = ` ${addonsMap[interestKey]}`;
        }
      }

      const dayBadge = formatTemplate(ui('plannerDayLabel'), { day: dayIndex + 1 });

      dayCardsHtml.push(`
        <article class="itin-day-card">
          <div class="itin-day-top">
            <span class="itin-day-num">${escapeHtml(dayBadge)}</span>
            <span class="itin-day-city">${escapeHtml(cityPack.city)}</span>
          </div>
          <h4>${escapeHtml(focusContent.title)}</h4>
          <p>${escapeHtml(focusContent.desc + addonSentence)}</p>
        </article>
      `);
    }

    const headerTitle = formatTemplate(ui('plannerTitle'), { days });
    const citiesBadge = formatTemplate(ui('plannerBadgeCities'), { count: selectedCities.length });

    dom.itineraryOutput.innerHTML = `
      <div class="itinerary-dossier">
        <div class="itinerary-header">
          <div>
            <h3>${escapeHtml(headerTitle)}</h3>
            <div class="itinerary-badges">
              <span class="itin-badge">${escapeHtml(styleLabelMap[style] || style)}</span>
              <span class="itin-badge">${escapeHtml(citiesBadge)}</span>
              <span class="itin-badge">${escapeHtml(ui('plannerBadgeRail'))}</span>
            </div>
          </div>
        </div>

        <div class="itinerary-days-list">
          ${dayCardsHtml.join('')}
        </div>

        <div class="itinerary-footer-actions">
          <button type="button" class="btn btn-outline-dark" id="copyItineraryBtn">
            ${escapeHtml(ui('plannerCopyBtn'))}
          </button>
          <button type="button" class="btn btn-primary" id="inquireItineraryBtn">
            ${escapeHtml(ui('plannerInquireBtn'))}
          </button>
        </div>
      </div>
    `;

    const copyBtn = document.getElementById('copyItineraryBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const plainText = Array.from(dom.itineraryOutput.querySelectorAll('.itin-day-card'))
          .map((card) => {
            const d = card.querySelector('.itin-day-num').textContent;
            const c = card.querySelector('.itin-day-city').textContent;
            const h = card.querySelector('h4').textContent;
            const p = card.querySelector('p').textContent;
            return `${d} — ${c}: ${h}\n${p}`;
          })
          .join('\n\n');

        const fullSummary = `${headerTitle}\n${cityNamesList.join(' → ')}\n\n${plainText}`;

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(fullSummary)
            .then(() => showToast(ui('toastCopied')))
            .catch(() => showToast(ui('toastCopyFallback')));
        } else {
          showToast(ui('toastCopyFallback'));
        }
      });
    }

    const inquireBtn = document.getElementById('inquireItineraryBtn');
    if (inquireBtn) {
      inquireBtn.addEventListener('click', () => {
        if (dom.contactMessage) {
          dom.contactMessage.value = formatTemplate(ui('plannerInquirePrefill'), {
            days,
            style: styleLabelMap[style] || style,
            cities: cityNamesList.join(', ')
          });
          dom.contactMessage.classList.remove('invalid');
          if (dom.errorMessage) dom.errorMessage.textContent = '';
        }
        const contactSection = document.getElementById('contact');
        if (contactSection) {
          contactSection.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }

    if (announce) {
      showToast(formatTemplate(ui('toastPlanReady'), { days }));
    }
  }

  function initTravelPlanner() {
    if (dom.tripDaysRange && dom.daysValueDisplay) {
      dom.tripDaysRange.addEventListener('input', () => {
        const val = dom.tripDaysRange.value;
        dom.daysValueDisplay.textContent = val;
        dom.dayPresetBtns.forEach((btn) => {
          btn.classList.toggle('active', btn.dataset.days === val);
        });
      });
    }

    dom.dayPresetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.days;
        if (dom.tripDaysRange) dom.tripDaysRange.value = val;
        if (dom.daysValueDisplay) dom.daysValueDisplay.textContent = val;
        dom.dayPresetBtns.forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    if (dom.tripPlannerForm) {
      dom.tripPlannerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        generateAndRenderItinerary(true);
        if (dom.itineraryOutput) {
          dom.itineraryOutput.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }
  }

  /* ==========================================================================
     16. CONTACT FORM VALIDATION & NEWSLETTER SUBSCRIPTION
     ========================================================================== */
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
  }

  function initForms() {
    if (dom.contactForm) {
      const clearError = (inputEl, errorEl) => {
        if (!inputEl) return;
        inputEl.addEventListener('input', () => {
          inputEl.classList.remove('invalid');
          if (errorEl) errorEl.textContent = '';
        });
      };

      clearError(dom.contactName, dom.errorName);
      clearError(dom.contactEmail, dom.errorEmail);
      clearError(dom.contactMessage, dom.errorMessage);

      dom.contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        let hasError = false;

        const nameVal = dom.contactName ? dom.contactName.value.trim() : '';
        const emailVal = dom.contactEmail ? dom.contactEmail.value.trim() : '';
        const msgVal = dom.contactMessage ? dom.contactMessage.value.trim() : '';

        if (nameVal.length < 2) {
          hasError = true;
          dom.contactName.classList.add('invalid');
          dom.errorName.textContent = ui('errNameRequired');
        } else {
          dom.contactName.classList.remove('invalid');
          dom.errorName.textContent = '';
        }

        if (!isValidEmail(emailVal)) {
          hasError = true;
          dom.contactEmail.classList.add('invalid');
          dom.errorEmail.textContent = ui('errEmailRequired');
        } else {
          dom.contactEmail.classList.remove('invalid');
          dom.errorEmail.textContent = '';
        }

        if (msgVal.length < 10) {
          hasError = true;
          dom.contactMessage.classList.add('invalid');
          dom.errorMessage.textContent = ui('errMsgRequired');
        } else {
          dom.contactMessage.classList.remove('invalid');
          dom.errorMessage.textContent = '';
        }

        if (hasError) return;

        const guestsVal = dom.contactGuests ? dom.contactGuests.value : '2';
        if (dom.contactSuccessBanner) {
          dom.contactSuccessBanner.textContent = formatTemplate(ui('contactSuccess'), {
            name: nameVal,
            guests: guestsVal,
            email: emailVal
          });
          dom.contactSuccessBanner.classList.remove('hidden');
        }

        showToast(ui('toastContactSent'));
        dom.contactForm.reset();
      });
    }

    if (dom.newsletterForm) {
      dom.newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const emailVal = dom.newsletterEmail ? dom.newsletterEmail.value.trim() : '';

        if (!isValidEmail(emailVal)) {
          if (dom.newsletterFeedback) {
            dom.newsletterFeedback.style.color = '#FF8A95';
            dom.newsletterFeedback.textContent = ui('newsInvalid');
          }
          return;
        }

        const subscribers = readStorage(STORAGE_KEYS.NEWSLETTER, []);
        if (!subscribers.includes(emailVal)) {
          subscribers.push(emailVal);
          writeStorage(STORAGE_KEYS.NEWSLETTER, subscribers);
        }

        if (dom.newsletterFeedback) {
          dom.newsletterFeedback.style.color = '#5CE1EC';
          dom.newsletterFeedback.textContent = formatTemplate(ui('newsSuccess'), {
            email: emailVal
          });
        }

        showToast(ui('toastNewsSent'));
        dom.newsletterForm.reset();
      });
    }
  }

  /* ==========================================================================
     17. SCROLL REVEAL ANIMATIONS & GLOBAL KEYBOARD SHORTCUTS
     ========================================================================== */
  function initScrollReveal() {
    const revealEls = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  function initKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!dom.galleryLightbox.classList.contains('hidden')) {
          closeLightbox();
        } else if (!dom.destinationModal.classList.contains('hidden')) {
          closeDestinationModal();
        } else if (dom.mobileDrawer && dom.mobileDrawer.classList.contains('open')) {
          closeMobileDrawer();
        }
      }

      if (!dom.galleryLightbox.classList.contains('hidden')) {
        if (e.key === 'ArrowLeft') {
          state.lightboxIndex -= 1;
          updateLightboxView();
        } else if (e.key === 'ArrowRight') {
          state.lightboxIndex += 1;
          updateLightboxView();
        }
      }
    });
  }

  /* ==========================================================================
     18. INITIALIZE APPLICATION
     ========================================================================== */
  function init() {
    initLanguageSwitcher();
    initNavigation();
    initDestinationsControls();
    initDestinationModal();
    initGallery();
    initTravelPlanner();
    initForms();
    initScrollReveal();
    initKeyboardNavigation();

    applyLanguage(state.lang, false);
    generateAndRenderItinerary(false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();