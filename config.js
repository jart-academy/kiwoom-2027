// 가족 공유 설정 (README의 "Firebase 연결" 참고)
// FIREBASE_CONFIG 가 null 이면 각 기기에만 저장됩니다.
// 이 값들은 비밀번호가 아니라 "어느 Firebase 프로젝트인지" 알려주는 주소예요. 보안은 firestore.rules 와 가족 비밀번호가 지켜요.
export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBbiYw-vPeSCSksVx6ljpWhk3guXqQAmG0',
  authDomain: 'kiwoom-2027.firebaseapp.com',
  projectId: 'kiwoom-2027',
  storageBucket: 'kiwoom-2027.firebasestorage.app',
  messagingSenderId: '331156047439',
  appId: '1:331156047439:web:51ab63adf1e8ff30bc4c3a',
};
// Firebase 콘솔에서 만든 가족 공용 로그인 이메일
export const FAMILY_EMAIL = 'family@heroes2027.app';
export const MEMBERS = ['도윤', '정은', '민혁'];
// 사람별 고유 색 (순서를 바꿔도 색은 유지)
export const MEMBER_COLOR = { 민혁: 0, 정은: 1, 도윤: 2 };
