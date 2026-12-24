# Deploy website lên GitHub Pages

Repo đích: https://github.com/ntk223/nghiencuukhoahoc

Địa chỉ dự kiến sau khi workflow deploy thành công:
https://ntk223.github.io/nghiencuukhoahoc/

## Đặt mã nguồn vào repo

Giữ cấu trúc dưới đây ở gốc repo:

```text
.github/
  workflows/
    deploy.yml
.gitignore
DEPLOY_GITHUB.md
website/
  package.json
  package-lock.json
  vite.config.js
  index.html
  src/
  public/
  tests/
```

Workflow cũng hỗ trợ trường hợp nội dung `website/` nằm trực tiếp ở gốc repo.
Riêng `.github/workflows/deploy.yml` luôn phải nằm ở gốc repo, không để bên trong `website/`.
Nếu cả hai vị trí đều có package.json và package-lock.json thì ưu tiên `website/`.

Gói `noel-github-pages-source.zip` đi kèm đã có workflow và toàn bộ mã nguồn website mới nhất theo cấu trúc này, bao gồm ảnh, nhạc và model. Giải nén nội dung vào bản clone của repo rồi commit/push lên nhánh mặc định.

```sh
git clone https://github.com/ntk223/nghiencuukhoahoc.git
cd nghiencuukhoahoc
# Giải nén noel-github-pages-source.zip vào đây, không lồng thêm thư mục.
git add .github/workflows/deploy.yml .gitignore DEPLOY_GITHUB.md website
git commit -m "Add Christmas website and GitHub Pages deployment"
git push
```

Nếu repo đã có mã nguồn website ở gốc thì chỉ thêm workflow vào `.github/workflows/` và cập nhật các tệp website tương ứng; không cần tạo thêm bản `website/`.

## Bật Pages một lần

1. Mở **Settings → Pages** trong repo.
2. Ở **Build and deployment → Source**, chọn **GitHub Actions**.
3. Vào **Actions → Deploy Noel to GitHub Pages → Run workflow**, chọn nhánh mặc định và chạy. Các lần push tiếp theo lên nhánh mặc định sẽ tự deploy.
4. Link xuất bản nằm trong job **Deploy to GitHub Pages**, environment **github-pages**.

Không cần tạo personal access token hoặc secret riêng: các action dùng `GITHUB_TOKEN` của workflow. Nhánh deploy được lấy từ nhánh mặc định của repo, không cố định tên `main` hay `master`. Chạy workflow từ nhánh khác sẽ bỏ qua job build/deploy.

## Workflow làm gì

- Dùng Node.js 22 và npm cache theo package-lock.json.
- Cài dependency bằng `npm ci`, chạy `npm test` rồi build.
- Lấy `base_path` từ `actions/configure-pages`, truyền vào `vite build --base=...`. Với repo này, đường dẫn là `/nghiencuukhoahoc/`. Local vẫn giữ cấu hình `base: './'` hiện có.
- Upload đúng thư mục `dist/` rồi dùng `actions/deploy-pages` để xuất bản; không cần nhánh `gh-pages`.

Nếu bước **Configure GitHub Pages** báo không tìm thấy site, kiểm tra lại lựa chọn Source ở Settings → Pages và quyền quản trị của tài khoản. Nếu job đang chờ environment thì xem phần bảo vệ environment `github-pages` trong repo.

## Kiểm tra bản build theo đường dẫn Pages trên máy

Khi chia sẻ, tiêu đề tab và metadata Open Graph/Twitter đều là `nghiên cứu khoa học`, mô tả không nhắc tới nội dung bất ngờ. Nếu ứng dụng chat giữ preview cũ, dùng link phiên bản mới https://ntk223.github.io/nghiencuukhoahoc/?v=2. Nội dung trong tin nhắn đã gửi có thể vẫn giữ bản preview được lưu trước đó.

```sh
cd website
npm ci
npm test
npm run build -- --base=/nghiencuukhoahoc/
npm run preview -- --base=/nghiencuukhoahoc/ --port 4173
```

Mở http://127.0.0.1:4173/nghiencuukhoahoc/ để kiểm tra.
Trong trường hợp website nằm ở gốc repo, bỏ lệnh `cd website`.

## Tài liệu đối chiếu

- GitHub Pages custom workflows: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
- Vite GitHub Pages deployment: https://vite.dev/guide/static-deploy.html#github-pages

Theo dõi trạng thái build/deploy thực tế tại https://github.com/ntk223/nghiencuukhoahoc/actions.
