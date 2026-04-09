-- 테이블 초기화
DROP TABLE IF EXISTS posts;
DROP TABLE IF EXISTS boards;

-- 게시판 테이블
CREATE TABLE boards (
  id        SERIAL PRIMARY KEY,
  board_id  VARCHAR(50) UNIQUE NOT NULL,
  name      VARCHAR(100) NOT NULL
);

-- 게시글 테이블
CREATE TABLE posts (
  id           SERIAL PRIMARY KEY,
  board_id     VARCHAR(50) REFERENCES boards(board_id),
  title        VARCHAR(200) NOT NULL,
  content      TEXT NOT NULL,
  is_anonymous BOOLEAN DEFAULT true,
  likes        INTEGER DEFAULT 0,
  comments     INTEGER DEFAULT 0,
  created_at   TIMESTAMP DEFAULT NOW()
);

-- ── 게시판 데이터 ──────────────────────────────────────────
INSERT INTO boards (board_id, name) VALUES
  ('free',   '자유게시판'),
  ('secret', '비밀게시판'),
  ('info',   '정보게시판');

-- ── 자유게시판 (10개) ──────────────────────────────────────
INSERT INTO posts (board_id, title, content, is_anonymous, likes, comments, created_at) VALUES
  ('free', '학식 메뉴 오늘 뭐임?',           '오늘 학식 맛있는 거 있나요',               true,  3,  7,  NOW() - INTERVAL '5 minutes'),
  ('free', '중간고사 기간 도서관 자리',         '요즘 도서관 자리 잡기 너무 힘든데...',       true,  15, 23, NOW() - INTERVAL '12 minutes'),
  ('free', '동아리 추천 부탁드려요',            '코딩 관련 동아리 추천해주세요!',             false, 8,  12, NOW() - INTERVAL '30 minutes'),
  ('free', '오늘 날씨 미쳤다',                '갑자기 이렇게 더워지면 어떡함',              true,  22, 5,  NOW() - INTERVAL '1 hour'),
  ('free', '과제 같이 할 사람',               '알고리즘 과제 스터디 구합니다',             false, 10, 18, NOW() - INTERVAL '2 hours'),
  ('free', '학교 와이파이 왜이래',             '오늘따라 특히 더 느린 것 같음',              true,  31, 9,  NOW() - INTERVAL '3 hours'),
  ('free', '졸업 학점 몇 학점이야?',           '타학교는 어떻게 되는지 궁금해서요',          true,  6,  14, NOW() - INTERVAL '4 hours'),
  ('free', '버스 막차 시간 아는 사람?',         '캠퍼스 앞 버스 막차가 몇 시인지',           true,  4,  3,  NOW() - INTERVAL '5 hours'),
  ('free', '교수님 결석 체크 엄격하신가요',      '수강신청 고민 중인데 분위기 궁금해요',       false, 9,  21, NOW() - INTERVAL '6 hours'),
  ('free', '노트북 카페 추천',                '학교 근처 공부하기 좋은 카페 알려주세요',     true,  17, 8,  NOW() - INTERVAL '7 hours');

-- ── 비밀게시판 (10개) ──────────────────────────────────────
INSERT INTO posts (board_id, title, content, is_anonymous, likes, comments, created_at) VALUES
  ('secret', '자취 꿀팁 공유',               '자취 처음인데 꼭 필요한 거 뭐가 있을까요',    true, 42, 31, NOW() - INTERVAL '1 hour'),
  ('secret', '이번 학기 너무 힘들다',          '과제가 끝이 없네요...',                   true, 67, 18, NOW() - INTERVAL '2 hours'),
  ('secret', '고백할까 말까',                '같은 수업 듣는 사람한테 고백하고 싶은데',     true, 89, 55, NOW() - INTERVAL '3 hours'),
  ('secret', '취업 너무 무섭다',              '3학년인데 벌써부터 걱정됨',               true, 54, 27, NOW() - INTERVAL '4 hours'),
  ('secret', '장학금 기준 궁금한데',           '성적 장학금 기준이 어떻게 되나요',          true, 11, 6,  NOW() - INTERVAL '5 hours'),
  ('secret', '룸메이트 진짜 힘드네',           '생활패턴이 너무 달라서 잠을 못 자겠어요',    true, 73, 41, NOW() - INTERVAL '6 hours'),
  ('secret', '대외활동 하는 거 도움되나요',     '스펙 쌓으려고 하는데 의미 있는지',          true, 28, 13, NOW() - INTERVAL '7 hours'),
  ('secret', '부모님한테 용돈 더 받는 방법',    '다들 한 달에 얼마 받아요',                true, 95, 62, NOW() - INTERVAL '8 hours'),
  ('secret', '전과 해본 사람 있어요?',         '전과 절차가 어떻게 되는지 궁금해요',        true, 19, 9,  NOW() - INTERVAL '9 hours'),
  ('secret', '밤새 공부하는 법',              '카페인 말고 졸음 쫓는 방법 알려주세요',      true, 33, 22, NOW() - INTERVAL '10 hours');

-- ── 정보게시판 (10개) ──────────────────────────────────────
INSERT INTO posts (board_id, title, content, is_anonymous, likes, comments, created_at) VALUES
  ('info', '삼성SDS 채용 공고 떴습니다',       '이번 하반기 신입 채용 시작했어요',           false, 89,  45, NOW() - INTERVAL '3 hours'),
  ('info', 'AWS SAA 합격 후기',              '2주 준비로 합격했습니다 공부법 공유',         false, 124, 67, NOW() - INTERVAL '5 hours'),
  ('info', '카카오 코딩테스트 후기',           '오늘 본 코테 문제 유형 공유합니다',           true,  76,  38, NOW() - INTERVAL '1 hour'),
  ('info', '교내 창업 지원금 신청 방법',        '학교에서 창업 지원금 준다는데 정보 공유해요', false, 41,  19, NOW() - INTERVAL '6 hours'),
  ('info', '리눅스 자격증 추천',              '서버 쪽으로 가고 싶은데 어떤 자격증이 좋나요', false, 55,  29, NOW() - INTERVAL '8 hours'),
  ('info', '토익 점수 언제까지 유효해요',       '취업할 때 토익 기간 제한 있는지 궁금해요',    true,  23,  11, NOW() - INTERVAL '10 hours'),
  ('info', '네이버 인턴 지원 팁',             '서류 통과한 분들 자소서 어떻게 쓰셨나요',      false, 98,  53, NOW() - INTERVAL '12 hours'),
  ('info', '컴공 복수전공 추천하나요',          '경영학과인데 컴공 복전 생각 중이에요',        false, 37,  16, NOW() - INTERVAL '14 hours'),
  ('info', '깃허브 포트폴리오 만드는 법',       '취준생인데 깃허브 어떻게 꾸미면 좋을지',      false, 62,  34, NOW() - INTERVAL '16 hours'),
  ('info', '공모전 같이 할 팀원 구합니다',      'UI/UX 공모전 팀원 모집 중입니다',           false, 14,  7,  NOW() - INTERVAL '18 hours');

-- ── HOT 게시판용 데이터 (likes >= 100) ───────────────────
-- 위 게시글 중 likes >= 100인 것이 자동으로 HOT에 포함됩니다.
-- 추가로 확실히 HOT에 잡히도록 2개 더 삽입합니다.
INSERT INTO posts (board_id, title, content, is_anonymous, likes, comments, created_at) VALUES
  ('free',   '졸업 전에 꼭 해야 할 것들',      '4학년인데 후회 안 하려면 뭘 해야 할까요',    true, 234, 89,  NOW() - INTERVAL '1 hour'),
  ('secret', '기숙사 vs 자취 현실 비교',        '둘 다 해본 사람인데 솔직하게 비교해봄',      true, 187, 156, NOW() - INTERVAL '3 hours');
