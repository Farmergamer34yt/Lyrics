// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Trigger words and reading help for Korean
// ---------- Korean words that set things off. A longer match wins over a shorter one ----------
var KoreanWords = {
  hearts: "좋아 좋아해 좋아하 설레 설렘 반해 반했 첫사랑 자기야 그대를 그대와 연인 고백 내사랑 마음을 마음이 진심",
  heartbeat: "두근 두근두근 심쿵 심장이 심장소리 심장을 떨려 떨리 맥박",
  flames4: "활활 불타 불태 타올라 타오르 불을 불길 뜨거 뜨겁 열정 태워",
  stars: "별이 별을 별들 별처럼 은하수 우주 반짝 밤하늘 별자리",
  planet: "지구 행성 세계 세상 온세상",
  rain: "빗속 비를 빗물 장마 눈물이 눈물을 울고 울지 울었 울컥 흐느",
  windowrain: "창밖 창문에 비오는 비내리",
  snow: "첫눈 눈이내 눈처럼 추워 얼어 얼음 차가운 차갑 시린 하얗게",
  snowman: "눈사람",
  coins: "돈을 돈이 돈은 돈도 부자 황금 비싼 명품 현금",
  gem: "보석 다이아몬드 다이아 보물 반지 목걸이",
  dance: "춤을춰 흔들 리듬 몸을 들썩 움직여",
  up: "날아 날아올라 날아가 올라 올라가 높이 더높이 뛰어 점프 위로 솟아",
  fall: "떨어져 떨어지 내려와 쓰러 넘어 빠져들 빠져",
  quake: "무너 무너져 흔들려 흔들리 지진",
  bright: "빛이 빛을 빛나 빛나는 눈부셔 눈부신 햇살 햇빛 태양 밝혀 찬란 환하게",
  sunrise: "아침 새벽 해가 일출 동틀 태양이",
  glitch: "미쳤 미치 미칠 위험해 괴물 악당 망가 고장 이상해",
  dream: "꿈을 꿈이 꿈속 꿈꿔 꿈꾸 꿈처럼 환상 상상 몽환 꿈결",
  zzz: "잠들 잠이 졸려 잠못 자장가",
  speed: "달려가 달리 뛰어가 빨리 서둘러 질주 속도 직진",
  explode: "터져 터트려 터질 폭발 빵빵 쾅 폭탄",
  notes: "멜로디 음악 목소리 선율 흥얼 콧노래",
  crowd: "소리질러 손들어 모두 다같이 박수 손뼉 관객 여러분",
  flowers: "꽃이 꽃을 꽃길 꽃처럼 피어나 피어 활짝 봄날 봄바람 봄이",
  petals: "꽃잎 벚꽃잎 흩날 흩날려 흩날리",
  ocean: "바닷가 물결 해변 푸른바다 헤엄 파도를",
  bigwave: "파도가 파도처럼 해일 밀려와",
  crown: "왕이 왕처럼 왕자 여왕처럼 왕좌",
  thunder: "태풍 번쩍 벼락 폭풍우",
  candy: "달콤 초콜릿 솜사탕 디저트 꿀 달달 마카롱",
  angel: "천국 천사처럼",
  time: "시간이 시간을 오늘밤 내일 어제 순간 순간이 매일 하루 영원토록 지금이순간 언젠가",
  clock: "시계 똑딱 초침 째깍 열두시",
  car_reg: "차를 차에 운전 도로 고속도로",
  jet: "여행 떠나 떠나자 날아가는",
  camera: "찰칵 셔터 찍어 화보",
  fireworks: "폭죽 불꽃처럼 축제야",
  heartbreak: "이별 헤어져 헤어지 헤어진 아파 아픈 아프 찢어 깨져 부서 상처를 그리워 보고싶",
  phone: "연락 답장 여보세요 읽씹 카톡 번호 문자를",
  cinema: "드라마 장면 영화처럼 엔딩 예고편",
  board: "잊지 잊어 잊혀 잊을 추억이 기억해 기억나",
  rpg: "게임을 게임처럼 만렙 레벨업 도전 미션",
  pulse: "숨을 숨이 숨쉬 숨막 호흡",
  hush: "비밀 조용 쉿 속삭여 몰래",
  shout: "소리쳐 외쳐 크게 목청 소리를",
  orbit: "빙글 빙빙 돌고 돌아가 어지러",
  gust: "바람이 바람을 바람처럼 바람에 불어와 산들",
  mirror: "거울 거울속 그림자 비친",
  eyes: "눈빛 눈동자 시선 바라봐 바라보 쳐다 눈을 눈이마주 눈맞",
  smile: "미소 웃어 웃는 웃음 웃을 행복 행복해 기뻐 신나",
  lipstick: "입술 립스틱 입맞춤",
  sneakers: "운동화 신발 걸어 걸음 발걸음 발자국 발을 걸어가",
  skyline: "도시 서울 강남 빌딩 거리 홍대 이태원 부산",
  streetlamp: "가로등 골목 밤거리 골목길",
  disco: "파티 클럽 디스코 불금",
  mic: "마이크 무전기",
  drumkit: "드럼 비트 박자",
  guitarsolo: "기타 기타를 일렉",
  pianokeys: "피아노 건반",
  magic: "마법 마술 주문을 주문 신비 마녀",
  puzzle: "퍼즐 조각 맞춰",
  chain: "사슬 족쇄 벗어나 자유 가둬 갇혀 묶여",
  door: "문을 두드려 열어줘 노크",
  portal: "광야 다른세상 차원 문너머 저너머 평행",
  bullets: "총알 빵야 방아쇠 겨눠",
  slash: "칼날 베어 칼을",
  snake: "독사 뱀이 뱀처럼 독을 유혹",
  dragon: "용이 용처럼 불사조",
  wolf: "늑대 늑대가",
  paws: "고양이 강아지 멍멍 야옹 냥이",
  leaves: "낙엽 가을 단풍",
  river: "강물 한강 강가 흘러 흘러가",
  mountain: "산을 산이 산꼭대기 정상 정상에",
  fireflies: "반딧불",
  rainbow: "무지개",
  balloon: "풍선 두둥실",
  cake: "생일 케이크 생일축하",
  icecream: "아이스크림 빙수 시원",
  fruit: "과일 딸기 레몬 복숭아 체리 사과 수박 청포도",
  coffee: "커피 카페인",
  doves: "새처럼 새들 비둘기",
  paperplane: "종이비행기",
  bicycle: "자전거",
  campfire: "모닥불 캠핑",
  cupid: "큐피드 화살 화살을",
  target: "목표 겨냥 명중",
  flag: "깃발 승리 이겨 파이팅 화이팅 hwaiting",
  trophy: "일등 우승 대상 트로피 최고 챔피언 daebak 대박",
  mask: "가면 마스크 숨겨",
  shades: "선글라스 멋져 멋진 멋있",
  silk: "부드러 살며시 포근 감싸 안아줘 안아",
  skull: "해골 좀비",
  storm: "폭우 먹구름 비바람",
  constel: "운명처럼 별빛아래",
  hourglass: "모래시계 시간아 멈춰 멈춰줘",
  balloondog: "놀이공원",
  confettigun: "축하 축하해 컨페티",
  catnap: "나른 낮잠",
  goldrain: "황금빛 금빛",
  frostfire: "얼음불꽃",
  shark: "상어",
  tornado: "회오리 소용돌이 휘몰아",
  meteor: "유성 별똥별",
  volcano: "화산",
  polaroids: "사진첩 필름",
  candles: "촛불",
  umbrella: "우산속",
};
var KoreanColors = {
  빨간: "red",
  빨강: "red",
  빨개: "red",
  붉은: "red",
  파란: "blue",
  파랗: "blue",
  푸른: "blue",
  분홍: "pink",
  핑크: "pink",
  보라: "purple",
  보랏빛: "purple",
  초록: "green",
  노란: "yellow",
  노랗: "yellow",
  하얀: "white",
  새하얀: "white",
  하얀색: "white",
  검은: "black",
  까만: "black",
  새까만: "black",
  은빛: "silver",
  주황: "orange",
};

Object.keys(KoreanWords).forEach((e) => {
  let to = EffectWords[e] ? e : NewWords[e] != null ? e : "s_" + e;
  KoreanWords[e].split(" ").forEach((t) => (EffectOf[t] = EffectOf[t] || to));
});
var WordColors = {
  red: "#ff2d55",
  blue: "#2d7bff",
  pink: "#ff6ec7",
  purple: "#a259ff",
  violet: "#a259ff",
  green: "#2dff8a",
  gold: "#ffc93c",
  golden: "#ffc93c",
  yellow: "#ffe600",
  orange: "#ff8a00",
  silver: "#d6dde8",
  white: "#ffffff",
  black: "#000000",
};
var ASIAN = /[\u3040-\u30ff\u3130-\u318f\uac00-\ud7a3\u4e00-\u9fff]/;
Object.keys(KoreanColors).forEach((k) => (WordColors[k] = WordColors[KoreanColors[k]]));
// what mods have to say about a word: { word: { k: effect, c: color } }. It goes first
var ModWords = {};
var effectForWord = (e) => {
  let t = bareWord(e);
  if (!t) return null;
  let own = ownKey(ModWords, t) && ModWords[t];
  if (own) return own.none ? null : own.k || "c:" + t;
  if (WordColors[t]) return "c:" + t;
  if (EffectOf[t]) return EffectOf[t];
  if (/[\uac00-\ud7a3]/.test(t)) {
    // Korean words carry their endings with them: the longest known beginning counts. One syllable only counts with a small ending
    for (let n = t.length; n > 0; n--) {
      let k = t.slice(0, n);
      if (KoreanColors[k] && n > 1) return "c:" + k;
      if (
        EffectOf[k] &&
        (n > 1 ||
          n === t.length ||
          /^[\uc740\ub294\uc774\uac00\uc744\ub97c\uc5d0\uc758\ub3c4\uc640\uacfc\ub9cc\ub85c\uc544\uc57c\ucc98\uc18d]/.test(t.slice(n)))
      )
        return EffectOf[k];
    }
    return null;
  }
  if (ASIAN.test(t)) {
    for (let n in EffectOf) if (ASIAN.test(n) && (t.startsWith(n) || (!/[\uac00-\ud7a3]/.test(n) && t.includes(n)))) return EffectOf[n];
  }
  return null;
};
