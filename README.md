# Khoan phụt TSF · Hạ lưu kênh COT

[Trang tổng quan](https://doancongbien96-beep.github.io/Khoan-Phut-TSF/) · [Kết quả](https://doancongbien96-beep.github.io/Khoan-Phut-TSF/#ket-qua) · [KT1-1](https://doancongbien96-beep.github.io/Khoan-Phut-TSF/#ho/KT1-1)

Website tĩnh tiếng Việt. Mở index.html trực tiếp hoặc xuất bản thư mục gốc qua GitHub Pages. Các biểu đồ, bộ lọc và ảnh nõn hoạt động không cần thư viện bên ngoài.

## Phạm vi

- 24 hố tại hai bãi theo danh mục thí nghiệm 29/12/2026. Số liệu phụt ngày 19/12/2026 có 20 hố.
- Ảnh KT1-1 đến khoảng 25,20 m, KT1-4 đến 33 m. Các hố khác chưa có ảnh trong phiên bản này.
- Xem mục Nguồn dữ liệu để đối chiếu chiều dài khoan, các mốc hiệu chỉnh và phạm vi áp dụng. Không dùng số liệu chưa đối chiếu để chốt khối lượng.

## Cập nhật

Dữ liệu công bố nằm trong `data.js`. Mỗi hố có mã id, bãi area, cao độ miệng z và nước ngầm gw (mRL), độ sâu depth (m). Giá trị thiếu dùng null hoặc mảng rỗng.

| Trường | Thứ tự dữ liệu từng dòng |
| --- | --- |
| water | Từ (m), đến (m), K (cm/s), với null trong cột K biểu thị mất nước |
| lu | Từ (m), đến (m), LU |
| grout | Từ (m), đến (m), vữa (lít), xi măng (kg), áp suất (bar), cấp phối |
| rock | Từ (m), đến (m), ký hiệu đới |

Cập nhật các nhãn ngày, nguồn và ảnh tham chiếu khi thay bảng. Kiểm tra lại trên cả hai bãi và từng hồ sơ trước khi xuất bản. Nhánh gh-pages chứa bản tĩnh đã phát hành. Không đưa bảng tính gốc và thông tin cá nhân vào kho công khai.
