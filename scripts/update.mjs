// KBO 공식 홈페이지에서 키움 경기 결과와 팀 순위를 가져와 data/*.json 으로 저장
// 사용: node scripts/update.mjs  (SEASON 환경변수로 시즌 변경 가능)
import { readFile, writeFile } from 'node:fs/promises';

const SEASON = +(process.env.SEASON || 2027);
const TEAM = '키움', TEAM_ID = 'WO';
const BASE = 'https://www.koreabaseball.com';
const UA = { 'User-Agent': 'Mozilla/5.0 (family schedule app)' };
const out = p => new URL('../data/' + p, import.meta.url);
const strip = s => String(s ?? '').replace(/<[^>]+>/g, '|').split('|').map(x => x.trim()).filter(Boolean);
const nowIso = () => new Date().toISOString();
// 내용이 바뀌었을 때만 저장 (불필요한 커밋 방지)
async function save(file, data, key) {
  const prev = JSON.parse(await readFile(out(file), 'utf8').catch(() => '{}'));
  if (JSON.stringify(prev[key]) === JSON.stringify(data[key]) && prev.season === data.season) { console.log(file, '변경 없음'); return; }
  await writeFile(out(file), JSON.stringify(data, null, 1) + '\n');
}

async function fetchMonth(month) {
  const body = new URLSearchParams({ leId: '1', srIdList: '0', seasonId: String(SEASON), gameMonth: String(month).padStart(2, '0'), teamId: TEAM_ID });
  const r = await fetch(`${BASE}/ws/Schedule.asmx/GetScheduleList`, {
    method: 'POST', body,
    headers: { ...UA, 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', Referer: `${BASE}/Schedule/Schedule.aspx` },
  });
  if (!r.ok) throw new Error(`schedule ${month}: HTTP ${r.status}`);
  const text = (await r.text()).replace(/^\uFEFF/, '');
  if (!text.trimStart().startsWith('{')) return null; // 아직 공개되지 않은 시즌 → 에러 페이지
  return JSON.parse(text).rows || [];
}

function parseRows(rows) {
  const games = [];
  let day = null;
  for (const { row } of rows) {
    if (!row?.length) continue;
    const dayCell = row.find(c => c.Class === 'day');
    if (dayCell) day = dayCell.Text.match(/(\d{2})\.(\d{2})/);
    const play = row.find(c => c.Class === 'play');
    if (!day || !play) continue;
    const t = strip(play.Text);
    const away = t[0], home = t[t.length - 1];
    if (away !== TEAM && home !== TEAM) continue;
    const scores = t.slice(1, -1).filter(x => x !== 'vs');
    const note = strip(row[row.length - 1].Text).join(' ');
    const venue = strip(row[row.length - 2].Text).join(' ');
    const time = strip(row.find(c => c.Class === 'time')?.Text)[0] || null;
    const isHome = home === TEAM;
    const g = { date: `${SEASON}-${day[1]}-${day[2]}`, opp: isHome ? away : home, home: isHome, venue, time, status: 'scheduled' };
    if (note.includes('취소')) { g.status = 'canceled'; g.reason = note; }
    else if (scores.length === 2) {
      const [a, h] = scores.map(Number);
      g.status = 'final'; g.our = isHome ? h : a; g.their = isHome ? a : h;
    }
    if (note && note !== '-' && !g.reason) g.note = note;
    games.push(g);
  }
  // 더블헤더 표시
  const seen = {};
  for (const g of games) { const k = g.date + g.opp; seen[k] = (seen[k] || 0) + 1; if (seen[k] > 1) g.dh = seen[k]; }
  return games;
}

// 오늘·내일 경기의 선발투수 (KBO는 전날 경기 후 다음 날 선발을 발표)
const kstDate = (plusDays = 0) => new Date(Date.now() + 9 * 3600e3 + plusDays * 86400e3).toISOString().slice(0, 10);
async function fetchStarters(date) {
  const body = new URLSearchParams({ leId: '1', srId: '0,1,3,4,5,6,7,8,9', date: date.replaceAll('-', '') });
  const r = await fetch(`${BASE}/ws/Main.asmx/GetKboGameList`, {
    method: 'POST', body,
    headers: { ...UA, 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', Referer: `${BASE}/` },
  });
  if (!r.ok) throw new Error(`starters ${date}: HTTP ${r.status}`);
  const text = (await r.text()).replace(/^\uFEFF/, '');
  if (!text.trimStart().startsWith('{')) return [];
  return (JSON.parse(text).game || []).filter(g => g.AWAY_ID === TEAM_ID || g.HOME_ID === TEAM_ID).map(g => {
    const home = g.HOME_ID === TEAM_ID, nm = x => String(x ?? '').trim() || null;
    const away = nm(g.T_PIT_P_NM), homeP = nm(g.B_PIT_P_NM);
    return { dh: +String(g.G_ID).slice(-1) || 0, our: home ? homeP : away, their: home ? away : homeP };
  });
}
async function addStarters(games, prevGames) {
  const k = g => `${g.date}|${g.opp}|${g.dh || 1}`;
  const prev = new Map((prevGames || []).filter(g => g.sp).map(g => [k(g), g.sp]));
  for (const g of games) if (prev.has(k(g))) g.sp = prev.get(k(g));
  for (const date of process.env.SP_DATES?.split(',') || [kstDate(0), kstDate(1)]) {
    const mine = games.filter(g => g.date === date && g.status !== 'canceled');
    if (!mine.length) continue;
    try {
      const list = await fetchStarters(date);
      for (const g of mine) {
        const m = list.find(x => x.dh === (g.dh || 0)) || (mine.length === 1 ? list[0] : null) || list[(g.dh || 1) - 1];
        if (m && (m.our || m.their)) { g.sp = { our: m.our, their: m.their }; console.log(`starters ${date} vs ${g.opp}: ${m.our} / ${m.their}`); }
      }
    } catch (e) { console.error('starters failed:', e.message); }
  }
}

async function updateResults() {
  const all = [];
  let published = false;
  for (let m = 3; m <= 10; m++) {
    const rows = await fetchMonth(m);
    if (rows === null) continue;
    published = true;
    all.push(...parseRows(rows));
  }
  const prev = JSON.parse(await readFile(out('results.json'), 'utf8').catch(() => '{}'));
  if (published) await addStarters(all, prev.games);
  const data = { season: SEASON, updatedAt: nowIso(), published, source: 'KBO 공식 홈페이지', games: published ? all : prev.games || [] };
  await save('results.json', data, 'games');
  const f = all.filter(g => g.status === 'final');
  console.log(`results: ${published ? '' : '(시즌 일정 미공개) '}${all.length}경기, 종료 ${f.length}, 취소 ${all.filter(g => g.status === 'canceled').length}`);
}

async function updateStandings() {
  const r = await fetch(`${BASE}/Record/TeamRank/TeamRankDaily.aspx`, { headers: UA });
  if (!r.ok) throw new Error('standings HTTP ' + r.status);
  const html = await r.text();
  const date = html.match(/lblSearchDateTitle">(\d{4})\.(\d{2})\.(\d{2})/);
  const table = html.match(/<table[^>]*tData[^>]*>([\s\S]*?)<\/table>/)?.[1];
  if (!table) throw new Error('standings table not found');
  const cells = tr => [...tr.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(m => strip(m[1]).join(' '));
  const rows = [...table.matchAll(/<tr[\s\S]*?<\/tr>/g)].map(m => cells(m[0])).filter(c => c.length >= 10)
    .map(c => ({ rank: +c[0], team: c[1], g: +c[2], w: +c[3], l: +c[4], d: +c[5], pct: c[6], gb: c[7], last10: c[8], streak: c[9], homeRec: c[10], awayRec: c[11] }));
  if (rows.length < 10) throw new Error('standings parse failed: ' + rows.length);
  const data = { season: date ? +date[1] : SEASON, date: date ? `${date[1]}-${date[2]}-${date[3]}` : null, updatedAt: nowIso(), source: 'KBO 공식 홈페이지', rows };
  await save('standings.json', data, 'rows');
  console.log(`standings: ${data.date} ${rows.map(r => r.rank + r.team).join(' ')}`);
}

let failed = 0;
for (const job of [updateResults, updateStandings]) {
  try { await job(); } catch (e) { failed++; console.error(job.name, 'failed:', e.message); }
}
process.exit(failed === 2 ? 1 : 0);
