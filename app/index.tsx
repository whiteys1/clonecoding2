// ============================================================
// 에브리타임(에타) 홈 화면 - React Native + TypeScript 학습용
// ============================================================
// 이 파일은 .tsx 확장자입니다.
// → TypeScript + JSX 문법을 함께 사용한다는 의미입니다.
// → TypeScript: 변수, 함수, props 등에 타입을 지정
// → JSX: <View>, <Text> 같은 마크업을 코드 안에 직접 작성

// ─── 1. import 구문 ───────────────────────────────────────
// React와 React Native에서 필요한 것들을 가져옵니다.
// 중괄호 {}로 감싸는 것은 "named export"를 가져오는 것이고,
// 중괄호 없이 가져오는 것은 "default export"를 가져오는 것입니다.

import React, { useEffect, useState } from "react";
// React: JSX를 사용하기 위해 필요 (React 17+ 에서는 생략 가능하지만 명시적으로 씀)
// useState: 컴포넌트 내부에서 변하는 데이터(상태)를 관리하는 Hook
// useEffect: 컴포넌트가 화면에 그려진 후 실행되는 Hook (데이터 fetch에 사용)

import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  ActivityIndicator, // 로딩 스피너
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { API_URL, ApiPost, mapPost } from "../utils/api";

// ─── 2. TypeScript 타입 정의 ──────────────────────────────
// 데이터의 형태(shape)를 미리 정의해두면
// 오타나 잘못된 데이터 접근을 컴파일 시점에 잡을 수 있습니다.

// interface: 객체의 타입을 정의하는 키워드
// 각 속성 뒤의 : 다음이 타입입니다
interface Post {
  id: number; // 게시글 고유 ID (숫자)
  title: string; // 게시글 제목 (문자열)
  content: string; // 게시글 내용
  time: string; // 작성 시간 (예: "5분 전")
  likes: number; // 공감 수
  comments: number; // 댓글 수
  isAnonymous: boolean; // 익명 여부 (true/false)
}

// 게시판 섹션의 타입
interface BoardSection {
  boardId: string;
  boardName: string; // 게시판 이름
  posts: Post[]; // Post 타입의 배열 → Post[] 로 표기
}

// 시간표 과목의 타입
// ?가 붙은 속성은 optional → 있어도 되고 없어도 됨
interface ScheduleItem {
  id: number;
  subject: string; // 과목명
  location?: string; // 강의실 (optional)
  time: string; // 시간대
  color: string; // 배경 색상
}

// 하단 탭 아이콘의 타입
interface TabItem {
  id: string;
  label: string;
  labelEn: string;
  icon: keyof typeof Ionicons.glyphMap; // Ionicons 아이콘 이름 타입
  iconActive: keyof typeof Ionicons.glyphMap; // 활성 상태 아이콘 (채워진 버전)
}

// ─── 3. 더미 데이터 ───────────────────────────────────────
// 실제 앱에서는 API로 받아오지만, UI 학습용이므로 하드코딩합니다.
// 각 변수에 타입을 명시하지 않아도 TypeScript가 초기값으로 추론합니다.
// 하지만 배열의 경우 타입을 명시하면 더 안전합니다.

const todaySchedule: ScheduleItem[] = [
  {
    id: 1,
    subject: "운영체제",
    location: "공학관 301",
    time: "09:00 ~ 10:30",
    color: "#4A90D9",
  },
  {
    id: 2,
    subject: "캡스톤디자인",
    location: "공학관 205",
    time: "11:00 ~ 12:30",
    color: "#E8734A",
  },
  {
    id: 3,
    subject: "소프트웨어공학",
    location: "공학관 102",
    time: "14:00 ~ 15:30",
    color: "#50B86C",
  },
];

// 게시판 메타 정보 (이름은 고정, 게시글은 API로 받아옵니다)
const BOARD_META: { boardId: string; boardName: string }[] = [
  { boardId: "free", boardName: "자유게시판" },
  { boardId: "secret", boardName: "비밀게시판" },
  { boardId: "info", boardName: "정보게시판" },
];

// 하단 탭 데이터
const tabs: TabItem[] = [
  {
    id: "home",
    label: "홈",
    labelEn: "Home",
    icon: "home-outline",
    iconActive: "home",
  },
  {
    id: "timetable",
    label: "시간표",
    labelEn: "Timetable",
    icon: "calendar-outline",
    iconActive: "calendar",
  },
  {
    id: "board",
    label: "게시판",
    labelEn: "Board",
    icon: "newspaper-outline",
    iconActive: "newspaper",
  },
  {
    id: "chat",
    label: "쪽지",
    labelEn: "Chat",
    icon: "chatbubble-outline",
    iconActive: "chatbubble",
  },
  {
    id: "benefit",
    label: "혜택",
    labelEn: "Benefit",
    icon: "gift-outline",
    iconActive: "gift",
  },
];

// ─── 4. 서브 컴포넌트들 ──────────────────────────────────
// React에서는 UI를 작은 단위(컴포넌트)로 쪼개서 조합합니다.
// 각 컴포넌트는 독립적인 함수이며, JSX를 반환합니다.

// ── 4-1. 상단 헤더 ──
// React.FC = React Function Component 타입
// 이 컴포넌트는 props가 없으므로 제네릭 없이 사용합니다.
const Header: React.FC = () => {
  return (
    // View: 레이아웃 컨테이너 (HTML의 div)
    // style={styles.xxx}: StyleSheet에서 정의한 스타일 적용
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <Text style={styles.schoolName}>한국항공대학교</Text>
        {/* 
          Text 안에 또 다른 Text를 넣으면 inline 텍스트처럼 동작합니다.
          React Native에서 텍스트는 반드시 <Text> 안에 있어야 합니다.
        */}
      </View>
      <View style={styles.headerRight}>
        <TouchableOpacity style={styles.headerIcon}>
          <Ionicons name="search-outline" size={22} color="#333333" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.headerIcon}>
          <Ionicons name="notifications-outline" size={22} color="#333333" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ── 4-2. 오늘의 시간표 카드 ──
const TodayScheduleCard: React.FC = () => {
  return (
    <View style={styles.scheduleCard}>
      <View style={styles.scheduleHeader}>
        <Text style={styles.sectionTitle}>오늘의 시간표</Text>
        <TouchableOpacity>
          <Text style={styles.moreText}>전체보기 &gt;</Text>
        </TouchableOpacity>
      </View>

      {/*
        배열.map(): 배열의 각 요소를 JSX로 변환하는 패턴
        이것이 React에서 리스트를 렌더링하는 표준 방법입니다.
        
        (item: ScheduleItem) → TypeScript가 자동 추론하므로 생략 가능하지만
        명시하면 더 명확합니다.
        
        key={item.id}: React가 리스트 요소를 효율적으로 업데이트하기 위해
        각 요소에 고유한 key가 필요합니다. 없으면 경고 발생.
      */}
      {todaySchedule.map((item: ScheduleItem) => (
        <TouchableOpacity key={item.id} style={styles.scheduleItem}>
          {/* 
            style={[A, B]}: 여러 스타일을 배열로 합칠 수 있습니다.
            뒤의 스타일이 앞의 스타일을 덮어씁니다 (CSS의 cascading과 유사).
            
            { backgroundColor: item.color }: 인라인 스타일 → 동적 값을 넣을 때 사용
          */}
          <View
            style={[styles.scheduleColorBar, { backgroundColor: item.color }]}
          />
          <View style={styles.scheduleInfo}>
            <Text style={styles.scheduleSubject}>{item.subject}</Text>
            <Text style={styles.scheduleDetail}>
              {/* 템플릿 리터럴이 아닌 JSX 내부 문자열 결합 */}
              {item.location} · {item.time}
            </Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
};

// ── 4-3. 핫게시판 ──
interface HotBoardProps {
  posts: Post[];
}

const HotBoard: React.FC<HotBoardProps> = ({ posts }) => {
  return (
    <View style={styles.hotBoardCard}>
      <View style={styles.boardHeader}>
        <View style={styles.boardTitleRow}>
          <Text style={styles.fireEmoji}>🔥</Text>
          <Text style={styles.sectionTitle}>HOT 게시판</Text>
        </View>
        <TouchableOpacity onPress={() => router.push("/board/hot")}>
          <Text style={styles.moreText}>더보기 &gt;</Text>
        </TouchableOpacity>
      </View>

      {posts.map((post: Post) => (
        <TouchableOpacity key={post.id} style={styles.postItem}>
          <Text style={styles.postTitle} numberOfLines={1}>
            {/* numberOfLines={1}: 텍스트가 1줄을 넘으면 ... 으로 줄임 */}
            {post.title}
          </Text>
          <View style={styles.postMeta}>
            {/*
              조건부 렌더링: {조건 && <JSX>}
              조건이 true일 때만 뒤의 JSX를 렌더링합니다.
              isAnonymous가 true면 "익명"을, false면 아무것도 표시하지 않습니다.
            */}
            {post.isAnonymous && <Text style={styles.anonymousTag}>익명</Text>}
            <Text style={styles.postTime}>{post.time}</Text>
            <Text style={styles.postStat}>♡ {post.likes}</Text>
            <Text style={styles.postStat}>💬 {post.comments}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
};

// ── 4-4. 게시판 섹션 (Props를 받는 컴포넌트) ──
// 이 컴포넌트는 외부에서 데이터를 받아야 하므로 Props 타입을 정의합니다.

// Props의 타입 정의
interface BoardSectionCardProps {
  section: BoardSection; // 부모로부터 받을 게시판 데이터
}

// React.FC<Props타입>: 제네릭으로 Props 타입을 지정
// ({ section }): Props 객체에서 section을 구조분해(destructuring)
const BoardSectionCard: React.FC<BoardSectionCardProps> = ({ section }) => {
  return (
    <View style={styles.boardSectionCard}>
      <View style={styles.boardHeader}>
        <Text style={styles.sectionTitle}>{section.boardName}</Text>
        <TouchableOpacity
          onPress={() => router.push(`/board/${section.boardId}`)}
        >
          <Text style={styles.moreText}>더보기 &gt;</Text>
        </TouchableOpacity>
      </View>

      {section.posts.map((post: Post) => (
        <TouchableOpacity key={post.id} style={styles.postItem}>
          <Text style={styles.postTitle} numberOfLines={1}>
            {post.title}
          </Text>
          <Text style={styles.postContent} numberOfLines={1}>
            {post.content}
          </Text>
          <View style={styles.postMeta}>
            {post.isAnonymous ? (
              // 삼항 연산자: 조건 ? (true일 때) : (false일 때)
              // && 연산자와 달리 false일 때의 처리도 가능합니다.
              <Text style={styles.anonymousTag}>익명</Text>
            ) : (
              <Text style={styles.authorTag}>글쓴이</Text>
            )}
            <Text style={styles.postTime}>{post.time}</Text>
            <Text style={styles.postStat}>♡ {post.likes}</Text>
            <Text style={styles.postStat}>💬 {post.comments}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
};

// ── 4-5. 하단 탭바 ──
// activeTab 상태를 Props로 받아 어떤 탭이 선택되었는지 표시합니다.

interface BottomTabBarProps {
  activeTab: string;
  // onTabPress는 함수 타입입니다.
  // (tabId: string) => void: string 매개변수를 받고 반환값이 없는 함수
  onTabPress: (tabId: string) => void;
}

const BottomTabBar: React.FC<BottomTabBarProps> = ({
  activeTab,
  onTabPress,
}) => {
  return (
    <View style={styles.tabBar}>
      {tabs.map((tab: TabItem) => {
        // 현재 탭이 활성 상태인지 판별
        const isActive: boolean = tab.id === activeTab;

        return (
          <TouchableOpacity
            key={tab.id}
            style={styles.tabItem}
            // onPress: React Native의 터치 이벤트 (웹의 onClick에 해당)
            // () => onTabPress(tab.id): 탭을 누르면 부모의 onTabPress 호출
            onPress={() => onTabPress(tab.id)}
          >
            <Ionicons
              name={isActive ? tab.iconActive : tab.icon}
              size={24}
              color={isActive ? "#C62917" : "#999999"}
            />
            {/*
              스타일 조건부 적용:
              [기본스타일, 조건 && 추가스타일]
              isActive가 true면 styles.tabLabelActive가 추가됩니다.
            */}
            <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
              {tab.label}
            </Text>
            <Text
              style={[styles.tabLabelEn, isActive && styles.tabLabelEnActive]}
            >
              {tab.labelEn}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

// ─── 5. 메인 컴포넌트 ────────────────────────────────────
// 이 파일의 최종 내보내기(export) 대상입니다.
// 위에서 만든 서브 컴포넌트들을 조합합니다.

const EverytimeHome: React.FC = () => {
  // ── useState Hook ──
  // const [상태값, 상태변경함수] = useState<타입>(초기값);
  //
  // activeTab: 현재 선택된 탭의 id (string)
  // setActiveTab: activeTab을 변경하는 함수
  // 'home': 초기값
  //
  // useState가 반환하는 배열을 구조분해합니다.
  // 상태가 변경되면 컴포넌트가 자동으로 다시 렌더링됩니다.
  const [activeTab, setActiveTab] = useState<string>("home");
  const [hotPosts, setHotPosts] = useState<Post[]>([]);
  const [boardSections, setBoardSections] = useState<BoardSection[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // 컴포넌트가 처음 화면에 그려진 후 API 호출
  // 의존성 배열 []이 비어있으면 최초 1회만 실행됩니다.
  useEffect(() => {
    const fetchAll = async () => {
      try {
        // Promise.all: 여러 fetch를 동시에 실행해 기다리는 시간을 줄입니다.
        const [hotRes, freeRes, secretRes, infoRes] = await Promise.all([
          fetch(`${API_URL}/api/boards/hot`),
          fetch(`${API_URL}/api/boards/free`),
          fetch(`${API_URL}/api/boards/secret`),
          fetch(`${API_URL}/api/boards/info`),
        ]);

        const [hotData, freeData, secretData, infoData]: ApiPost[][] =
          await Promise.all([
            hotRes.json(),
            freeRes.json(),
            secretRes.json(),
            infoRes.json(),
          ]);

        // 홈 화면에는 최신 2개만 미리보기로 표시
        setHotPosts(hotData.slice(0, 2).map(mapPost));

        // 각 게시판의 최신 3개만 미리보기로 표시
        setBoardSections([
          {
            boardId: "free",
            boardName: "자유게시판",
            posts: freeData.slice(0, 3).map(mapPost),
          },
          {
            boardId: "secret",
            boardName: "비밀게시판",
            posts: secretData.slice(0, 3).map(mapPost),
          },
          {
            boardId: "info",
            boardName: "정보게시판",
            posts: infoData.slice(0, 3).map(mapPost),
          },
        ]);
      } catch (err) {
        console.error("데이터 로딩 실패:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#C62917" style={{ flex: 1 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* StatusBar: iOS/Android 상태바 스타일 설정 */}
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* 헤더는 고정, 스크롤 영역 바깥에 배치 */}
      <Header />

      {/* ScrollView: 콘텐츠가 화면을 넘으면 스크롤 가능 */}
      <ScrollView
        style={styles.scrollView}
        // showsVerticalScrollIndicator={false}: 스크롤바 숨김
        showsVerticalScrollIndicator={false}
      >
        {/* 오늘의 시간표 */}
        <TodayScheduleCard />

        {/* 핫게시판 */}
        <HotBoard posts={hotPosts} />

        {/* 
          즐겨찾는 게시판들: 배열을 map으로 순회하며 각각 카드로 렌더링
          
          여기서 BoardSectionCard에 section={section}으로 Props를 전달합니다.
          이것이 부모 → 자식 데이터 전달(Props)의 핵심 패턴입니다.
        */}
        {boardSections.map((section: BoardSection, index: number) => (
          // key에 index 사용: 데이터에 고유 id가 없을 때의 차선책
          // 실제로는 고유 id를 사용하는 것이 성능상 좋습니다.
          <BoardSectionCard key={index} section={section} />
        ))}

        {/* 하단 여백: 탭바에 콘텐츠가 가려지지 않도록 */}
        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* 
        하단 탭바: 스크롤 영역 바깥에 고정
        activeTab={activeTab}: 현재 상태값을 자식에게 전달
        onTabPress={setActiveTab}: 상태 변경 함수 자체를 자식에게 전달
        → 자식이 이 함수를 호출하면 부모의 상태가 변경됩니다.
        → 이것이 자식 → 부모 통신의 표준 패턴입니다.
      */}
      <BottomTabBar activeTab={activeTab} onTabPress={setActiveTab} />
    </SafeAreaView>
  );
};

// ─── 6. 스타일 정의 ──────────────────────────────────────
// StyleSheet.create(): React Native의 스타일 정의 방법
// CSS와 유사하지만 camelCase를 사용합니다 (background-color → backgroundColor)
// 단위 없이 숫자만 쓰면 dp(density-independent pixel) 단위입니다.
// React Native는 Flexbox가 기본 레이아웃 시스템입니다.

const styles = StyleSheet.create({
  // ── 전체 컨테이너 ──
  container: {
    flex: 1, // 사용 가능한 공간을 모두 차지
    backgroundColor: "#F5F5F5", // 에브리타임 배경색 (연한 회색)
  },

  // ── 헤더 ──
  header: {
    flexDirection: "row", // 자식을 가로로 배치 (기본은 column=세로)
    justifyContent: "space-between", // 양 끝에 배치
    alignItems: "center", // 세로 중앙 정렬
    paddingHorizontal: 16, // 좌우 패딩
    paddingVertical: 12,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1, // 하단 테두리 (CSS: border-bottom)
    borderBottomColor: "#E8E8E8",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  schoolName: {
    fontSize: 18,
    fontWeight: "700", // bold (CSS: font-weight)
    color: "rgb(0, 0, 0)", // 에브리타임 시그니처 빨간색
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8, // 자식 사이 간격 (RN 0.71+)
  },
  headerIcon: {
    padding: 4,
  },

  // ── 스크롤 영역 ──
  scrollView: {
    flex: 1,
  },

  // ── 시간표 카드 ──
  scheduleCard: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 12,
    padding: 16,
    // React Native의 그림자 설정 (CSS의 box-shadow에 해당)
    // iOS와 Android에서 다르게 처리됩니다.
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2, // Android 전용 그림자
  },
  scheduleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1A1A1A",
  },
  moreText: {
    fontSize: 13,
    color: "#999999",
  },
  scheduleItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  scheduleColorBar: {
    width: 4,
    height: 36,
    borderRadius: 2,
    marginRight: 12,
  },
  scheduleInfo: {
    flex: 1,
  },
  scheduleSubject: {
    fontSize: 15,
    fontWeight: "600",
    color: "#333333",
    marginBottom: 2,
  },
  scheduleDetail: {
    fontSize: 12,
    color: "#888888",
  },

  // ── 핫게시판 ──
  hotBoardCard: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  boardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  boardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  fireEmoji: {
    fontSize: 16,
  },

  // ── 게시판 섹션 카드 ──
  boardSectionCard: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },

  // ── 게시글 아이템 ──
  postItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  postTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A1A",
    marginBottom: 4,
  },
  postContent: {
    fontSize: 13,
    color: "#666666",
    marginBottom: 6,
  },
  postMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  anonymousTag: {
    fontSize: 11,
    color: "#999999",
    backgroundColor: "#F0F0F0",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: "hidden", // borderRadius가 텍스트에 적용되도록
  },
  authorTag: {
    fontSize: 11,
    color: "#4A90D9",
    backgroundColor: "#EBF3FC",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: "hidden",
  },
  postTime: {
    fontSize: 11,
    color: "#AAAAAA",
  },
  postStat: {
    fontSize: 11,
    color: "#AAAAAA",
  },

  // ── 하단 탭바 ──
  tabBar: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E8E8E8",
    paddingBottom: 20, // 하단 안전 영역 대응
    paddingTop: 8,
  },
  tabItem: {
    flex: 1, // 각 탭이 동일한 너비를 차지
    alignItems: "center", // 가로 중앙
    justifyContent: "center", // 세로 중앙
  },
  tabIcon: {
    marginBottom: 2,
  },
  tabLabel: {
    fontSize: 10,
    color: "#999999",
    fontWeight: "500",
  },
  tabLabelActive: {
    color: "#C62917", // 활성 탭: 에타 빨간색
    fontWeight: "700",
  },
  tabLabelEn: {
    fontSize: 8,
    color: "#CCCCCC",
    marginTop: 1,
  },
  tabLabelEnActive: {
    color: "#C62917",
  },

  // ── 기타 ──
  bottomSpacer: {
    height: 100, // 탭바 높이만큼 여백
  },
});

// ─── 7. export ────────────────────────────────────────────
// default export: 이 파일을 import할 때 중괄호 없이 가져올 수 있습니다.
// import EverytimeHome from './EverytimeHome';
export default EverytimeHome;
