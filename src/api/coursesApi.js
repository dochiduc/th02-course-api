const API_URL = 'https://jsonplaceholder.typicode.com/posts';

/**
 * Hàm lấy danh sách khóa học / học liệu từ REST API
 * Trả về mảng các đối tượng gồm { id, title, body }
 */
export const fetchCourses = async () => {
  try {
    const response = await fetch(API_URL);

    // Kiểm tra mã trạng thái HTTP (200 - 299)
    if (!response.ok) {
      throw new Error(`Lỗi máy chủ (Mã lỗi HTTP: ${response.status})`);
    }

    // Chuyển đổi dữ liệu phản hồi sang JSON
    const data = await response.json();

    // Kiểm tra dữ liệu trả về có phải là mảng hay không
    if (!Array.isArray(data)) {
      throw new Error('Dữ liệu trả về từ API không đúng định dạng danh sách.');
    }

    // Chuẩn hóa các trường cần thiết
    return data.map((item) => ({
      id: item.id,
      title: item.title || 'Không có tiêu đề',
      body: item.body || 'Không có mô tả',
    }));
  } catch (error) {
    // Phân biệt lỗi mất mạng (Network request failed) và lỗi khác
    if (error.message === 'Network request failed' || error.name === 'TypeError') {
      throw new Error('Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối Internet.');
    }
    throw error;
  }
};
