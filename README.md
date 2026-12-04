# SQL Lab

Web luyện SQL với 238 bài bán hàng, 29 chủ đề, từ Cơ bản đến Pro SQL. Giao diện và bài tập là file tĩnh; PostgreSQL chạy trong trình duyệt qua PGlite/WebAssembly. Không cần máy chủ cơ sở dữ liệu hay tài khoản.

## Chạy trên máy

Không mở `index.html` bằng cách nhấp đúp vì trình duyệt thường chặn JavaScript module và WebAssembly ở địa chỉ `file://`. Hãy chạy một máy chủ web tĩnh trong thư mục này, ví dụ:

```bash
python -m http.server 8000
```

Sau đó mở `http://localhost:8000`.

## Đưa lên GitHub Pages

1. Tạo một repository GitHub và đưa `index.html`, `app.js`, `exercises.js`, `workplace-exercises.js` cùng file README này vào thư mục gốc.
2. Mở **Settings → Pages** trong repository.
3. Ở mục **Build and deployment**, chọn **Deploy from a branch**, chọn nhánh `main` và thư mục `/ (root)`, rồi lưu.
4. Mở đường dẫn GitHub Pages hiện ở trang Settings → Pages.

GitHub Pages là hosting tĩnh; app lấy thư viện PGlite từ jsDelivr khi tải trang nên cần kết nối mạng ở lần mở. Toàn bộ câu SQL người học viết được chạy trong trình duyệt, trên dữ liệu mẫu của app.

## Dữ liệu và tiến độ

- Mở bài khác hoặc bấm **Đặt lại dữ liệu** sẽ nạp lại cơ sở dữ liệu mẫu của bài đang mở.
- Câu SQL đang viết, bộ lọc và tiến độ hoàn thành được lưu trong `localStorage` của trình duyệt.
- Dữ liệu mẫu chỉ có mục đích học tập. Có thể dùng `DROP`, `INSERT`, `UPDATE` và `DELETE`; đặt lại dữ liệu để khôi phục trạng thái ban đầu.
- Bài có kết quả tham khảo sẽ đối chiếu kết quả truy vấn với dữ liệu mẫu của bài.
- Tiến độ của bộ bài bán hàng mới được lưu riêng vì số bài cũ dẫn đến các đề khác.

## Cấu trúc

- `index.html` — giao diện responsive.
- `app.js` — khởi tạo PGlite, nạp dữ liệu và xử lý truy vấn.
- `exercises.js` — bộ bài bán hàng ban đầu và thứ tự học theo cấp độ.
- `workplace-exercises.js` — các bài bổ sung về dữ liệu bán lẻ và tình huống SQL đi làm.
