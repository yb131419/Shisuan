// 缺貨通知圖片（PNG）產生器：/api/stockout?items=205,260,706&date=2026/12/07（一）
// LINE 每日回報直接附上這張圖片，點圖片 → 右下角下載，就能存到手機相簿（不用另外開網頁）
import { ImageResponse } from '@vercel/og';

export const config = { runtime: 'edge' };

const W = 1080;
const C = {
  bg: '#F6F1E7', card: '#FFFFFF', line: '#E6DECB', ink: '#14261B', muted: '#5B6B5F',
  green1: '#1B2F24', green2: '#3F6B5C', gold: '#E7CF8C', gold2: '#B8923A', red: '#C8694A', accent: '#3F6B5C'
};

// 從 Google Fonts 只下載用到的字（text 參數做子集），回傳 TTF
async function loadFont(family, weight, text) {
  const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}&text=${encodeURIComponent(text)}`;
  const css = await (await fetch(url)).text();
  const m = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/);
  if (!m) throw new Error('font not found: ' + family);
  return await (await fetch(m[1])).arrayBuffer();
}

const h = (type, style, children) => ({ type, props: { style, children } });

export function buildTree(items, date, logoUrl) {
  const rows = items.map(name => h('div', {
    display: 'flex', alignItems: 'center', height: 132, marginBottom: 20, padding: '0 40px 0 28px',
    background: C.card, borderRadius: 28, border: `2px solid ${C.line}`
  }, [
    h('div', { width: 10, height: 76, borderRadius: 5, background: C.red, marginRight: 36 }, ''),
    h('div', { flex: 1, fontFamily: /^[\x00-\x7F]+$/.test(name) ? 'Serif' : 'Sans', fontWeight: 700, fontSize: 64, color: C.ink }, name),
    h('div', { display: 'flex', alignItems: 'center', justifyContent: 'center', width: 150, height: 70, borderRadius: 35,
      background: C.red, color: '#FFFFFF', fontFamily: 'Sans', fontWeight: 700, fontSize: 36, letterSpacing: 4 }, '缺貨')
  ]));

  const goldText = (txt, style) => h('div', {
    display: 'flex', backgroundImage: 'linear-gradient(180deg, #F3DCA2 0%, #E7CF8C 40%, #B8923A 100%)',
    backgroundClip: 'text', color: 'transparent', ...style
  }, txt);

  return h('div', { display: 'flex', flexDirection: 'column', width: W, height: '100%', background: C.bg, padding: '50px 50px 40px' }, [
    // 標題區
    h('div', { display: 'flex', flexDirection: 'column', alignItems: 'center', borderRadius: 48, padding: '40px 40px 44px',
      backgroundImage: `linear-gradient(135deg, ${C.green1} 0%, #2C4D3E 55%, ${C.green2} 100%)` }, [
      h('div', { display: 'flex', alignItems: 'center' }, [
        h('div', { width: 64, height: 2, background: '#C9A55A' }, ''),
        h('div', { width: 12, height: 12, background: C.gold, transform: 'rotate(45deg)', margin: '0 14px' }, ''),
        goldText('彥彬・試算系統', { fontFamily: 'Serif', fontWeight: 700, fontSize: 30, letterSpacing: 6 }),
        h('div', { width: 12, height: 12, background: C.gold, transform: 'rotate(45deg)', margin: '0 14px' }, ''),
        h('div', { width: 64, height: 2, background: '#C9A55A' }, '')
      ]),
      h('div', { display: 'flex', alignItems: 'center', marginTop: 18 }, [
        { type: 'img', props: { src: logoUrl, width: 180, height: 180, style: { marginRight: 40 } } },
        h('div', { display: 'flex', flexDirection: 'column', alignItems: 'center' }, [
          goldText('缺貨通知', { fontFamily: 'Serif', fontWeight: 700, fontSize: 96, letterSpacing: 16, lineHeight: 1.15 }),
          h('div', { display: 'flex', fontFamily: 'Sans', fontWeight: 400, fontSize: 38, color: '#F7F3EA', letterSpacing: 4, marginTop: 8 }, date)
        ])
      ])
    ]),
    // 清單
    h('div', { display: 'flex', fontFamily: 'Sans', fontWeight: 700, fontSize: 34, color: C.accent, margin: '34px 0 22px 4px' },
      `康園官網目前缺貨品項（共 ${items.length} 項）`),
    h('div', { display: 'flex', flexDirection: 'column' }, rows),
    // 頁尾
    h('div', { display: 'flex', height: 2, background: C.line, margin: '24px 0 26px' }, ''),
    h('div', { display: 'flex', justifyContent: 'center', fontFamily: 'Sans', fontWeight: 400, fontSize: 30, color: C.muted }, '以上品項到貨後將另行通知 · 如需替代品請洽詢'),
    h('div', { display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 22 }, [
      h('div', { width: 92, height: 2, background: '#C9A55A' }, ''),
      h('div', { width: 12, height: 12, background: '#C9A55A', transform: 'rotate(45deg)', margin: '0 22px' }, ''),
      h('div', { display: 'flex', fontFamily: 'Serif', fontWeight: 700, fontSize: 66, letterSpacing: 10, color: '#9C7424',
        textShadow: '2px 3px 0 #3E2C0C, 4px 6px 6px rgba(42,30,10,.35)' }, '微米團隊'),
      h('div', { width: 12, height: 12, background: '#C9A55A', transform: 'rotate(45deg)', margin: '0 22px' }, ''),
      h('div', { width: 92, height: 2, background: '#C9A55A' }, '')
    ])
  ]);
}

export function heightFor(n) { return 50 + 372 + 112 + n * 152 + 52 + 40 + 110 - 10; }

export default async function handler(req) {
  const { searchParams, origin } = new URL(req.url);
  const items = String(searchParams.get('items') || '').split(',').map(s => s.trim()).filter(Boolean).slice(0, 30);
  const date = String(searchParams.get('date') || '').slice(0, 30);
  const allText = '彥彬・試算系統缺貨通知康園官網目前品項（共項）以上到後將另行如需替代請洽詢微米團隊0123456789/()（）·,' + items.join('') + date;
  const [sans400, sans700, serif700] = await Promise.all([
    loadFont('Noto Sans TC', 400, allText),
    loadFont('Noto Sans TC', 700, allText),
    loadFont('Noto Serif TC', 700, allText)
  ]);
  return new ImageResponse(buildTree(items, date, origin + '/yb_logo.png'), {
    width: W, height: heightFor(items.length),
    fonts: [
      { name: 'Sans', data: sans400, weight: 400, style: 'normal' },
      { name: 'Sans', data: sans700, weight: 700, style: 'normal' },
      { name: 'Serif', data: serif700, weight: 700, style: 'normal' }
    ],
    headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=86400' }
  });
}
