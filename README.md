# TH02 — Ứng dụng danh sách học liệu lấy từ REST API

Ứng dụng React Native xây dựng trên **Expo Snack (expo.dev)**, đọc dữ liệu JSON từ endpoint kiểm thử `https://jsonplaceholder.typicode.com/posts`, quản lý trạng thái bằng `useState` / `useEffect` / `useCallback`, hỗ trợ tìm kiếm theo tiêu đề hoặc mô tả, xử lý lỗi kết nối/HTTP/JSON và cho phép tải lại an toàn[cite: 1, 2].

## 1. Cấu trúc thư mục

- `App.js`: Quản lý state (`courses`, `loading`, `error`, `searchQuery`), lọc danh sách, điều phối giao diện các trạng thái và nút tải lại[cite: 1, 2].
- `src/api/coursesApi.js`: Chứa hàm `fetchCourses()` gọi `fetch()`, kiểm tra `response.ok`, parse JSON, xác thực kiểu mảng, chuẩn hóa `{ id, title, body }` và phân loại lỗi mạng[cite: 1, 2].
- `src/components/CourseCard.js`: Component hiển thị từng thẻ khóa học/học liệu trong `FlatList`[cite: 1, 2].
- `index.js`, `app.json`, `package.json`: Cấu hình mặc định do Expo Snack quản lý[cite: 1].

## 2. Cách mở và chạy trên Expo Snack (`expo.dev`)

1. Truy cập [snack.expo.dev](https://snack.expo.dev/) và tạo Snack mới.
2. Tạo thư mục `src/api`, `src/components` và các tệp `coursesApi.js`, `CourseCard.js`, cập nhật `App.js` theo mã nguồn dự án.
3. Chọn thiết bị xem trước (Web preview hoặc quét mã QR bằng **Expo Go** trên điện thoại có kết nối mạng).
4. Lưu ý khi kiểm thử mất mạng: trên trình duyệt Web của Snack, việc tắt mạng thiết bị đôi khi bị cache; nên ưu tiên bật/tắt Wi-Fi hoặc dữ liệu di động trên thiết bị chạy Expo Go (hoặc tạm đổi `API_URL` sang URL không tồn tại trong môi trường test cục bộ để mô phỏng lỗi).

## 3. Hướng dẫn kiểm thử (Test Cases)

| Mã TC | Mục tiêu kiểm thử | Thao tác thực hiện | Kết quả mong đợi |
| :--- | :--- | :--- | :--- |
| **TC-01** | Tải danh sách bình thường | Mở ứng dụng khi có Internet | Hiển thị `ActivityIndicator` ("Đang tải danh sách học liệu..."), sau đó render danh sách thẻ `CourseCard` trong `FlatList` và bộ đếm `Hiển thị N / N mục`. |
| **TC-02** | Tìm kiếm có kết quả | Nhập từ khóa khớp `title` hoặc `body` (ví dụ: `sunt`, `qui`) vào ô tìm kiếm | Danh sách lọc tức thì theo từ khóa không phân biệt hoa thường; bộ đếm giảm tương ứng. |
| **TC-03** | Tìm kiếm không có kết quả | Nhập chuỗi không tồn tại (ví dụ: `xyz123_khong_co`) | Hiển thị `ListEmptyComponent` với thông báo **"Không có kết quả"** và từ khóa đã nhập. |
| **TC-04** | Lỗi mất mạng / kết nối | Tắt Wi-Fi & dữ liệu di động (hoặc trỏ sai endpoint), nhấn **Tải lại** | Dừng loading, hiển thị màn hình lỗi dễ hiểu ("Không thể kết nối đến máy chủ...") và nút **Tải lại / Thử lại**. |
| **TC-05** | Phục hồi & chống bấm lặp | Bật lại mạng, nhấn **Tải lại / Thử lại**; thử nhấn liên tục khi đang tải | Xóa `error` cũ, bật `loading`, khóa nút (`disabled={loading}`), tải lại danh sách thành công và cập nhật bộ đếm. |
| **TC-06** | Lỗi HTTP / sai định dạng JSON | Giả lập API trả `404`/`500` hoặc object không phải mảng | `fetchCourses()` ném lỗi rõ ràng; UI chuyển sang trạng thái thất bại thay vì crash ứng dụng. |

## 4. Minh chứng kết quả kiểm thử

> Thay các dòng `[Chèn ảnh ...]` bằng ảnh chụp màn hình thực tế từ Expo Go / Snack (hoặc log console) trước khi nộp.

### 4.1. Trường hợp bình thường

- **Trạng thái đang tải (TC-01):** `loading === true`, `error === null`, hiển thị `ActivityIndicator` màu vàng kim `#D4AF37` cùng dòng *"Đang tải danh sách học liệu..."*. — *Minh chứng:* `[Chèn ảnh: 01-loading.png]`
- **Tải thành công & hiển thị danh sách (TC-01):** `loading === false`, `courses.length === 100` (từ `/posts`), `FlatList` hiển thị các thẻ có mã `#id`, tiêu đề và mô tả; thanh đếm hiển thị `Hiển thị 100 / 100 mục`. — *Minh chứng:* `[Chèn ảnh: 02-success-list.png]`
- **Tìm kiếm có kết quả (TC-02):** Nhập từ khóa hợp lệ, `filteredCourses` chỉ giữ các bản ghi khớp `title` hoặc `body`, bộ đếm cập nhật đúng số lượng khớp. — *Minh chứng:* `[Chèn ảnh: 03-search-match.png]`
- **Không có kết quả (TC-03):** Nhập từ khóa không khớp, màn hình hiển thị *"Không có kết quả"* kèm mô tả từ khóa. — *Minh chứng:* `[Chèn ảnh: 04-search-empty.png]`

### 4.2. Trường hợp lỗi & phục hồi

- **Mất kết nối mạng (TC-04):** `fetch()` bị reject (`Network request failed` / `TypeError`), `coursesApi.js` chuẩn hóa thành *"Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối Internet."*; giao diện hiển thị biểu tượng cảnh báo, thông báo lỗi và nút **Tải lại / Thử lại**. — *Minh chứng:* `[Chèn ảnh: 05-network-error.png]`
- **Lỗi HTTP / dữ liệu không hợp lệ (TC-06):** Khi `!response.ok`, app báo `Lỗi máy chủ (Mã lỗi HTTP: <status>)`; khi `!Array.isArray(data)`, app báo *"Dữ liệu trả về từ API không đúng định dạng danh sách."* — *Minh chứng:* `[Chèn ảnh: 06-http-json-error.png]`
- **Tải lại sau khi có mạng trở lại (TC-05):** Nhấn **Tải lại / Thử lại** -> `setError(null)` và `setLoading(true)` chạy trước khi gọi API -> nút bị làm mờ (`opacity: 0.5`, `disabled={loading}`) trong lúc tải -> danh sách hiển thị lại đầy đủ. — *Minh chứng:* `[Chèn ảnh: 07-retry-recovered.png]`

## 5. Checklist trước khi nộp

- [ ] Đã kiểm tra đủ 3 trạng thái: đang tải, thành công, thất bại.
- [ ] Đã xác minh nút Tải lại xóa lỗi cũ và không cho bấm liên tục khi `loading === true`.
- [ ] Đã đính kèm đủ ảnh minh chứng cho cả luồng bình thường và luồng lỗi.
