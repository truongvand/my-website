# Full-Stack Task Manager App

Một ứng dụng web Full-Stack hoàn chỉnh gồm Frontend và Backend, hỗ trợ đăng ký/đăng nhập tài khoản, quản lý công việc cá nhân (Todo App) và lưu trữ dữ liệu an toàn vào cơ sở dữ liệu SQLite.

## 🛠 Công nghệ sử dụng
- **Frontend:** HTML5, Tailwind CSS, JavaScript (Vanilla JS với Fetch API)
- **Backend:** Node.js, Express.js
- **Database:** SQLite (file `database.sqlite` tự động khởi tạo)
- **Authentication:** BcryptJS (mã hóa mật khẩu) + Express Session

## 🚀 Hướng dẫn chạy thử trên máy cá nhân (Local)

1. Cài đặt các thư viện cần thiết:
   ```bash
   npm install
   ```

2. Khởi động ứng dụng:
   ```bash
   npm start
   ```

3. Mở trình duyệt và truy cập:
   `http://localhost:3000`

---

## ☁️ Hướng dẫn Deploy lên Internet (Render / Railway / Fly.io)

Để đưa ứng dụng này lên cloud cho mọi người cùng truy cập:

1. **Đưa code lên GitHub:**
   - Tạo một repository mới trên GitHub.
   - Chạy lệnh git:
     ```bash
     git init
     git add .
     git commit -m "Initial fullstack app"
     git branch -M main
     git remote add origin <URL_REPOSITORY_CUA_BAN>
     git push -u origin main
     ```

2. **Deploy lên Render (Miễn phí & Dễ nhất):**
   - Đăng nhập vào [Render](https://render.com) bằng tài khoản GitHub.
   - Chọn **New** -> **Web Service**.
   - Kết nối với repository GitHub của bạn.
   - Cấu hình:
     - **Build Command:** `npm install`
     - **Start Command:** `npm start`
   - Nhấn **Create Web Service** và chờ trong vài phút để Render deploy xong. Bạn sẽ nhận được một đường link công khai trực tuyến!
