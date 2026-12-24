// Спільні тексти інтерфейсу. Тексти, що належать одному дизайну, лежать у його папці.
export const LANGS = [
  { code: 'uk', label: 'УКР', name: 'Українська' },
  { code: 'en', label: 'ENG', name: 'English' },
  { code: 'sq', label: 'SHQ', name: 'Shqip' },
];

export const strings = {
  uk: {
    brand: 'Ксютортик',
    'shell.designs': 'Варіанти дизайну', 'shell.all': 'Усі дизайни', 'shell.allShort': 'Усі', 'shell.hide': 'Сховати вкладки', 'shell.show': 'Показати вкладки', 'shell.lang': 'Мова',
    'shell.draftLang': '', 'shell.loading': 'Завантажуємо дизайн', 'shell.failed': 'Дизайн не завантажився. Перевірте інтернет і оновіть сторінку.',
    'nav.menu': 'Меню', 'nav.fillings': 'Начинки', 'nav.decor': 'Декор', 'nav.order': 'Замовити', 'nav.contacts': 'Контакти',
    'menu.title': 'Що печемо', 'menu.choose': 'Замовити',
    'fillings.title': 'Начинки бісквітного торта', 'fillings.search': 'Знайти начинку', 'fillings.all': 'Усі',
    'fillings.none': 'Такої начинки немає. Спробуйте інше слово або приберіть фільтр.', 'fillings.reset': 'Показати всі',
    'fillings.order': 'Замовити з цією начинкою', 'fillings.count': 'Знайдено: {n}', 'fillings.close': 'Закрити', 'fillings.next': 'Наступна', 'fillings.prev': 'Попередня',
    'tag.choco': 'Шоколад', 'tag.berry': 'Ягоди', 'tag.fruit': 'Фрукти', 'tag.citrus': 'Цитрус', 'tag.nuts': 'Горіхи', 'tag.coffee': 'Кава й карамель',
    'decor.title': 'Декор', 'decor.free': 'безкоштовно', 'decor.extra': 'за додаткову плату',
    'price.ask': 'ціну уточнюйте', 'price.perKg': '{p} за кг', 'price.from': 'від {p}',
    'unit.kg': '{n} кг', 'unit.pcs': '{n} шт', 'unit.fromKg': 'від {n} кг',
    'step.category': 'Що замовляємо?', 'step.variant': 'Який вид?', 'step.filling': 'Яка начинка?', 'step.size': 'Скільки?', 'step.decor': 'Який декор?',
    'step.inscription': 'Чи буде напис?', 'step.receive': 'Як забрати?', 'step.when': 'На коли?', 'step.comment': 'Щось додати?',
    'field.category': 'Виріб', 'field.variant': 'Вид', 'field.filling': 'Начинка', 'field.size': 'Вага', 'field.count': 'Кількість', 'field.decor': 'Декор',
    'field.inscription': 'Напис', 'field.receive': 'Отримання', 'field.when': 'Дата й час', 'field.comment': 'Коментар',
    'order.title': 'Зберіть замовлення', 'order.inscriptionHint': 'Наприклад: «З днем народження, Марто!» Якщо напис не потрібен, лишіть поле порожнім.',
    'order.commentHint': 'Алергії, побажання до кольору, тема свята. Фото-приклад можна буде надіслати в чаті.',
    'order.pickup': 'Самовивіз', 'order.delivery': 'Доставка по Дурресу', 'order.pickupNote': 'Адресу надішлемо в чаті.', 'order.deliveryNote': 'Адресу й вартість узгодимо в чаті.',
    'order.date': 'Дата', 'order.time': 'Час', 'order.lead': 'Замовлення приймаємо щонайменше за день.',
    'order.next': 'Далі', 'order.back': 'Назад', 'order.done': 'До підсумку', 'order.step': 'Крок {n} з {total}',
    'summary.title': 'Ваше замовлення', 'summary.empty': 'Оберіть виріб, і тут з’явиться ваше замовлення.', 'summary.missing': 'Ще оберіть: {list}',
    'summary.estimate': 'Орієнтовно', 'summary.final': 'Остаточну ціну підтвердить Оксана.', 'summary.decorExtra': 'Декор рахується окремо.',
    'summary.telegram': 'Надіслати в Telegram', 'summary.whatsapp': 'Надіслати у WhatsApp', 'summary.copy': 'Скопіювати текст', 'summary.copied': 'Скопійовано',
    'summary.copyFailed': 'Не вдалося скопіювати. Виділіть текст нижче вручну.', 'summary.ready': 'Відкриється чат з Оксаною, текст уже буде готовий.', 'summary.reset': 'Почати спочатку',
    'contacts.title': 'Контакти', 'contacts.city': 'Місто: {city}', 'contacts.pickup': 'Самовивіз або доставка по місту. Точну адресу надішлемо в чаті.',
    'footer.version': 'Версія {v}',
    'font.sample': 'Тортик', 'font.head': 'заголовки', 'font.text': 'текст', 'font.names': 'назви начинок', 'font.buttons': 'кнопки', 'font.prices': 'ціни', 'font.notes': 'написи від руки', 'font.board': 'табло', 'font.receipt': 'чек замовлення',
    'msg.hello': 'Вітаю! Хочу замовити в «Ксютортик»:', 'msg.lang': '',
  },
  en: {
    brand: 'Ksiutortik',
    'shell.designs': 'Design options', 'shell.all': 'All designs', 'shell.allShort': 'All', 'shell.hide': 'Hide tabs', 'shell.show': 'Show tabs', 'shell.lang': 'Language',
    'shell.draftLang': '', 'shell.loading': 'Loading the design', 'shell.failed': 'The design did not load. Check your connection and refresh the page.',
    'nav.menu': 'Menu', 'nav.fillings': 'Fillings', 'nav.decor': 'Decor', 'nav.order': 'Order', 'nav.contacts': 'Contacts',
    'menu.title': 'What we bake', 'menu.choose': 'Order',
    'fillings.title': 'Sponge cake fillings', 'fillings.search': 'Find a filling', 'fillings.all': 'All',
    'fillings.none': 'No such filling. Try another word or clear the filter.', 'fillings.reset': 'Show all',
    'fillings.order': 'Order with this filling', 'fillings.count': 'Found: {n}', 'fillings.close': 'Close', 'fillings.next': 'Next', 'fillings.prev': 'Previous',
    'tag.choco': 'Chocolate', 'tag.berry': 'Berries', 'tag.fruit': 'Fruit', 'tag.citrus': 'Citrus', 'tag.nuts': 'Nuts', 'tag.coffee': 'Coffee & caramel',
    'decor.title': 'Decor', 'decor.free': 'free', 'decor.extra': 'extra charge',
    'price.ask': 'ask for the price', 'price.perKg': '{p} per kg', 'price.from': 'from {p}',
    'unit.kg': '{n} kg', 'unit.pcs': '{n} pcs', 'unit.fromKg': 'from {n} kg',
    'step.category': 'What would you like?', 'step.variant': 'Which kind?', 'step.filling': 'Which filling?', 'step.size': 'How much?', 'step.decor': 'Which decor?',
    'step.inscription': 'Any inscription?', 'step.receive': 'How will you get it?', 'step.when': 'When?', 'step.comment': 'Anything to add?',
    'field.category': 'Item', 'field.variant': 'Kind', 'field.filling': 'Filling', 'field.size': 'Weight', 'field.count': 'Quantity', 'field.decor': 'Decor',
    'field.inscription': 'Inscription', 'field.receive': 'Pickup or delivery', 'field.when': 'Date and time', 'field.comment': 'Comment',
    'order.title': 'Put your order together', 'order.inscriptionHint': 'For example: “Happy birthday, Marta!” Leave it empty if you don’t need one.',
    'order.commentHint': 'Allergies, colours, party theme. You can send a reference photo in the chat.',
    'order.pickup': 'Pickup', 'order.delivery': 'Delivery in Durrës', 'order.pickupNote': 'We’ll send the address in the chat.', 'order.deliveryNote': 'We’ll agree on the address and cost in the chat.',
    'order.date': 'Date', 'order.time': 'Time', 'order.lead': 'Please order at least one day ahead.',
    'order.next': 'Next', 'order.back': 'Back', 'order.done': 'To the summary', 'order.step': 'Step {n} of {total}',
    'summary.title': 'Your order', 'summary.empty': 'Choose an item and your order will appear here.', 'summary.missing': 'Still to choose: {list}',
    'summary.estimate': 'Estimate', 'summary.final': 'Oksana will confirm the final price.', 'summary.decorExtra': 'Decor is charged separately.',
    'summary.telegram': 'Send on Telegram', 'summary.whatsapp': 'Send on WhatsApp', 'summary.copy': 'Copy the text', 'summary.copied': 'Copied',
    'summary.copyFailed': 'Copying failed. Select the text below by hand.', 'summary.ready': 'A chat with Oksana will open with the text ready.', 'summary.reset': 'Start over',
    'contacts.title': 'Contacts', 'contacts.city': 'City: {city}', 'contacts.pickup': 'Pickup or delivery within the city. We’ll send the exact address in the chat.',
    'footer.version': 'Version {v}',
    'font.sample': 'Cake', 'font.head': 'headings', 'font.text': 'text', 'font.names': 'filling names', 'font.buttons': 'buttons', 'font.prices': 'prices', 'font.notes': 'handwritten notes', 'font.board': 'display board', 'font.receipt': 'order receipt',
    'msg.hello': 'Hello! I’d like to order from Ksiutortik:', 'msg.lang': 'Мова клієнта: англійська',
  },
  sq: {
    brand: 'Ksiutortik',
    'shell.designs': 'Variantet e dizajnit', 'shell.all': 'Të gjitha dizajnet', 'shell.allShort': 'Të gjitha', 'shell.hide': 'Fshih skedat', 'shell.show': 'Shfaq skedat', 'shell.lang': 'Gjuha',
    'shell.draftLang': 'Përkthimi shqip është ende draft.', 'shell.loading': 'Po ngarkohet dizajni', 'shell.failed': 'Dizajni nuk u ngarkua. Kontrolloni internetin dhe rifreskoni faqen.',
    'nav.menu': 'Menuja', 'nav.fillings': 'Mbushjet', 'nav.decor': 'Dekori', 'nav.order': 'Porosit', 'nav.contacts': 'Kontakte',
    'menu.title': 'Çfarë pjekim', 'menu.choose': 'Porosit',
    'fillings.title': 'Mbushjet e tortës pandispanjë', 'fillings.search': 'Gjej një mbushje', 'fillings.all': 'Të gjitha',
    'fillings.none': 'Nuk ka mbushje të tillë. Provoni një fjalë tjetër ose hiqni filtrin.', 'fillings.reset': 'Shfaq të gjitha',
    'fillings.order': 'Porosit me këtë mbushje', 'fillings.count': 'U gjetën: {n}', 'fillings.close': 'Mbyll', 'fillings.next': 'Tjetra', 'fillings.prev': 'E mëparshmja',
    'tag.choco': 'Çokollatë', 'tag.berry': 'Fruta pylli', 'tag.fruit': 'Fruta', 'tag.citrus': 'Agrume', 'tag.nuts': 'Arra', 'tag.coffee': 'Kafe dhe karamel',
    'decor.title': 'Dekori', 'decor.free': 'falas', 'decor.extra': 'me pagesë shtesë',
    'price.ask': 'pyesni për çmimin', 'price.perKg': '{p} për kg', 'price.from': 'nga {p}',
    'unit.kg': '{n} kg', 'unit.pcs': '{n} copë', 'unit.fromKg': 'nga {n} kg',
    'step.category': 'Çfarë dëshironi?', 'step.variant': 'Cili lloj?', 'step.filling': 'Cila mbushje?', 'step.size': 'Sa?', 'step.decor': 'Cili dekor?',
    'step.inscription': 'Do të ketë mbishkrim?', 'step.receive': 'Si do ta merrni?', 'step.when': 'Për kur?', 'step.comment': 'Diçka për të shtuar?',
    'field.category': 'Produkti', 'field.variant': 'Lloji', 'field.filling': 'Mbushja', 'field.size': 'Pesha', 'field.count': 'Sasia', 'field.decor': 'Dekori',
    'field.inscription': 'Mbishkrimi', 'field.receive': 'Marrja', 'field.when': 'Data dhe ora', 'field.comment': 'Koment',
    'order.title': 'Krijoni porosinë tuaj', 'order.inscriptionHint': 'Për shembull: “Gëzuar ditëlindjen, Marta!” Lëreni bosh nëse nuk ju duhet.',
    'order.commentHint': 'Alergji, ngjyra, tema e festës. Foton shembull mund ta dërgoni në bisedë.',
    'order.pickup': 'E marr vetë', 'order.delivery': 'Dërgesë në Durrës', 'order.pickupNote': 'Adresën do ta dërgojmë në bisedë.', 'order.deliveryNote': 'Adresën dhe koston i caktojmë në bisedë.',
    'order.date': 'Data', 'order.time': 'Ora', 'order.lead': 'Porositni të paktën një ditë përpara.',
    'order.next': 'Tjetra', 'order.back': 'Kthehu', 'order.done': 'Te përmbledhja', 'order.step': 'Hapi {n} nga {total}',
    'summary.title': 'Porosia juaj', 'summary.empty': 'Zgjidhni një produkt dhe porosia do të shfaqet këtu.', 'summary.missing': 'Zgjidhni ende: {list}',
    'summary.estimate': 'Përafërsisht', 'summary.final': 'Çmimin përfundimtar e konfirmon Oksana.', 'summary.decorExtra': 'Dekori llogaritet veçmas.',
    'summary.telegram': 'Dërgo në Telegram', 'summary.whatsapp': 'Dërgo në WhatsApp', 'summary.copy': 'Kopjo tekstin', 'summary.copied': 'U kopjua',
    'summary.copyFailed': 'Kopjimi dështoi. Zgjidhni tekstin më poshtë me dorë.', 'summary.ready': 'Do të hapet biseda me Oksanën me tekstin gati.', 'summary.reset': 'Fillo nga e para',
    'contacts.title': 'Kontakte', 'contacts.city': 'Qyteti: {city}', 'contacts.pickup': 'Marrje vetë ose dërgesë brenda qytetit. Adresën e saktë e dërgojmë në bisedë.',
    'footer.version': 'Versioni {v}',
    'font.sample': 'Tortë', 'font.head': 'titujt', 'font.text': 'teksti', 'font.names': 'emrat e mbushjeve', 'font.buttons': 'butonat', 'font.prices': 'çmimet', 'font.notes': 'shënimet me dorë', 'font.board': 'tabela', 'font.receipt': 'fatura e porosisë',
    'msg.hello': 'Përshëndetje! Dua të porosis te Ksiutortik:', 'msg.lang': 'Мова клієнта: албанська',
  },
};

export function translate(lang, key, params) {
  const s = strings[lang]?.[key] ?? strings.uk[key];
  if (s === undefined) throw new Error(`Немає тексту «${key}»`);
  return params ? s.replace(/\{(\w+)\}/g, (_, k) => params[k] ?? '') : s;
}

/** Текст із каталогу потрібною мовою. */
export const localize = (text, lang) => (text ? text[lang] ?? text.en ?? text.uk : '');

export function formatNumber(n, lang) {
  return String(n).replace('.', lang === 'en' ? '.' : ',');
}
export function formatMoney(n, lang) {
  return `${String(n).replace(/\B(?=(\d{3})+$)/g, lang === 'en' ? ',' : '\u00a0')}\u00a0ALL`;
}
