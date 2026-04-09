// ── API 기본 URL ─────────────────────────────────────────
// 개발 환경: 로컬 백엔드 서버 주소
// 실제 배포 시에는 이 값을 실제 서버 주소로 변경합니다.
export const API_URL = "http://localhost:3000";

// ── 백엔드 응답 타입 ─────────────────────────────────────
// 백엔드는 스네이크_케이스(snake_case)를 사용합니다.
// 프론트는 카멜케이스(camelCase)를 사용하므로 변환이 필요합니다.
export interface ApiPost {
  id: number;
  board_id: string;
  title: string;
  content: string;
  is_anonymous: boolean;
  likes: number;
  comments: number;
  created_at: string; // ISO 8601 형식의 타임스탬프 (예: "2024-01-01T12:00:00.000Z")
}

// ── 프론트엔드 Post 타입 ─────────────────────────────────
export interface Post {
  id: number;
  title: string;
  content: string;
  time: string;       // "5분 전" 형태로 변환된 상대 시간
  likes: number;
  comments: number;
  isAnonymous: boolean;
}

// ── 상대 시간 변환 함수 ──────────────────────────────────
// created_at 타임스탬프를 "5분 전", "1시간 전" 형태로 변환합니다.
export function formatRelativeTime(isoString: string): string {
  const now = new Date();
  const past = new Date(isoString);
  const diffMs = now.getTime() - past.getTime(); // 밀리초 차이

  const diffMin = Math.floor(diffMs / (1000 * 60));
  const diffHour = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDay = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMin < 1) return "방금 전";
  if (diffMin < 60) return `${diffMin}분 전`;
  if (diffHour < 24) return `${diffHour}시간 전`;
  return `${diffDay}일 전`;
}

// ── API 응답 → 프론트 타입 변환 함수 ────────────────────
// 백엔드의 스네이크_케이스 필드를 카멜케이스로 변환하고
// created_at을 상대 시간 문자열로 바꿉니다.
export function mapPost(apiPost: ApiPost): Post {
  return {
    id: apiPost.id,
    title: apiPost.title,
    content: apiPost.content,
    time: formatRelativeTime(apiPost.created_at),
    likes: apiPost.likes,
    comments: apiPost.comments,
    isAnonymous: apiPost.is_anonymous,
  };
}
