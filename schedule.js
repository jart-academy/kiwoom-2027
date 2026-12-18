// 2027 KBO 정규시즌 키움 히어로즈 공식 일정 (우선 편성 135경기 + 미편성 9경기)
// 형식: [날짜(MMDD), 상대, H=홈(고척)/A=원정]
export const SEASON = 2027;
export const AWAY_VENUE = {
  KIA: '광주', LG: '잠실', 두산: '잠실', SSG: '문학', NC: '창원',
  롯데: '사직', 한화: '대전', KT: '수원', 삼성: '대구',
};
const rows = `
0320 KIA A,0321 KIA A,0323 LG A,0324 LG A,0325 LG A,0326 삼성 H,0327 삼성 H,0328 삼성 H,0330 두산 H,0331 두산 H,
0401 두산 H,0402 SSG A,0403 SSG A,0404 SSG A,0406 NC H,0407 NC H,0408 NC H,0409 한화 H,0410 한화 H,0411 한화 H,
0413 롯데 A,0414 롯데 A,0415 롯데 A,0416 KT H,0417 KT H,0418 KT H,0420 한화 A,0421 한화 A,0422 한화 A,
0423 두산 A,0424 두산 A,0425 두산 A,0427 롯데 H,0428 롯데 H,0429 롯데 H,0430 NC A,
0501 NC A,0502 NC A,0504 SSG H,0505 SSG H,0506 SSG H,0507 삼성 A,0508 삼성 A,0509 삼성 A,0511 KT A,0512 KT A,0513 KT A,
0514 KIA H,0515 KIA H,0516 KIA H,0518 LG H,0519 LG H,0520 LG H,0521 한화 A,0522 한화 A,0523 한화 A,
0525 두산 A,0526 두산 A,0527 두산 A,0528 KIA H,0529 KIA H,0530 KIA H,
0601 한화 H,0602 한화 H,0603 한화 H,0604 삼성 A,0605 삼성 A,0606 삼성 A,0608 NC H,0609 NC H,0610 NC H,
0611 롯데 H,0612 롯데 H,0613 롯데 H,0615 LG A,0616 LG A,0617 LG A,0618 SSG H,0619 SSG H,0620 SSG H,
0622 KT A,0623 KT A,0624 KT A,0625 롯데 A,0626 롯데 A,0627 롯데 A,0629 삼성 H,0630 삼성 H,
0701 삼성 H,0708 KIA A,0709 KIA A,0710 KIA A,0711 KIA A,0713 NC A,0714 NC A,0715 NC A,0716 두산 H,0717 두산 H,0718 두산 H,
0720 LG H,0721 LG H,0722 LG H,0723 SSG A,0724 SSG A,0725 SSG A,0727 KT H,0728 KT H,0729 KT H,0730 한화 H,0731 한화 H,
0801 한화 H,0803 SSG A,0804 SSG A,0805 SSG A,0806 NC A,0807 NC A,0808 NC A,0810 롯데 H,0811 롯데 H,0812 롯데 H,
0813 두산 H,0814 두산 H,0815 두산 H,0817 삼성 A,0818 삼성 A,0819 삼성 A,0820 KT H,0821 KT H,0822 KT H,
0824 LG A,0825 LG A,0826 LG A,0827 KIA A,0828 KIA A,0829 KIA A`;

export const BASE_GAMES = rows.split(',').map(s => s.trim()).filter(Boolean).map(s => {
  const [md, opp, ha] = s.split(' ');
  const date = `${SEASON}-${md.slice(0, 2)}-${md.slice(2)}`;
  const home = ha === 'H';
  return { key: `${date}|${opp}`, date, opp, home, venue: home ? '고척' : AWAY_VENUE[opp] };
});

// 미편성 9경기 (홈 5, 원정 4) — 날짜 추후 확정
export const TBD_GAMES = [
  ['LG', 'H'], ['SSG', 'H'], ['삼성', 'H'], ['KIA', 'H'], ['NC', 'H'],
  ['두산', 'A'], ['KT', 'A'], ['한화', 'A'], ['롯데', 'A'],
].map(([opp, ha]) => {
  const home = ha === 'H';
  return { key: `tbd|${opp}|${ha}`, date: null, opp, home, venue: home ? '고척' : AWAY_VENUE[opp], tbd: true };
});

export const ALLSTAR_BREAK = ['2027-07-02', '2027-07-07'];
export const TEAMS = ['KIA', 'LG', '두산', 'SSG', 'NC', '롯데', '한화', 'KT', '삼성', '키움'];
