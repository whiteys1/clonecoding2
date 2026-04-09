// app/board/[boardId].tsx
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { API_URL, ApiPost, Post, mapPost } from "../../utils/api";

// 게시판 이름 매핑
const boardNames: Record<string, string> = {
  hot: "HOT 게시판",
  free: "자유게시판",
  secret: "비밀게시판",
  info: "정보게시판",
};

export default function BoardPage() {
  const { boardId } = useLocalSearchParams<{ boardId: string }>();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const title: string = boardNames[boardId] ?? "게시판";

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await fetch(`${API_URL}/api/boards/${boardId}`);
        const data: ApiPost[] = await res.json();
        setPosts(data.map(mapPost));
      } catch (err) {
        console.error("게시글 로딩 실패:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [boardId]);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#C62917" style={{ flex: 1 }} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* 헤더 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>← 뒤로</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{title}</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* 게시글 목록 */}
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.postItem}
            onPress={() => router.push(`/board/${boardId}/${item.id}`)}
          >
            <Text style={styles.postTitle}>{item.title}</Text>
            <Text style={styles.postContent} numberOfLines={2}>
              {item.content}
            </Text>
            <View style={styles.postMeta}>
              {item.isAnonymous && (
                <Text style={styles.anonymousTag}>익명</Text>
              )}
              <Text style={styles.postTime}>{item.time}</Text>
              <Text style={styles.postStat}>♡ {item.likes}</Text>
              <Text style={styles.postStat}>💬 {item.comments}</Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>게시글이 없습니다</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F5F5" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E8E8E8",
  },
  backButton: { fontSize: 16, color: "#C62917" },
  headerTitle: { fontSize: 17, fontWeight: "700", color: "#1A1A1A" },
  headerSpacer: { width: 50 },
  postItem: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  postTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1A1A1A",
    marginBottom: 4,
  },
  postContent: { fontSize: 13, color: "#666666", marginBottom: 8 },
  postMeta: { flexDirection: "row", alignItems: "center", gap: 8 },
  anonymousTag: {
    fontSize: 11,
    color: "#999999",
    backgroundColor: "#F0F0F0",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: "hidden",
  },
  postTime: { fontSize: 11, color: "#AAAAAA" },
  postStat: { fontSize: 11, color: "#AAAAAA" },
  empty: { padding: 40, alignItems: "center" },
  emptyText: { fontSize: 14, color: "#999999" },
});
