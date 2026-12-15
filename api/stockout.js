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

// type = 'arrival' → 到貨通知（綠色標籤）；預設為缺貨通知
const KIND = {
  stockout: { title: '缺貨通知', badge: '缺貨', color: '#C8694A', head: n => `康園官網目前缺貨品項（共 ${n} 項）`, foot: '以上品項到貨後將另行通知 · 如需替代品請洽詢' },
  arrival:  { title: '到貨通知', badge: '到貨', color: '#3F8F5A', head: n => `康園官網今日到貨品項（共 ${n} 項）`, foot: '以上品項已恢復供應 · 歡迎訂購' }
};

export function buildTree(items, date, logoUrl, type) {
  const K = KIND[type] || KIND.stockout;
  const rows = items.map(name => h('div', {
    display: 'flex', alignItems: 'center', height: 168, marginBottom: 22, padding: '0 44px 0 36px',
    background: C.card, borderRadius: 32, border: `2px solid ${C.line}`
  }, [
    h('div', { width: 12, height: 100, borderRadius: 6, background: K.color, marginRight: 42 }, ''),
    h('div', { flex: 1, fontFamily: /^[\x00-\x7F]+$/.test(name) ? 'Serif' : 'Sans', fontWeight: 700, fontSize: 88, color: C.ink }, name),
    h('div', { display: 'flex', alignItems: 'center', justifyContent: 'center', width: 196, height: 92, borderRadius: 46,
      background: K.color, color: '#FFFFFF', fontFamily: 'Sans', fontWeight: 700, fontSize: 48, letterSpacing: 4 }, K.badge)
  ]));

  const goldText = (txt, style) => h('div', {
    display: 'flex', backgroundImage: 'linear-gradient(180deg, #F3DCA2 0%, #E7CF8C 40%, #B8923A 100%)',
    backgroundClip: 'text', color: 'transparent', ...style
  }, txt);

  return h('div', { display: 'flex', flexDirection: 'column', width: W, height: '100%', background: C.bg, padding: '50px 50px 40px' }, [
    // 標題區
    h('div', { display: 'flex', flexDirection: 'column', alignItems: 'center', borderRadius: 52, padding: '46px 40px 50px',
      backgroundImage: `linear-gradient(135deg, ${C.green1} 0%, #2C4D3E 55%, ${C.green2} 100%)` }, [
      h('div', { display: 'flex', alignItems: 'center' }, [
        h('div', { width: 72, height: 2, background: '#C9A55A' }, ''),
        h('div', { width: 14, height: 14, background: C.gold, transform: 'rotate(45deg)', margin: '0 16px' }, ''),
        goldText('彥彬・試算系統', { fontFamily: 'Serif', fontWeight: 700, fontSize: 38, letterSpacing: 6 }),
        h('div', { width: 14, height: 14, background: C.gold, transform: 'rotate(45deg)', margin: '0 16px' }, ''),
        h('div', { width: 72, height: 2, background: '#C9A55A' }, '')
      ]),
      h('div', { display: 'flex', alignItems: 'center', marginTop: 22 }, [
        { type: 'img', props: { src: logoUrl, width: 200, height: 200, style: { marginRight: 44 } } },
        h('div', { display: 'flex', flexDirection: 'column', alignItems: 'center' }, [
          goldText(K.title, { fontFamily: 'Serif', fontWeight: 700, fontSize: 116, letterSpacing: 16, lineHeight: 1.15 }),
          h('div', { display: 'flex', fontFamily: 'Sans', fontWeight: 400, fontSize: 46, color: '#F7F3EA', letterSpacing: 4, marginTop: 10 }, date)
        ])
      ])
    ]),
    // 清單
    h('div', { display: 'flex', fontFamily: 'Sans', fontWeight: 700, fontSize: 42, color: C.accent, margin: '40px 0 26px 4px' },
      K.head(items.length)),
    h('div', { display: 'flex', flexDirection: 'column' }, rows),
    // 頁尾
    h('div', { display: 'flex', height: 2, background: C.line, margin: '26px 0 30px' }, ''),
    h('div', { display: 'flex', justifyContent: 'center', fontFamily: 'Sans', fontWeight: 400, fontSize: 38, color: C.muted }, K.foot)
  ]);
}

export function heightFor(n) { return 50 + 420 + 140 + n * 190 + 56 + 46 + 40; }

export default async function handler(req) {
  const { searchParams, origin } = new URL(req.url);
  const items = String(searchParams.get('items') || '').split(',').map(s => s.trim()).filter(Boolean).slice(0, 30);
  const date = String(searchParams.get('date') || '').slice(0, 30);
  const type = searchParams.get('type') === 'arrival' ? 'arrival' : 'stockout';
  const allText = '彥彬・試算系統缺貨通知康園官網目前今日品項（共項）以上到後將另行如需替代請洽詢已恢復供應歡迎訂購微米團隊0123456789/()（）·,' + items.join('') + date;
  const [sans400, sans700, serif700] = await Promise.all([
    loadFont('Noto Sans TC', 400, allText),
    loadFont('Noto Sans TC', 700, allText),
    loadFont('Noto Serif TC', 700, allText)
  ]);
  return new ImageResponse(buildTree(items, date, origin + '/yb_logo.png', type), {
    width: W, height: heightFor(items.length),
    fonts: [
      { name: 'Sans', data: sans400, weight: 400, style: 'normal' },
      { name: 'Sans', data: sans700, weight: 700, style: 'normal' },
      { name: 'Serif', data: serif700, weight: 700, style: 'normal' }
    ],
    headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=86400' }
  });
}
