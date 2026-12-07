import { engineeringLessons, engineeringSeed, engineeringTables } from "./engineering-exercises.js?v=2";

const tables = {
  ...engineeringTables,
  customers: "Khách hàng, khu vực và ngày đăng ký. Một số email hoặc khu vực bị thiếu.",
  orders: "Mỗi dòng là một đơn, nhận diện bằng order_id. customer_id nối với customers. total là số tiền trên đơn (nghìn đồng). paid là đã thanh toán, pending là đang chờ, cancelled là đã hủy.",
  order_items: "Mỗi dòng là một sản phẩm trong đơn. order_id nối với orders, product_id nối với products. Giá trị dòng là quantity × unit_price (nghìn đồng).",
  products: "Danh mục sản phẩm, giá và lượng tồn kho.",
  payments: "Mỗi dòng là một lần thanh toán. Một order_id có thể lặp nếu đơn trả nhiều lần hoặc thanh toán lại. amount tính bằng nghìn đồng. Chỉ success là đã thu tiền.",
  sales_reps: "Nhân viên bán hàng và quản lý trực tiếp.",
  staging_customers: "Dữ liệu khách hàng nhập thô, gồm email lặp, chữ hoa và khoảng trắng.",
  stock_receipts: "Các đợt nhập hàng cần đối chiếu với danh mục."
};

const dataOverview = {
  customers: "Khi khách đăng ký, nhân viên lưu tên, email, khu vực và ngày đăng ký. Chẳng hạn, Linh ở khu vực Bắc; hồ sơ của Hà chưa có email.",
  orders: "Nhân viên cửa hàng lưu mỗi đơn với ngày đặt, số tiền và tình trạng thanh toán. Ví dụ, đơn 101 đã thanh toán đủ 500 nghìn đồng.",
  order_items: "Cửa hàng ghi riêng từng món khách mua. Đơn 101 gồm một bàn phím giá 320 nghìn đồng và một chuột giá 180 nghìn đồng.",
  products: "Nhân viên kho lưu lượng hàng còn lại theo từng sản phẩm. Ban đầu kho có 8 bàn phím và đã hết chuột.",
  payments: "Thu ngân ghi riêng từng lần nhận tiền. Ví dụ, đơn 101 được trả thành hai khoản, 200 và 300 nghìn đồng.",
  sales_reps: "Cửa hàng lưu ai quản lý trực tiếp từng nhân viên bán hàng. Mai quản lý Minh, còn Minh quản lý Hà.",
  staging_customers: "Nhân viên nhập một danh sách liên hệ từ bên ngoài trước khi đưa vào danh bạ. Email của Linh xuất hiện hai lần với cách viết khác nhau và có vài dòng bỏ trống email.",
  stock_receipts: "Khi hàng về, nhân viên kho ghi mã hàng và số lượng thực nhận. Đợt nhập này có mã 7, dù mã đó chưa xuất hiện trong danh mục."
};

const businessNeeds = {
  "NULL và CASE": ["Bộ phận chăm sóc khách cần báo cáo khu vực của từng khách. Khách thiếu khu vực phải được ghi là Chưa rõ.", "Nhân viên kho cần gắn nhãn tồn kho cho mỗi sản phẩm. Tồn bằng 0 là Hết hàng, từ 1 đến 4 là Sắp hết, còn lại là Còn hàng."],
  "Ngày tháng trong báo cáo": ["Kế toán đang khóa sổ tháng 2/2025 và cần danh sách đơn của riêng tháng đó.", "Đội vận hành muốn biết từng đơn được đặt bao nhiêu ngày sau khi khách đăng ký."],
  "Chuẩn hóa dữ liệu": ["Danh sách khách nhập từ bên ngoài bị lẫn chữ hoa, khoảng trắng và email bỏ trống. Hãy chuẩn hóa từng dòng cho lần nhập tiếp theo, giữ dấu hiệu thiếu email.", "Đội chăm sóc khách muốn biết mỗi khách có email đang dùng tên miền nào."],
  "Tập hợp và đối soát": ["Thu ngân cần tìm mọi đơn chưa có lần thanh toán thành công, kể cả đơn đã thử thanh toán nhưng thất bại.", "Nhân viên kho cần tìm mã hàng mới nhập nhưng chưa thấy trong danh mục."],
  "Gộp và loại bản ghi trùng": ["Danh sách liên hệ nhập nhiều lần có email trùng nhau sau khi chuẩn hóa. Giữ bản ghi mới nhất theo ngày, ưu tiên mã nhập lớn hơn nếu trùng ngày, và bỏ email trống.", "Nhân viên cần danh sách email xuất hiện nhiều lần và số lần xuất hiện. Coi chữ hoa, chữ thường và khoảng trắng đầu cuối là khác biệt định dạng."],
  "Chỉ số bán hàng": ["Quản lý muốn báo cáo theo tháng về tổng số đơn và tỷ lệ đã thanh toán. Tỷ lệ tính trên mọi đơn và làm tròn hai chữ số.", "Quản lý cần biết giá trị trung bình của đơn đã thanh toán theo khu vực. Bỏ khách thiếu khu vực và làm tròn hai chữ số."],
  "Chống nhân dòng khi JOIN": ["Thu ngân muốn đối chiếu số tiền trên từng đơn với số đã thu thành công. Đơn chưa thu vẫn có mặt với số đã thu bằng 0.", "Kế toán cần đối chiếu giá trị hàng và tiền thu ở từng đơn đã thanh toán. Một đơn có thể có nhiều mặt hàng lẫn nhiều lần trả tiền, nên mỗi khoản chỉ được cộng một lần."],
  "Lịch báo cáo và tháng trống": ["Quản lý cần doanh thu đã thanh toán của từng ngày từ 01/01 đến 08/01/2025. Ngày không bán được hàng vẫn hiện số 0. Xếp từ ngày sớm đến ngày muộn.", "Quản lý cần doanh thu đã thanh toán của từng tháng trong nửa đầu năm 2025, kể cả tháng doanh thu bằng 0. Xếp từ tháng sớm đến tháng muộn."],
  "Xếp hạng theo nhóm": ["Đội chăm sóc khách chọn đúng một đơn đã thanh toán có giá trị cao nhất cho mỗi khách. Nếu đồng hạng, chọn mã đơn nhỏ hơn.", "Đội định giá muốn thấy từng sản phẩm đứng hạng mấy trong danh mục theo giá giảm dần. Giá bằng nhau cùng hạng, hạng tiếp theo không bỏ số."],
  "So sánh theo thời gian": ["Quản lý muốn xem doanh thu đã thanh toán của từng tháng có phát sinh và mức chênh với tháng có doanh thu liền trước. Tháng đầu chưa có mức chênh.", "Nhân viên muốn làm mượt giá trị mua của từng khách. Với mỗi đơn đã thanh toán, lấy trung bình của đơn đó và tối đa hai đơn đã thanh toán ngay trước đó; xét ngày rồi mã đơn. Làm tròn hai chữ số."],
  "CTE đệ quy và phân cấp": ["Trưởng phòng muốn biết mọi người dưới quyền nhân viên số 1 và họ cách người đó bao nhiêu cấp. Không đưa chính nhân viên số 1 vào danh sách.", "Mỗi nhân viên có tối đa một quản lý trực tiếp. Lần từ nhân viên số 4 lên đến người đứng đầu và ghi rõ số bước, bắt đầu từ 0."],
  "Cohort và khách mua lại": ["Đội giữ chân khách muốn biết số người đã mua, số người có thêm đơn đã thanh toán trong 30 ngày kể từ lần đầu, và tỷ lệ mua lại. Tính cả đơn cùng ngày có mã lớn hơn. Làm tròn tỷ lệ hai chữ số.", "Đội giữ chân khách muốn xem quy mô mỗi nhóm đăng ký theo tháng và doanh thu đã thanh toán trong 30 ngày đầu. Tính từ ngày đăng ký tới trước ngày thứ 30 và giữ cả khách chưa mua."],
  "Chất lượng dữ liệu và kiểm toán": ["Kế toán nghi một số đơn có tổng ghi sẵn khác với tổng giá từng món nhân số lượng. Tìm các đơn bị lệch và cho thấy cả hai số để đối chiếu.", "Kế toán nghi một số đơn đánh dấu đã thanh toán dù số thực thu chưa đủ. Tìm các đơn đó và xác định số tiền còn thiếu."],
  "Ghi dữ liệu an toàn và UPSERT": ["Kho nhận hàng từ danh sách nhập. Mã đã tồn tại thì cộng thêm số nhập. Mã mới thì tạo hàng tên Hàng mới, danh mục Chờ phân loại, giá 0. Trả lại tồn mới của các mã vừa xử lý.", "Kho cần xuất 3 sản phẩm mã 4. Chỉ trừ tồn nếu còn đủ, kiểm tra và cập nhật cùng một thao tác, rồi xác nhận tồn sau khi xuất."],
  "Giao dịch và SAVEPOINT": ["Kho cần lưu việc nhập thêm 2 sản phẩm mã 1, nhưng chỉ thử xuất 1 sản phẩm mã 4. Dùng điểm lưu để hoàn tác lần xuất thử, chốt giao dịch và kiểm tra tồn của cả hai mã.", "Đơn 110 đang chờ. Hãy chốt đơn thành đã thanh toán và trừ kho theo các mặt hàng của đơn trong cùng giao dịch. Sau khi chốt, xác nhận trạng thái đơn và tồn mới."],
  "Views phục vụ báo cáo": ["Đội báo cáo thường xuyên tra cứu đơn đã thanh toán. Tạo view paid_orders để dùng lại và đọc dữ liệu từ view đó.", "Quản lý cần dùng lại báo cáo doanh thu đã thanh toán theo ngày. Tạo view daily_revenue rồi đọc báo cáo từ view."],
  "Chỉ mục theo tình huống": ["Nhân viên thường xem lịch sử theo khách rồi theo ngày. Tạo chỉ mục orders_customer_date_idx hỗ trợ kiểu tra cứu này và kiểm tra định nghĩa đã lưu.", "Nhân viên thường tìm đơn đang chờ theo ngày. Tạo chỉ mục orders_pending_date_idx chỉ gồm các đơn đang chờ và kiểm tra định nghĩa đã lưu."],
  "Đọc kế hoạch truy vấn": ["Đội dữ liệu muốn xem cách PostgreSQL tìm mã của các đơn đang chờ. Dùng EXPLAIN với phần chi phí tắt.", "Đội dữ liệu muốn xem cách PostgreSQL tìm mã đơn trong tháng 2/2025. Lọc trực tiếp theo khoảng từ đầu tháng 2 đến trước đầu tháng 3 và xem EXPLAIN với phần chi phí tắt."],
  "Báo cáo nhiều cấp": ["Quản lý cần doanh thu đã thanh toán từng khu vực cùng một dòng tổng toàn bộ. Phân biệt khách chưa rõ khu vực với dòng tổng.", "Quản lý cần doanh thu đã thanh toán theo tháng, tổng từng năm và tổng toàn kỳ trong cùng báo cáo. Dùng mức nhóm để phân biệt các dòng tổng."]
};

function seedSales(id) {
  return `
    CREATE TABLE sales_reps (rep_id int PRIMARY KEY, rep_name text, manager_id int REFERENCES sales_reps);
    INSERT INTO sales_reps VALUES (1,'Mai',NULL),(2,'Minh',1),(3,'An',1),(4,'Hà',2);
    CREATE TABLE customers (customer_id int PRIMARY KEY, customer_name text NOT NULL, email text, region text, signed_up date NOT NULL);
    INSERT INTO customers VALUES
      (1,'Linh','linh@example.com','Bắc','2025-01-02'),
      (2,'Sơn','son@example.com','Nam','2025-01-04'),
      (3,'Hà',NULL,'Bắc','2025-02-01'),
      (4,'Mỹ','my@example.com',NULL,'2025-02-18'),
      (5,'Bình','binh@example.com','Nam','2025-03-02'),
      (6,'An','an@example.com','Trung','2025-03-18');
    CREATE TABLE products (product_id int PRIMARY KEY, product_name text NOT NULL, category text NOT NULL, price int NOT NULL, stock int NOT NULL CHECK (stock >= 0));
    INSERT INTO products VALUES
      (1,'Bàn phím','Phụ kiện',320,8),(2,'Chuột','Phụ kiện',180,0),
      (3,'Màn hình','Thiết bị',1450,4),(4,'Loa','Thiết bị',870,7),
      (5,'Giá đỡ','Phụ kiện',230,3),(6,'Cáp','Phụ kiện',90,20);
    CREATE TABLE orders (order_id int PRIMARY KEY, customer_id int NOT NULL REFERENCES customers, sales_rep_id int NOT NULL REFERENCES sales_reps(rep_id), order_date date NOT NULL, status text NOT NULL, total int NOT NULL);
    INSERT INTO orders VALUES
      (101,1,2,'2025-01-05','paid',500),(102,2,3,'2025-01-08','paid',320),
      (103,1,2,'2025-01-28','paid',1450),(104,3,4,'2025-02-03','pending',870),
      (105,2,3,'2025-02-14','paid',360),(106,4,2,'2025-02-15','cancelled',320),
      (107,1,4,'2025-02-22','paid',550),(108,5,4,'2025-03-07','paid',180),
      (109,3,2,'2025-03-10','paid',${870 + id}),(110,5,3,'2025-03-14','pending',230),
      (111,6,3,'2025-03-27','paid',230);
    CREATE TABLE order_items (order_id int REFERENCES orders, product_id int REFERENCES products, quantity int NOT NULL CHECK (quantity > 0), unit_price int NOT NULL, PRIMARY KEY(order_id,product_id));
    INSERT INTO order_items VALUES
      (101,1,1,320),(101,2,1,180),(102,1,1,320),(103,3,1,1450),
      (104,4,1,870),(105,2,2,180),(106,1,1,320),(107,1,1,320),
      (107,5,1,230),(108,2,1,180),(109,4,1,870),(110,5,1,230),(111,5,1,230);
    CREATE TABLE payments (payment_id int PRIMARY KEY, order_id int NOT NULL REFERENCES orders, paid_at date NOT NULL, amount int NOT NULL, status text NOT NULL);
    INSERT INTO payments VALUES
      (1,101,'2025-01-05',200,'success'),(2,101,'2025-01-05',300,'success'),
      (3,102,'2025-01-08',320,'success'),(4,103,'2025-01-28',1450,'success'),
      (5,104,'2025-02-04',870,'failed'),(6,105,'2025-02-14',360,'success'),
      (7,107,'2025-02-22',550,'success'),(8,108,'2025-03-07',180,'success'),
      (9,109,'2025-03-11',870,'success'),(10,111,'2025-03-27',230,'success');
    CREATE TABLE staging_customers (import_id int PRIMARY KEY, email text, imported_at date NOT NULL);
    INSERT INTO staging_customers VALUES
      (1,'  LINH@example.com ','2025-01-02'),(2,'linh@example.com','2025-01-03'),
      (3,' SON@example.com ','2025-02-01'),(4,'  ','2025-02-09'),(5,NULL,'2025-02-12'),
      (6,'an@example.com','2025-03-12');
    CREATE TABLE stock_receipts (product_id int PRIMARY KEY, received int NOT NULL);
    INSERT INTO stock_receipts VALUES (1,${id % 8 + 2}),(4,3),(7,5);
  `;
}

const lessons = [
  ["Cơ bản", "NULL và CASE", "Điền khu vực còn thiếu", ["customers"], "Trả về customer_id và region_label. Dùng 'Chưa rõ' cho khu vực NULL.", "SELECT customer_id, COALESCE(region, 'Chưa rõ') AS region_label FROM customers"],
  ["Cơ bản", "NULL và CASE", "Phân loại hàng tồn", ["products"], "Trả về product_id và stock_status. Dùng 'Hết hàng' nếu tồn bằng 0, 'Sắp hết' nếu tồn từ 1 đến 4, còn lại là 'Còn hàng'.", "SELECT product_id, CASE WHEN stock = 0 THEN 'Hết hàng' WHEN stock < 5 THEN 'Sắp hết' ELSE 'Còn hàng' END AS stock_status FROM products"],
  ["Cơ bản", "Ngày tháng trong báo cáo", "Lọc kỳ kế toán", ["orders"], "Trả về order_id và order_date của tất cả đơn trong tháng 2/2025.", "SELECT order_id, order_date FROM orders WHERE order_date >= DATE '2025-02-01' AND order_date < DATE '2025-03-01'"],
  ["Cơ bản", "Ngày tháng trong báo cáo", "Số ngày từ đăng ký đến đặt hàng", ["customers", "orders"], "Trả về order_id và days_since_signup cho từng đơn, tính bằng ngày đặt trừ ngày đăng ký của khách.", "SELECT o.order_id, o.order_date - c.signed_up AS days_since_signup FROM orders o JOIN customers c USING (customer_id)"],
  ["Cơ bản", "Chuẩn hóa dữ liệu", "Làm sạch email nhập thô", ["staging_customers"], "Trả về import_id và normalized_email. Xóa khoảng trắng đầu cuối, chuyển về chữ thường, đổi chuỗi rỗng thành NULL.", "SELECT import_id, NULLIF(LOWER(TRIM(email)), '') AS normalized_email FROM staging_customers"],
  ["Cơ bản", "Chuẩn hóa dữ liệu", "Trích tên miền email", ["customers"], "Trả về customer_id và email_domain. Lấy phần sau @ của các khách có email.", "SELECT customer_id, SPLIT_PART(email, '@', 2) AS email_domain FROM customers WHERE email IS NOT NULL"],
  ["Trung cấp", "Tập hợp và đối soát", "Đơn chưa thu được tiền", ["orders", "payments"], "Dùng EXCEPT lấy order_id của đơn không có lần thanh toán thành công.", "SELECT order_id FROM orders EXCEPT SELECT order_id FROM payments WHERE status = 'success'"],
  ["Trung cấp", "Tập hợp và đối soát", "Mã hàng nhập nhưng chưa có danh mục", ["stock_receipts", "products"], "Trả về product_id xuất hiện trong stock_receipts nhưng chưa có trong products.", "SELECT product_id FROM stock_receipts EXCEPT SELECT product_id FROM products"],
  ["Trung cấp", "Gộp và loại bản ghi trùng", "Giữ bản ghi email mới nhất", ["staging_customers"], "Chuẩn hóa email bằng LOWER(TRIM(email)), loại email trống hoặc NULL. Trả về normalized_email và import_id mới nhất theo imported_at. Nếu cùng ngày, giữ import_id lớn hơn.", `
    SELECT DISTINCT ON (LOWER(TRIM(email))) LOWER(TRIM(email)) AS normalized_email, import_id
    FROM staging_customers WHERE NULLIF(TRIM(email), '') IS NOT NULL
    ORDER BY LOWER(TRIM(email)), imported_at DESC, import_id DESC`],
  ["Trung cấp", "Gộp và loại bản ghi trùng", "Phát hiện email lặp", ["staging_customers"], "Trả về normalized_email và duplicate_count cho email lặp sau khi bỏ khoảng trắng, đổi chữ thường và bỏ giá trị trống.", `
    SELECT LOWER(TRIM(email)) AS normalized_email, COUNT(*) AS duplicate_count FROM staging_customers
    WHERE NULLIF(TRIM(email), '') IS NOT NULL GROUP BY 1 HAVING COUNT(*) > 1`],
  ["Trung cấp", "Chỉ số bán hàng", "Tỷ lệ đơn thanh toán theo tháng", ["orders"], "Trả về month_start (kiểu date), total_orders và paid_pct. Mẫu số gồm mọi trạng thái. paid_pct là phần trăm làm tròn đến hai chữ số.", `
    SELECT DATE_TRUNC('month',order_date)::date AS month_start, COUNT(*) AS total_orders,
      ROUND(100.0 * COUNT(*) FILTER (WHERE status='paid') / COUNT(*), 2) AS paid_pct
    FROM orders GROUP BY 1`],
  ["Trung cấp", "Chỉ số bán hàng", "Giá trị đơn trung bình theo khu vực", ["customers", "orders"], "Trả về region và avg_order_value từ đơn paid của khách có khu vực. Làm tròn trung bình đến hai chữ số.", `
    SELECT c.region, ROUND(AVG(o.total),2) AS avg_order_value
    FROM orders o JOIN customers c USING(customer_id)
    WHERE o.status='paid' AND c.region IS NOT NULL GROUP BY c.region`],
  ["Nâng cao", "Chống nhân dòng khi JOIN", "Đối chiếu tiền đã thu", ["orders", "payments"], "Trả về order_id, total và collected cho mọi đơn. collected chỉ cộng thanh toán success và bằng 0 nếu chưa thu.", `
    WITH collected AS (SELECT order_id, SUM(amount) AS collected FROM payments WHERE status='success' GROUP BY order_id)
    SELECT o.order_id, o.total, COALESCE(p.collected,0) AS collected FROM orders o LEFT JOIN collected p USING(order_id)`],
  ["Nâng cao", "Chống nhân dòng khi JOIN", "So giá trị hàng với tiền đã thu", ["orders", "order_items", "payments"], "Với các đơn paid, trả về order_id, line_total và collected. Tính tổng giá trị dòng hàng và thanh toán success riêng từng đơn trước khi nối.", `
    WITH items AS (SELECT order_id, SUM(quantity*unit_price) AS line_total FROM order_items GROUP BY order_id),
    cash AS (SELECT order_id, SUM(amount) AS collected FROM payments WHERE status='success' GROUP BY order_id)
    SELECT o.order_id, i.line_total, COALESCE(c.collected,0) AS collected FROM orders o JOIN items i USING(order_id)
    LEFT JOIN cash c USING(order_id) WHERE o.status='paid'`],
  ["Nâng cao", "Lịch báo cáo và tháng trống", "Lịch doanh thu đủ ngày", ["orders"], "Tạo lịch từ 01/01 đến 08/01/2025. Trả về calendar_day (date) và revenue từ đơn paid, điền 0 cho ngày trống. Xếp ngày tăng dần.", `
    SELECT d.day::date AS calendar_day, COALESCE(SUM(o.total),0) AS revenue
    FROM GENERATE_SERIES(DATE '2025-01-01', DATE '2025-01-08', INTERVAL '1 day') AS d(day)
    LEFT JOIN orders o ON o.order_date=d.day::date AND o.status='paid' GROUP BY 1 ORDER BY 1`, true],
  ["Nâng cao", "Lịch báo cáo và tháng trống", "Doanh thu đủ tháng trong nửa đầu năm", ["orders"], "Trả về month_start (date) và revenue cho tháng 1 đến tháng 6/2025. Doanh thu chỉ từ đơn paid, tháng trống bằng 0. Xếp tháng tăng dần.", `
    SELECT m.month::date AS month_start, COALESCE(SUM(o.total),0) AS revenue
    FROM GENERATE_SERIES(DATE '2025-01-01', DATE '2025-06-01', INTERVAL '1 month') AS m(month)
    LEFT JOIN orders o ON o.order_date>=m.month AND o.order_date<m.month+INTERVAL '1 month' AND o.status='paid'
    GROUP BY 1 ORDER BY 1`, true],
  ["Nâng cao", "Xếp hạng theo nhóm", "Đơn lớn nhất từng khách", ["orders"], "Với khách có đơn paid, lấy customer_id, order_id và total của đúng một đơn paid lớn nhất. Nếu bằng tiền, lấy order_id nhỏ hơn.", `
    WITH ranked AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY total DESC, order_id) AS rn FROM orders WHERE status='paid')
    SELECT customer_id,order_id,total FROM ranked WHERE rn=1`],
  ["Nâng cao", "Xếp hạng theo nhóm", "Xếp hạng giá trong danh mục", ["products"], "Trả về category, product_id, price và price_rank. Dùng DENSE_RANK theo giá giảm dần trong từng danh mục.", `
    SELECT category, product_id, price, DENSE_RANK() OVER (PARTITION BY category ORDER BY price DESC) AS price_rank FROM products`],
  ["Nâng cao", "So sánh theo thời gian", "Tăng giảm doanh thu theo tháng", ["orders"], "Từ đơn paid, lấy month_start (date), revenue và revenue_change so với tháng có doanh thu liền trước. Tháng đầu có revenue_change NULL.", `
    WITH monthly AS (SELECT DATE_TRUNC('month',order_date)::date AS month_start,SUM(total) AS revenue FROM orders WHERE status='paid' GROUP BY 1)
    SELECT month_start,revenue,revenue-LAG(revenue) OVER (ORDER BY month_start) AS revenue_change FROM monthly`],
  ["Nâng cao", "So sánh theo thời gian", "Trung bình trượt ba đơn", ["orders"], "Với các đơn paid, trả về order_id và moving_average là trung bình giá trị của đơn hiện tại và tối đa hai đơn paid trước của cùng khách. Xếp cửa sổ theo ngày rồi mã đơn. Làm tròn hai chữ số.", `
    SELECT order_id,ROUND(AVG(total) OVER (PARTITION BY customer_id ORDER BY order_date,order_id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW),2) AS moving_average
    FROM orders WHERE status='paid'`],
  ["Nâng cao", "CTE đệ quy và phân cấp", "Tìm toàn bộ cấp dưới", ["sales_reps"], "Dùng CTE đệ quy lấy rep_id và depth của mọi cấp dưới của nhân viên 1. Cấp dưới trực tiếp có depth 1. Bỏ nhân viên 1 khỏi kết quả.", `
    WITH RECURSIVE hierarchy AS (SELECT rep_id,1 AS depth FROM sales_reps WHERE manager_id=1 UNION ALL
      SELECT r.rep_id,h.depth+1 FROM sales_reps r JOIN hierarchy h ON r.manager_id=h.rep_id)
    SELECT rep_id,depth FROM hierarchy`],
  ["Nâng cao", "CTE đệ quy và phân cấp", "Lần ngược chuỗi quản lý", ["sales_reps"], "Dùng CTE đệ quy lấy rep_id và hops bắt đầu từ nhân viên 4 (hops 0), rồi theo manager_id lên tới người đứng đầu.", `
    WITH RECURSIVE chain AS (SELECT rep_id,manager_id,0 AS hops FROM sales_reps WHERE rep_id=4 UNION ALL
      SELECT r.rep_id,r.manager_id,c.hops+1 FROM sales_reps r JOIN chain c ON r.rep_id=c.manager_id)
    SELECT rep_id,hops FROM chain`],
  ["Pro SQL", "Cohort và khách mua lại", "Tỷ lệ mua lại trong 30 ngày", ["orders"], "Trả về buyer_count, repeat_buyer_count và repeat_pct (hai chữ số). Người mua có ít nhất một đơn paid. Mua lại là có một đơn paid khác trong 30 ngày kể từ đơn paid đầu, tính cả ngày đầu nếu mã đơn lớn hơn.", `
    WITH firsts AS (SELECT DISTINCT ON (customer_id) customer_id,order_id,order_date FROM orders WHERE status='paid' ORDER BY customer_id,order_date,order_id),
    flags AS (SELECT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id=f.customer_id AND o.status='paid'
      AND (o.order_date,o.order_id)>(f.order_date,f.order_id) AND o.order_date<=f.order_date+30) AS repeated FROM firsts f)
    SELECT COUNT(*) AS buyer_count,COUNT(*) FILTER(WHERE repeated) AS repeat_buyer_count,
      ROUND(100.0*COUNT(*) FILTER(WHERE repeated)/NULLIF(COUNT(*),0),2) AS repeat_pct FROM flags`],
  ["Pro SQL", "Cohort và khách mua lại", "Doanh thu 30 ngày theo cohort đăng ký", ["customers", "orders"], "Trả về cohort_month (date), customer_count và revenue_30d theo tháng đăng ký. Tính tiền đơn paid từ ngày đăng ký đến trước ngày đăng ký + 30. Giữ cả khách chưa mua.", `
    SELECT DATE_TRUNC('month',c.signed_up)::date AS cohort_month,COUNT(DISTINCT c.customer_id) AS customer_count,
      COALESCE(SUM(o.total),0) AS revenue_30d FROM customers c LEFT JOIN orders o ON o.customer_id=c.customer_id
      AND o.status='paid' AND o.order_date>=c.signed_up AND o.order_date<c.signed_up+30 GROUP BY 1`],
  ["Pro SQL", "Chất lượng dữ liệu và kiểm toán", "Phát hiện lệch tổng đơn", ["orders", "order_items"], "Trả về order_id, recorded_total và calculated_total của đơn có tổng ghi trên đơn khác tổng quantity × unit_price. Tính tổng dòng trước khi so sánh.", `
    WITH sums AS (SELECT order_id,SUM(quantity*unit_price) AS calculated_total FROM order_items GROUP BY order_id)
    SELECT o.order_id,o.total AS recorded_total,s.calculated_total FROM orders o JOIN sums s USING(order_id)
    WHERE o.total IS DISTINCT FROM s.calculated_total`],
  ["Pro SQL", "Chất lượng dữ liệu và kiểm toán", "Phát hiện đơn paid thiếu tiền", ["orders", "payments"], "Trả về order_id và outstanding cho đơn paid mà tổng thanh toán success nhỏ hơn total. outstanding là phần thiếu.", `
    SELECT o.order_id,o.total-COALESCE(SUM(p.amount),0) AS outstanding FROM orders o
    LEFT JOIN payments p ON p.order_id=o.order_id AND p.status='success' WHERE o.status='paid'
    GROUP BY o.order_id,o.total HAVING COALESCE(SUM(p.amount),0)<o.total`],
  ["Pro SQL", "Ghi dữ liệu an toàn và UPSERT", "Nhập tồn kho có xử lý xung đột", ["products", "stock_receipts"], "Dùng INSERT … ON CONFLICT để cộng received vào stock cho sản phẩm đã có. Với mã chưa có, thêm tên 'Hàng mới', danh mục 'Chờ phân loại', giá 0 và stock bằng received. Trả về product_id và stock.", `
    INSERT INTO products AS p (product_id,product_name,category,price,stock)
    SELECT product_id,'Hàng mới','Chờ phân loại',0,received FROM stock_receipts
    ON CONFLICT(product_id) DO UPDATE SET stock=p.stock+EXCLUDED.stock RETURNING product_id,stock`, false, true],
  ["Pro SQL", "Ghi dữ liệu an toàn và UPSERT", "Trừ tồn kho có điều kiện", ["products"], "Trong một câu UPDATE, trừ 3 sản phẩm khỏi stock của mã 4 khi tồn kho đủ. Trả về product_id và stock sau khi trừ. Điều kiện kiểm tra tồn phải nằm trong UPDATE.", `
    UPDATE products SET stock=stock-3 WHERE product_id=4 AND stock>=3 RETURNING product_id,stock`, false, true],
  ["Pro SQL", "Giao dịch và SAVEPOINT", "Giữ một cập nhật, hoàn tác một cập nhật", ["products"], "Mở giao dịch và cộng 2 vào tồn kho sản phẩm 1. Tạo SAVEPOINT rồi thử trừ 1 sản phẩm mã 4. Hoàn tác về savepoint, COMMIT và SELECT product_id, stock của hai sản phẩm để kiểm tra.", `
    UPDATE products SET stock=stock+2 WHERE product_id=1;
    SAVEPOINT before_trial;
    UPDATE products SET stock=stock-1 WHERE product_id=4;
    ROLLBACK TO SAVEPOINT before_trial;
    SELECT product_id,stock FROM products WHERE product_id IN (1,4)`, false, true],
  ["Pro SQL", "Giao dịch và SAVEPOINT", "Chốt đơn và cập nhật tồn kho", ["orders", "order_items", "products"], "Trong một giao dịch, chuyển đơn 110 từ pending sang paid và trừ tồn kho theo dòng hàng của đơn. Sau COMMIT, trả về order_id, status, product_id và stock cho đơn 110.", `
    UPDATE orders SET status='paid' WHERE order_id=110 AND status='pending';
    UPDATE products p SET stock=p.stock-i.quantity FROM order_items i WHERE i.order_id=110 AND p.product_id=i.product_id;
    SELECT o.order_id,o.status,p.product_id,p.stock FROM orders o JOIN order_items i USING(order_id)
    JOIN products p USING(product_id) WHERE o.order_id=110`, false, true],
  ["Pro SQL", "Views phục vụ báo cáo", "Tạo view đơn thanh toán", ["orders"], "Tạo view paid_orders gồm order_id, customer_id và total của đơn paid. Sau đó lấy ba cột đó từ view.", `
    CREATE VIEW paid_orders AS SELECT order_id,customer_id,total FROM orders WHERE status='paid';
    SELECT order_id,customer_id,total FROM paid_orders`, false, true],
  ["Pro SQL", "Views phục vụ báo cáo", "Tạo view doanh thu theo ngày", ["orders"], "Tạo view daily_revenue gồm order_date và revenue từ đơn paid. Sau đó lấy order_date và revenue từ view.", `
    CREATE VIEW daily_revenue AS SELECT order_date,SUM(total) AS revenue FROM orders WHERE status='paid' GROUP BY order_date;
    SELECT order_date,revenue FROM daily_revenue`, false, true],
  ["Pro SQL", "Chỉ mục theo tình huống", "Chỉ mục cho lịch sử khách", ["orders"], "Tạo chỉ mục orders_customer_date_idx trên orders(customer_id, order_date). Sau đó lấy cột indexdef của chỉ mục từ pg_indexes.", `
    CREATE INDEX orders_customer_date_idx ON orders(customer_id,order_date);
    SELECT indexdef FROM pg_indexes WHERE schemaname='public' AND indexname='orders_customer_date_idx'`, false, true],
  ["Pro SQL", "Chỉ mục theo tình huống", "Chỉ mục riêng cho đơn chờ", ["orders"], "Tạo partial index orders_pending_date_idx trên orders(order_date) với điều kiện status = 'pending'. Sau đó lấy cột indexdef của chỉ mục từ pg_indexes.", `
    CREATE INDEX orders_pending_date_idx ON orders(order_date) WHERE status='pending';
    SELECT indexdef FROM pg_indexes WHERE schemaname='public' AND indexname='orders_pending_date_idx'`, false, true],
  ["Pro SQL", "Đọc kế hoạch truy vấn", "Đọc kế hoạch lọc đơn chờ", ["orders"], "Dùng EXPLAIN (COSTS OFF) cho truy vấn lấy order_id từ orders với status = 'pending'. Xem nút quét bảng và điều kiện lọc trong cột QUERY PLAN.", `
    EXPLAIN (COSTS OFF) SELECT order_id FROM orders WHERE status='pending'`, true],
  ["Pro SQL", "Đọc kế hoạch truy vấn", "Lọc đơn bằng khoảng ngày", ["orders"], "Dùng EXPLAIN (COSTS OFF) cho truy vấn lấy order_id của đơn có order_date từ 01/02/2025 và trước 01/03/2025. Viết hai điều kiện trực tiếp trên order_date để có thể dùng chỉ mục theo ngày.", `
    EXPLAIN (COSTS OFF) SELECT order_id FROM orders WHERE order_date>=DATE '2025-02-01' AND order_date<DATE '2025-03-01'`, true],
  ["Pro SQL", "Báo cáo nhiều cấp", "Tổng doanh thu theo khu vực và toàn bộ", ["orders", "customers"], "Dùng GROUPING SETS trả về region, revenue và is_total. Chỉ tính đơn paid. is_total là GROUPING(region) để phân biệt tổng toàn bộ với khu vực NULL.", `
    SELECT c.region,SUM(o.total) AS revenue,GROUPING(c.region) AS is_total FROM orders o JOIN customers c USING(customer_id)
    WHERE o.status='paid' GROUP BY GROUPING SETS ((c.region),())`],
  ["Pro SQL", "Báo cáo nhiều cấp", "Doanh thu theo năm, tháng và toàn kỳ", ["orders"], "Dùng ROLLUP tính doanh thu đơn paid. Trả về sales_year và sales_month kiểu integer, revenue và grouping_level. Tạo dòng theo tháng, tổng theo năm và tổng toàn kỳ.", `
    WITH dated AS (SELECT EXTRACT(YEAR FROM order_date)::int AS sales_year, EXTRACT(MONTH FROM order_date)::int AS sales_month,total FROM orders WHERE status='paid')
    SELECT sales_year,sales_month,SUM(total) AS revenue,GROUPING(sales_year,sales_month) AS grouping_level
    FROM dated GROUP BY ROLLUP(sales_year,sales_month)`]
];

const extraLessons = [
  ["Trung cấp", "Phân khúc khách hàng", "Khách chưa mua thành công", ["customers", "orders"], "Nhân viên chăm sóc khách cần tìm người chưa từng có đơn đã thanh toán, kể cả những người chưa đặt đơn lần nào.", `
    SELECT c.customer_id,c.customer_name FROM customers c WHERE NOT EXISTS (
      SELECT 1 FROM orders o WHERE o.customer_id=c.customer_id AND o.status='paid')`],
  ["Trung cấp", "Phân khúc khách hàng", "Khách có nhiều đơn thành công", ["customers", "orders"], "Quản lý muốn gửi ưu đãi cho khách có ít nhất hai đơn đã thanh toán. Báo cáo gồm mã, tên và số đơn thành công của từng khách đủ điều kiện.", `
    SELECT c.customer_id,c.customer_name,COUNT(*) AS paid_orders
    FROM customers c JOIN orders o USING(customer_id) WHERE o.status='paid'
    GROUP BY c.customer_id,c.customer_name HAVING COUNT(*)>=2`],
  ["Trung cấp", "Đối chiếu nhiều nguồn", "Đơn từng trả thành công và đơn hủy", ["orders", "payments"], "Kế toán lập danh sách mã đơn cần rà soát từ hai nguồn: đơn đã hủy và đơn có ít nhất một lần trả tiền thành công. Mỗi mã chỉ xuất hiện một lần.", `
    SELECT order_id FROM orders WHERE status='cancelled'
    UNION SELECT order_id FROM payments WHERE status='success'`],
  ["Trung cấp", "Đối chiếu nhiều nguồn", "Đơn dùng nhiều lượt thanh toán", ["orders", "payments"], "Thu ngân muốn tìm đơn đã trả tiền thành công nhiều lần. Báo cáo mã đơn, số lần trả thành công và tổng tiền nhận được.", `
    SELECT order_id,COUNT(*) AS payment_count,SUM(amount) AS collected FROM payments
    WHERE status='success' GROUP BY order_id HAVING COUNT(*)>1`],
  ["Trung cấp", "Phân tích danh mục", "Sản phẩm có giá cao hơn mặt bằng", ["products"], "Nhân viên định giá cần biết mặt hàng nào có giá hơn mức trung bình của danh mục riêng của nó. Giữ mã, tên và giá của mặt hàng.", `
    SELECT p.product_id,p.product_name,p.price FROM products p WHERE p.price>(
      SELECT AVG(other.price) FROM products other WHERE other.category=p.category)`],
  ["Nâng cao", "Xếp hạng doanh thu", "Hai mặt hàng bán chạy theo danh mục", ["products", "order_items", "orders"], "Quản lý cần tối đa hai mặt hàng của mỗi danh mục có doanh thu đã thanh toán cao nhất. Nếu bằng doanh thu, ưu tiên mã sản phẩm nhỏ hơn.", `
    WITH sales AS (SELECT p.category,p.product_id,SUM(i.quantity*i.unit_price) AS revenue
      FROM products p JOIN order_items i USING(product_id) JOIN orders o USING(order_id)
      WHERE o.status='paid' GROUP BY p.category,p.product_id),
    ranked AS (SELECT *,ROW_NUMBER() OVER(PARTITION BY category ORDER BY revenue DESC,product_id) AS position FROM sales)
    SELECT category,product_id,revenue FROM ranked WHERE position<=2`],
  ["Nâng cao", "Xếp hạng doanh thu", "Tỷ trọng doanh thu từng món", ["products", "order_items", "orders"], "Với mỗi mặt hàng có doanh thu đã thanh toán, quản lý muốn biết số tiền và tỷ trọng của nó trong danh mục. Làm tròn phần trăm đến hai chữ số.", `
    WITH sales AS (SELECT p.category,p.product_id,SUM(i.quantity*i.unit_price) AS revenue
      FROM products p JOIN order_items i USING(product_id) JOIN orders o USING(order_id)
      WHERE o.status='paid' GROUP BY p.category,p.product_id)
    SELECT category,product_id,revenue,ROUND(100.0*revenue/SUM(revenue) OVER(PARTITION BY category),2) AS revenue_pct FROM sales`],
  ["Nâng cao", "Ngày mua hàng và khoảng cách", "Khoảng cách giữa các lần mua", ["orders"], "Nhân viên chăm sóc khách muốn biết mỗi đơn đã thanh toán cách lần mua thành công trước của cùng khách bao nhiêu ngày. Lần đầu để trống. Cùng ngày thì xét theo mã đơn.", `
    SELECT customer_id,order_id,order_date-LAG(order_date) OVER(PARTITION BY customer_id ORDER BY order_date,order_id) AS days_since_previous
    FROM orders WHERE status='paid'`],
  ["Nâng cao", "Ngày mua hàng và khoảng cách", "Ngày mua và ngày trả tiền đầu tiên", ["orders", "payments"], "Thu ngân muốn biết từng đơn mất bao nhiêu ngày từ lúc đặt đến lần trả thành công đầu tiên. Đơn chưa trả vẫn phải xuất hiện và để trống số ngày.", `
    SELECT o.order_id,MIN(p.paid_at)-o.order_date AS days_to_payment FROM orders o
    LEFT JOIN payments p ON p.order_id=o.order_id AND p.status='success' GROUP BY o.order_id,o.order_date`],
  ["Nâng cao", "Thống kê phân phối", "Trung vị giá trị đơn theo tháng", ["orders"], "Quản lý muốn dùng trung vị để các đơn lớn bất thường ít ảnh hưởng đến báo cáo. Tính trung vị liên tục của đơn đã thanh toán theo tháng và dùng ngày đầu tháng làm mốc.", `
    SELECT DATE_TRUNC('month',order_date)::date AS month_start,
      PERCENTILE_CONT(0.5) WITHIN GROUP(ORDER BY total) AS median_order_total
    FROM orders WHERE status='paid' GROUP BY 1`],
  ["Nâng cao", "Thống kê phân phối", "Chia đơn hoàn tất vào bốn nhóm giá trị", ["orders"], "Quản lý muốn chia các đơn đã thanh toán thành bốn nhóm gần bằng nhau. Nhóm 1 có giá trị cao nhất, đơn đồng giá xếp theo mã tăng dần.", `
    SELECT order_id,total,NTILE(4) OVER(ORDER BY total DESC,order_id) AS value_group FROM orders WHERE status='paid'`],
  ["Pro SQL", "Kiểm soát chất lượng dữ liệu", "Đơn hủy nhưng vẫn có tiền thu", ["orders", "payments"], "Kế toán cần phát hiện đơn đã hủy mà vẫn có khoản thanh toán thành công. Báo cáo mã đơn và tổng tiền đã thu cần xem xét hoàn lại.", `
    SELECT o.order_id,SUM(p.amount) AS collected FROM orders o JOIN payments p USING(order_id)
    WHERE o.status='cancelled' AND p.status='success' GROUP BY o.order_id`],
  ["Pro SQL", "Kiểm soát chất lượng dữ liệu", "Số liệu kiểm tra theo từng quy tắc", ["orders", "order_items", "payments"], "Kế toán cần hai dòng kiểm tra theo tên quy tắc: amount_mismatch đếm đơn có tổng hàng lệch và unpaid_paid_order đếm đơn ghi đã trả nhưng thu chưa đủ. Quy tắc không có lỗi vẫn hiện với số 0.", `
    WITH items AS (SELECT order_id,SUM(quantity*unit_price) AS amount FROM order_items GROUP BY order_id),
    cash AS (SELECT order_id,SUM(amount) AS amount FROM payments WHERE status='success' GROUP BY order_id)
    SELECT 'amount_mismatch' AS rule_name,COUNT(*) AS issue_count FROM orders o LEFT JOIN items i USING(order_id) WHERE o.total<>COALESCE(i.amount,0)
    UNION ALL SELECT 'unpaid_paid_order',COUNT(*) FROM orders o LEFT JOIN cash c USING(order_id) WHERE o.status='paid' AND o.total>COALESCE(c.amount,0)`],
  ["Pro SQL", "Báo cáo lũy kế và mục tiêu", "Ngày vượt mục tiêu doanh thu", ["orders"], "Mục tiêu là 2.000 nghìn đồng doanh thu đã thanh toán từ đầu kỳ. Tìm ngày đầu tiên doanh thu tích lũy đạt mục tiêu và cho biết mức tích lũy tại ngày đó.", `
    WITH days AS (SELECT order_date,SUM(total) AS revenue FROM orders WHERE status='paid' GROUP BY order_date),
    running AS (SELECT order_date,SUM(revenue) OVER(ORDER BY order_date) AS cumulative_revenue FROM days)
    SELECT order_date,cumulative_revenue FROM running WHERE cumulative_revenue>=2000 ORDER BY order_date LIMIT 1`],
  ["Pro SQL", "Báo cáo lũy kế và mục tiêu", "Khách đóng góp đến mốc 80 phần trăm", ["orders"], "Quản lý cần biết phải chọn bao nhiêu khách chi nhiều nhất để đạt ít nhất 80% doanh thu đã thanh toán. Xếp khách theo vế doanh thu giảm dần, mã tăng dần khi bằng tiền, và giữ cả khách giúp vượt mốc.", `
    WITH buyers AS (SELECT customer_id,SUM(total) AS revenue FROM orders WHERE status='paid' GROUP BY customer_id),
    shares AS (SELECT *,SUM(revenue) OVER(ORDER BY revenue DESC,customer_id) AS running,SUM(revenue) OVER() AS grand_total FROM buyers)
    SELECT customer_id,revenue,ROUND(100.0*running/grand_total,2) AS cumulative_pct FROM shares WHERE running-revenue<0.8*grand_total`],
  ["Pro SQL", "Cập nhật dữ liệu có kiểm soát", "Đánh dấu đơn đã đủ tiền", ["orders", "payments"], "Kế toán muốn chuyển đơn đang chờ sang đã thanh toán chỉ khi tổng số tiền thu thành công đã đủ. Hãy cập nhật một lần và trả lại các mã đơn vừa đổi trạng thái.", `
    WITH cash AS (SELECT order_id,SUM(amount) AS collected FROM payments WHERE status='success' GROUP BY order_id)
    UPDATE orders o SET status='paid' FROM cash c WHERE o.order_id=c.order_id AND o.status='pending' AND c.collected>=o.total
    RETURNING o.order_id,o.status`, false, true]
];

export const workplaceExercises = [...lessons, ...extraLessons, ...engineeringLessons].map(([level, topic, title, sources, description, query, ordered = false, changesData = false], index) => {
  const id = 201 + index;
  const isEngineering = index >= lessons.length + extraLessons.length;
  return {
    id, level, topic, title,
    dataContext: sources.map(name => dataOverview[name] ?? tables[name]).join(" "),
    context: (businessNeeds[topic]?.[index % 2] ?? description).replaceAll("Đội vận hành", "Nhân viên cửa hàng").replaceAll("Đội giữ chân khách", "Nhân viên chăm sóc khách"),
    description, query, ordered, changesData,
    difficulty: level === "Pro SQL" ? "Tình huống đi làm" : "Luyện tập",
    tables: sources.map(name => ({ name, description: tables[name] })),
    seed: seedSales(id) + (isEngineering ? engineeringSeed : "") + (
      title === "Đơn hủy nhưng vẫn có tiền thu" ? "INSERT INTO payments VALUES (11,106,'2025-02-15',320,'success');"
      : title === "Đánh dấu đơn đã đủ tiền" ? "INSERT INTO payments VALUES (11,110,'2025-03-14',230,'success');"
      : ""
    )
  };
});
