// Дизайни у вкладках. Код, стилі й шрифти кожного вантажаться лише тоді, коли його відкрили.
//   colors — кружечки на вкладці; bar — кольори самої панелі вкладок під цей дизайн.
//   fonts — шрифти макета та де кожен стоїть; їх видно внизу сторінки під версією (VersionNote).
// Порядок у списку — це порядок і номери вкладок; перший дизайн відкривається за замовчуванням.
export const designs = [
  {
    id: 'showcase', name: { uk: 'М’ятна вітрина', en: 'Mint shop window', sq: 'Vitrina mente' },
    colors: ['#8bd6ba', '#0c4a41', '#cf1f3e'], bar: { bg: '#07332d', fg: '#eafff6', accent: '#ffd98a' },
    fonts: { Kurale: ['head'], Manrope: ['text'] },
    load: () => import('./showcase/index.jsx'),
  },
  {
    id: 'gold', name: { uk: 'Чорне золото', en: 'Black gold', sq: 'Ari i zi' },
    colors: ['#0b0b10', '#e8b21e', '#d3d3d5'], bar: { bg: '#0b0b10', fg: '#ffffff', accent: '#e8b21e' },
    fonts: { Lobster: ['head'], 'Golos Text': ['text'] },
    load: () => import('./gold/index.jsx'),
  },
  {
    id: 'detective', name: { uk: 'Хто з’їв торт?', en: 'Who ate the cake?', sq: 'Kush e hëngri tortën?' },
    colors: ['#b27c46', '#d1172c', '#f4efe1'], bar: { bg: '#11181d', fg: '#ffffff', accent: '#ff5a66' },
    fonts: { Oswald: ['head', 'buttons'], 'Anonymous Pro': ['text'], Caveat: ['names', 'notes'] },
    load: () => import('./detective/index.jsx'),
  },
  {
    id: 'vinyl', name: { uk: 'Платівки', en: 'Vinyl shop', sq: 'Disqe vinili' },
    colors: ['#f0541e', '#f5b02e', '#0d5f5c'], bar: { bg: '#3a1a10', fg: '#fff0d8', accent: '#f5b02e' },
    fonts: { 'Prosto One': ['head'], Mulish: ['text', 'names'] },
    load: () => import('./vinyl/index.jsx'),
  },
  {
    id: 'durres', name: { uk: 'Листівка з Дурреса', en: 'Postcard from Durrës', sq: 'Kartolinë nga Durrësi' },
    colors: ['#0097ad', '#ff5b45', '#ffcf3f'], bar: { bg: '#0b1440', fg: '#ffffff', accent: '#ffcf3f' },
    fonts: { 'Sofia Sans Extra Condensed': ['head', 'names', 'buttons'], Literata: ['text'] },
    load: () => import('./durres/index.jsx'),
  },
  {
    id: 'paper', name: { uk: 'Паперові вирізки', en: 'Paper cut-outs', sq: 'Prerje letre' },
    colors: ['#ff5a3c', '#1f3fd6', '#ffb000'], bar: { bg: '#14123a', fg: '#ffffff', accent: '#ff9ec4' },
    fonts: { 'Shantell Sans': ['head', 'names', 'buttons'], Commissioner: ['text'] },
    load: () => import('./paper/index.jsx'),
  },
  {
    id: 'blueberry', name: { uk: 'Чорничний розріз', en: 'Blueberry slice', sq: 'Prerja boronicë' },
    colors: ['#2a1458', '#a98be0', '#c2297b'], bar: { bg: '#1c0d3f', fg: '#efe6ff', accent: '#f3c969' },
    fonts: { 'Dela Gothic One': ['head'], Onest: ['text'] },
    load: () => import('./blueberry/index.jsx'),
  },
  {
    id: 'velvet', name: { uk: 'Оксамитова ніч', en: 'Velvet night', sq: 'Nata e kadifes' },
    colors: ['#2a0f3f', '#8b36bd', '#ffcf7d'], bar: { bg: '#150720', fg: '#f1e2ff', accent: '#ffcf7d' },
    fonts: { 'Yeseva One': ['head', 'names'], Commissioner: ['text'] },
    load: () => import('./velvet/index.jsx'),
  },
  {
    id: 'embroidery', name: { uk: 'М’ятна вишиванка', en: 'Mint embroidery', sq: 'Qëndisma mente' },
    colors: ['#cdeee0', '#0c5a4b', '#c81e5a'], bar: { bg: '#0c5a4b', fg: '#ffffff', accent: '#ff9dc0' },
    fonts: { Handjet: ['head'], 'Alegreya Sans': ['text'] },
    load: () => import('./embroidery/index.jsx'),
  },
  {
    id: 'glaze', name: { uk: 'Глазур', en: 'Glaze', sq: 'Glazurë' },
    colors: ['#5a28dd', '#cdbaff', '#a9f5d8'], bar: { bg: '#2a0f66', fg: '#ffffff', accent: '#a9f5d8' },
    fonts: { Unbounded: ['head'], Nunito: ['text'] },
    load: () => import('./glaze/index.jsx'),
  },
  {
    id: 'toy', name: { uk: 'Іграшковий торт', en: 'Toy cake', sq: 'Torta lodër' },
    colors: ['#8fe8c6', '#6b3fd4', '#ffd23f'], bar: { bg: '#2c1a57', fg: '#ffffff', accent: '#ffd23f' },
    fonts: { 'Montserrat Alternates': ['head'], Geologica: ['text'] },
    load: () => import('./toy/index.jsx'),
  },
  {
    id: 'popart', name: { uk: 'Лимонний поп-арт', en: 'Lemon pop art', sq: 'Pop art limoni' },
    colors: ['#ffe600', '#e4002b', '#00b3f0'], bar: { bg: '#000000', fg: '#ffffff', accent: '#ffe600' },
    fonts: { 'Rubik Mono One': ['head'], 'Balsamiq Sans': ['text'] },
    load: () => import('./popart/index.jsx'),
  },
  {
    id: 'metro', name: { uk: 'Метро смаків', en: 'Flavour metro', sq: 'Metroja e shijeve' },
    colors: ['#ffd200', '#e4003a', '#0072ce'], bar: { bg: '#111111', fg: '#ffffff', accent: '#ffd200' },
    fonts: { 'Wix Madefor Display': ['head', 'text'], Tiny5: ['board'] },
    load: () => import('./metro/index.jsx'),
  },
  {
    id: 'retro', name: { uk: 'Ксютортик 95', en: 'Ksiutortik 95', sq: 'Ksiutortik 95' },
    colors: ['#007a7a', '#c3c3c3', '#000080'], bar: { bg: '#000080', fg: '#ffffff', accent: '#ffd96a' },
    fonts: { 'Press Start 2P': ['head'], Arimo: ['text'], 'Courier New': ['receipt'] },
    load: () => import('./retro/index.jsx'),
  },
  {
    id: 'mosaic', name: { uk: 'Мозаїка Дурреса', en: 'Durrës mosaic', sq: 'Mozaiku i Durrësit' },
    colors: ['#20272d', '#dba03c', '#a63d22'], bar: { bg: '#20272d', fg: '#f0e7d4', accent: '#dba03c' },
    fonts: { Forum: ['head', 'names', 'buttons'], Spectral: ['text'] },
    load: () => import('./mosaic/index.jsx'),
  },
  {
    id: 'glass', name: { uk: 'Вітраж', en: 'Stained glass', sq: 'Vitrazh' },
    colors: ['#1c4fd6', '#d4143c', '#ffc52e'], bar: { bg: '#171b30', fg: '#f2f4fb', accent: '#ffc52e' },
    fonts: { Philosopher: ['head', 'names', 'buttons'], Alegreya: ['text'] },
    load: () => import('./glass/index.jsx'),
  },
  {
    id: 'city', name: { uk: 'Тортоград', en: 'Cake City', sq: 'Qyteti i tortave' },
    colors: ['#8ed468', '#ffd23f', '#0f55c8'], bar: { bg: '#1b1f5a', fg: '#ffffff', accent: '#ffd23f' },
    fonts: { 'M PLUS Rounded 1c': ['head', 'text'] },
    load: () => import('./city/index.jsx'),
  },
  {
    id: 'manual', name: { uk: 'Інструкція', en: 'Flat-pack manual', sq: 'Udhëzues montimi' },
    colors: ['#111111', '#ffffff', '#8a8a8a'], bar: { bg: '#ffffff', fg: '#111111', accent: '#111111' },
    fonts: { Rubik: ['head', 'text'] },
    load: () => import('./manual/index.jsx'),
  },
  {
    id: 'garden', name: { uk: 'Город тортів', en: 'Cake garden', sq: 'Kopshti i tortave' },
    colors: ['#ffcb1f', '#3aa52f', '#e5262c'], bar: { bg: '#43230f', fg: '#ffffff', accent: '#ffcb1f' },
    fonts: { Vollkorn: ['head', 'text'], 'Amatic SC': ['prices', 'notes'] },
    load: () => import('./garden/index.jsx'),
  },
  {
    id: 'xray', name: { uk: 'Рентген', en: 'X-ray room', sq: 'Rreze X' },
    colors: ['#04101d', '#4c93c4', '#d9141e'], bar: { bg: '#0a1622', fg: '#ffffff', accent: '#8fdcff' },
    fonts: { 'IBM Plex Sans': ['head', 'text'], 'IBM Plex Mono': ['names', 'prices'] },
    load: () => import('./xray/index.jsx'),
  },
];
