// Дизайни у вкладках. Код, стилі й шрифти кожного вантажаться лише тоді, коли його відкрили.
//   colors — кружечки на вкладці; bar — кольори самої панелі вкладок під цей дизайн.
export const designs = [
  {
    id: 'blueberry', name: { uk: 'Чорничний розріз', en: 'Blueberry slice', sq: 'Prerja boronicë' },
    colors: ['#2a1458', '#a98be0', '#c2297b'], bar: { bg: '#1c0d3f', fg: '#efe6ff', accent: '#f3c969' },
    load: () => import('./blueberry/index.jsx'),
  },
];
