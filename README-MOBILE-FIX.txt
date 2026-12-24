Sửa cho iPhone 7 Plus / iOS 15:
- assets/index-ios15.js: bản đang chạy, chuyển sang cú pháp Safari 15
- index.html: thêm roundRect cho iOS < 16
- assets/office-ui.*: xử lý <dialog> trên iOS < 15.4
Đã cập nhật cả thư mục gốc và dist/. Không cần npm run build.
LƯU Ý: src/ đang cũ hơn bản chạy, build lại từ src/ sẽ mất tính năng và mất bản sửa.
