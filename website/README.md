# Một góc Giáng sinh

Website tặng quà Noel: màn đếm ngược 5 giây → lau tuyết trên kính → cây thông và 5 hộp quà 3D → tìm đúng hộp → mở thiệp có lời chúc và 4 khung ảnh → treo ảnh lên cây.

Giao diện hiện tại bám bố cục ảnh Kenney mà người dùng cung cấp: làng Noel nhìn chéo từ trên xuống, nhà mái tuyết nhỏ bên trái và nhà mái xanh lớn bên phải, cây thông và vòng tàu ở sân giữa. Người tuyết, tuần lộc, đèn đường, ghế, xe trượt và các mảng tuyết/đá đặt quanh sân. Chỉ giữ hai cây phụ. Nền xanh xám giúp tách rõ tuyết trắng; thanh điều khiển và lời nhắc nhỏ ở mép màn hình.

Camera orthographic tự căn cả cụm làng vào khung nhìn, không dùng bố cục landing page. Trên điện thoại, các hộp quà trải rộng hơn ở sân trước để không che vùng chạm của nhau. Model dùng lại từ bộ Kenney Holiday Kit; các phần mái xanh, đá và tàu được bổ sung từ cùng bản CC0 đã ghim commit. Shadow map giữ ở 1024 px; pixel ratio giới hạn 1.5 trên máy tính và 1.25 trên điện thoại. Đường ray/tàu là mô hình tĩnh, tuyết vẫn rơi nhiều lớp.

Cây thông chính được tăng kích thước thêm khoảng 33% so với bố cục làng trước đó; đèn và ngôi sao phóng theo cùng tỷ lệ. Sân có lối đi ghép từ model gỗ phủ tuyết, thêm các cụm tuyết và đá quanh rìa, cùng vân nền nhẹ. Các miếng lối đi dùng instancing, những model trang trí dùng chung geometry/material; không thêm cây phụ hoặc đèn chiếu sáng. Chi tiết rìa sân không tham gia căn camera để giữ độ nổi bật của cụm chính.

Để các lớp tuyết không chìm vào nền, mặt đất dùng xanh xám dịu. Ánh sáng môi trường và exposure được hạ, ánh nắng chiếu xiên tạo độ chênh giữa mặt sáng và mặt khuất. Sương mù bắt đầu sau cụm làng, không phủ nhạt các model chính. Không thêm đèn chiếu sáng hoặc lượt hậu kỳ.

## Chạy trên máy

```sh
npm ci
npm run dev
```

Mở địa chỉ Local mà Vite in ra. Build bản tĩnh bằng `npm run build`; nội dung xuất ra `dist/`. `npm run preview` xem thử bản build; `npm test` kiểm tra quy tắc chọn quà.

## Deploy GitHub Pages

Đã có workflow ở `../.github/workflows/deploy.yml` cho repo `ntk223/nghiencuukhoahoc`. Workflow tự nhận website ở thư mục `website/` hoặc gốc repo, chạy tests, build theo base path GitHub Pages rồi deploy khi push lên nhánh mặc định. Xem `../DEPLOY_GITHUB.md` để bật Pages và đưa mã nguồn lên repo. Trạng thái chạy thực tế nằm trong tab Actions của repo.

## Thay ảnh và lời chúc

Chỉnh `public/content.json`:

- `recipientName`: tên người nhận.
- `senderName`: chữ ký.
- `greeting`, `letter`, `closing`: tiêu đề và nội dung lời chúc.
- `photos`: đúng 4 mục, mỗi mục có `src` và `caption`.

Đã thêm 4 ảnh do người dùng cung cấp theo đúng thứ tự gửi, lưu tại `public/photos/photo-1.jpg` đến `photo-4.jpg`, và đặt tên người nhận là Phương Linh. Ảnh gốc được sao chép nguyên vẹn. Khi muốn thay ảnh:

1. Đặt `photo-1.jpg` đến `photo-4.jpg` trong `public/photos/`.
2. Đổi `src` tương ứng thành `photos/photo-1.jpg`, v.v. Không thêm `public/` vào URL.
3. Build và phát hành lại. Ưu tiên ảnh dọc hoặc vuông, khoảng 1200 px chiều dài.

Nếu ảnh không tải được, trang tự giữ khung trống. Nội dung hiện có là lời chúc mẫu có thể thay.

Lời thiệp hiện viết theo vai một người mới quen, có vài câu đùa nhẹ về ông già Noel và việc tìm hộp quà, không nhận có kỷ niệm chung hoặc dùng lời lẽ quá tình cảm. Chữ ký là “Người bày ra mấy hộp quà”; tiêu đề, chú thích ảnh, bìa và lời kết cùng giọng điệu vui vẻ này.

## Hoạt động

- Khi mở trang, hiện màn nền trắng với dòng “Không có tài liệu gì đâu =))))” và đếm 5 → 1. Sau 5 giây tự chuyển sang màn tuyết trong cùng trang. Lớp tuyết luôn kín sẵn sau màn đếm; cảnh chính bị ẩn thêm cho đến nét lau đầu tiên (hoặc nút mở nhanh), tránh lộ cảnh trong lúc chuyển màn. Nội dung cảnh được tải ở nền; thao tác lau/mở và nhạc chưa được kích hoạt trong lúc đếm. Đồng hồ dựa trên thời gian đã trôi qua để không cộng thêm giây khi trình duyệt hạn chế tab nền. Nút trải nghiệm lại cũng bắt đầu lại từ màn đếm.
- Màn mở đầu dùng ảnh tuyết 3D low-poly được tạo riêng, đồng bộ với các model trong làng, lưu tại `public/images/snow-lowpoly.png`. Giao diện chỉ hiện biểu tượng bàn tay di chuyển gợi ý lau, bông tuyết nhỏ ở góc và nút mũi tên mở nhanh; hướng dẫn và trạng thái vẫn có cho trình đọc màn hình. Hiệu ứng lau dùng ScratchCard, có điều chỉnh tọa độ và lấy mẫu phần trăm cho màn hình độ phân giải cao. Ảnh được cắt theo khung hình thay vì kéo méo trên điện thoại; đổi kích thước vẫn giữ vùng đã lau. Tuyết tự tan sau khi lau khoảng 45% diện tích; nút mở nhanh hỗ trợ bàn phím.
- Cảnh dùng Three.js để tải model GLB tạo sẵn. Cả 5 hộp đều có node nắp riêng, giữ mở sau khi chọn.
- Tuyết rơi có 3 lớp 3D gần/xa và một lớp bông tuyết tiền cảnh, trôi nhẹ theo gió. Nút bông tuyết bật/tắt đồng thời tất cả các lớp. Số hạt giảm trên điện thoại; cài đặt giảm chuyển động của hệ thống được tôn trọng.
- Mỗi lần tải trang chọn ngẫu nhiên đúng 1 hộp thắng, cố định suốt lượt chơi. Mở sai được thử tiếp; sau khi thắng không mở thêm hộp. Các hộp chỉ hiện số thứ tự, không có nhãn chữ cạnh hộp. Sau khi mở hộp rỗng, hiện thông báo “Hộp này trống rồi, Phương Linh chọn hộp khác đê!!!!” trong 5,5 giây; thông báo cũ ẩn khi chọn hộp tiếp theo. Kết quả có hỗ trợ trình đọc màn hình.
- Thiệp dùng StPageFlip, 6 trang chứa bìa, lời chúc, 4 khung ảnh và lời kết. Có nút lật, phím mũi tên và nút đóng/Escape. Đã bỏ hướng dẫn lật trang và đoạn chú thích lớn bên dưới mỗi cặp ảnh; vẫn giữ chú thích nhỏ trong khung ảnh. Bìa cuối dùng nền đỏ trầm và chữ kem sáng; chữ trên trang lời kết cũng được làm đậm hơn.
- Ngay khi thiệp mở, 4 ảnh được treo sẵn lên cây phía sau thiệp, ở kích thước đầy đủ và không chờ đọc hết. Đóng thiệp ở bất kỳ trang nào cũng có thể bấm ảnh để xem. Nút cây thông ở bìa cuối chỉ đưa người xem về cảnh. Ảnh treo là các khung 3D, dây treo và texture thu nhỏ 192 × 288; khi bấm sẽ mở ảnh gốc trong khung xem lớn, có nút trước/sau, phím mũi tên và Escape. Đọc lại thiệp không tạo thêm khung ảnh. Trên điện thoại, camera chuẩn bị góc nhìn gần cây ngay lúc thiệp mở để khi đóng có thể chạm ảnh dễ dàng; đổi chiều màn hình vẫn giữ ảnh gắn với cây.
- Có nút đọc lại thiệp, trải nghiệm lại, chế độ giảm chuyển động theo cài đặt hệ thống, và cảnh dự phòng nếu WebGL không khả dụng.
- Nhạc Giáng sinh không lời dài 60 giây được tạo riêng bằng Sound, lưu tại `public/audio/christmas-village.mp3` và phát lặp ở âm lượng 30%. Nhạc bắt đầu sau thao tác lau tuyết hoặc bấm mở; nếu trình duyệt chưa cho phát, có thể dùng nút nhạc. Nút cạnh nút tuyết rơi cho phép bật/tắt và nhớ lựa chọn trên trình duyệt. Nhạc tạm dừng khi trang bị ẩn.
- Nội dung, nhạc và font phục vụ từ chính website. Không dùng dịch vụ ảnh, phân tích truy cập hoặc webcam.

## Nguồn

Xem `CREDITS.md`. Bộ mã nguồn tham khảo nguyên gốc nằm ở `../references/`.

- `src/outdoor-scene.js`: khung cảnh, nhà ghép từ model gốc, ánh sáng và tuyết.
- `src/tree-photos.js`: các khung ảnh treo, vị trí vùng chạm và hộp xem ảnh gốc.
- `src/intro-countdown.js`: đồng hồ đếm 5 giây trước màn tuyết.
- `src/scene-theme.css`: giao diện sáng, thanh điều khiển và khung thiệp.
- `src/card.css`: kiểu giấy và bố cục của StPageFlip.
- `public/models/OUTDOOR-ASSETS.json`: nguồn, commit và checksum của các model bổ sung.
