import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TextInput,
  ActivityIndicator,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { fetchCourses } from './src/api/coursesApi';
import CourseCard from './src/components/CourseCard';

export default function App() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Hàm tải dữ liệu từ API (có thể tái sử dụng khi nhấn Tải lại)
  const loadCourses = useCallback(async () => {
    setLoading(true);
    setError(null); // Xóa thông báo lỗi cũ trước khi thử lại

    try {
      const data = await fetchCourses();
      setCourses(data);
    } catch (err) {
      setError(err.message || 'Đã xảy ra lỗi không xác định.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Gọi API ngay khi ứng dụng khởi chạy
  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  // Lọc danh sách theo tiêu đề (title) hoặc mô tả (body)
  const filteredCourses = courses.filter((course) => {
    const keyword = searchQuery.trim().toLowerCase();
    if (!keyword) return true;
    return (
      course.title.toLowerCase().includes(keyword) ||
      course.body.toLowerCase().includes(keyword)
    );
  });

  // Hiển thị nội dung chính dựa trên trạng thái
  const renderContent = () => {
    // 1. Trạng thái Đang tải
    if (loading) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#D4AF37" />
          <Text style={styles.loadingText}>Đang tải danh sách học liệu...</Text>
        </View>
      );
    }

    // 2. Trạng thái Thất bại (Lỗi kết nối / API)
    if (error) {
      return (
        <View style={styles.centerContainer}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorTitle}>Không thể tải dữ liệu</Text>
          <Text style={styles.errorMessage}>{error}</Text>
          <TouchableOpacity
            style={[styles.retryButton, loading && styles.disabledButton]}
            onPress={loadCourses}
            disabled={loading}
          >
            <Text style={styles.retryButtonText}>Tải lại / Thử lại</Text>
          </TouchableOpacity>
        </View>
      );
    }

    // 3. Trạng thái Thành công (có lọc tìm kiếm)
    return (
      <FlatList
        data={filteredCourses}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <CourseCard course={item} />}
        contentContainerStyle={
          filteredCourses.length === 0 ? styles.centerContainer : styles.listContent
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Không có kết quả</Text>
            <Text style={styles.emptySubText}>
              Không tìm thấy học liệu phù hợp với từ khóa "{searchQuery}".
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>DANH SÁCH HỌC LIỆU</Text>
        <Text style={styles.headerSubtitle}>TH02 • REST API</Text>
      </View>

      {/* Thanh tìm kiếm & Nút tải lại nhanh */}
      <View style={styles.controlsContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm theo tiêu đề hoặc mô tả..."
          placeholderTextColor="#888888"
          value={searchQuery}
          onChangeText={setSearchQuery}
          clearButtonMode="while-editing"
        />
        <TouchableOpacity
          style={[styles.refreshBtn, loading && styles.disabledButton]}
          onPress={loadCourses}
          disabled={loading}
        >
          <Text style={styles.refreshBtnText}>{loading ? '...' : 'Tải lại'}</Text>
        </TouchableOpacity>
      </View>

      {/* Hiển thị số lượng kết quả khi tải thành công */}
      {!loading && !error && (
        <View style={styles.countBar}>
          <Text style={styles.countText}>
            Hiển thị <Text style={styles.countHighlight}>{filteredCourses.length}</Text> / {courses.length} mục
          </Text>
        </View>
      )}

      {/* Vùng hiển thị danh sách / Loading / Error */}
      <View style={styles.content}>{renderContent()}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D', // Black
  },
  header: {
    backgroundColor: '#1A1A1A',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 2,
    borderBottomColor: '#C62828', // Red
  },
  headerTitle: {
    color: '#FFD700', // Gold
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  headerSubtitle: {
    color: '#AAAAAA',
    fontSize: 12,
    marginTop: 2,
  },
  controlsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 8,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#1A1A1A',
    color: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#444444',
  },
  refreshBtn: {
    backgroundColor: '#C62828',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D4AF37',
  },
  refreshBtnText: {
    color: '#FFD700',
    fontWeight: 'bold',
    fontSize: 13,
  },
  disabledButton: {
    opacity: 0.5,
  },
  countBar: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  countText: {
    color: '#AAAAAA',
    fontSize: 12,
  },
  countHighlight: {
    color: '#FFD700',
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  loadingText: {
    color: '#D4AF37',
    marginTop: 12,
    fontSize: 15,
  },
  errorIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  errorTitle: {
    color: '#FF5252',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  errorMessage: {
    color: '#E0E0E0',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  retryButton: {
    backgroundColor: '#C62828',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D4AF37',
  },
  retryButtonText: {
    color: '#FFD700',
    fontSize: 15,
    fontWeight: 'bold',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 40,
  },
  emptyText: {
    color: '#FFD700',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  emptySubText: {
    color: '#AAAAAA',
    fontSize: 14,
    textAlign: 'center',
  },
});
