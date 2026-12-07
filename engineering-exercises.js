export const engineeringTables = {
  sales_change_log: "Nhật ký thay đổi đơn hàng theo số thứ tự. I là thêm, U là sửa, D là xóa.",
  sales_cdc_checkpoint: "Số thứ tự thay đổi cuối đã được xử lý.",
  sales_serving: "Trạng thái đơn đã đồng bộ đến mốc hiện tại.",
  sales_stage: "Lô bán hàng thô có khoảng trắng, sai định dạng hoặc thiếu thông tin.",
  event_inbox: "Các sự kiện bán hàng dưới dạng JSON.",
  customer_feed: "Khu vực khách vừa nhận từ nguồn mới.",
  customer_history: "Lịch sử khu vực của từng khách. Ngày kết thúc trống nghĩa là đang hiệu lực.",
  load_checkpoint: "Ngày đã nạp xong dữ liệu.",
  daily_sales_fact: "Doanh thu theo ngày đã lưu trong kho dữ liệu."
};

export const engineeringSeed = `
CREATE TABLE event_inbox(event_id int PRIMARY KEY,payload jsonb NOT NULL);
INSERT INTO event_inbox VALUES
 (1,'{"order_id":101,"channel":"web","items":[{"sku":"KB","qty":1},{"sku":"MS","qty":1}]}'),
 (2,'{"order_id":102,"channel":"store","items":[{"sku":"KB","qty":2}]}'),
 (3,'{"order_id":103,"items":[]}');
CREATE TABLE customer_feed(customer_id int PRIMARY KEY,region text NOT NULL);
INSERT INTO customer_feed VALUES (1,'Nam'),(2,'Nam'),(7,'Bắc');
CREATE TABLE customer_history(customer_id int,region text,valid_from date,valid_to date,PRIMARY KEY(customer_id,valid_from));
INSERT INTO customer_history VALUES (1,'Bắc','2025-01-02',NULL),(2,'Nam','2025-01-04',NULL);
CREATE TABLE load_checkpoint(loaded_through date NOT NULL);
INSERT INTO load_checkpoint VALUES ('2025-02-28');
CREATE TABLE daily_sales_fact(sale_day date PRIMARY KEY,revenue bigint NOT NULL);
INSERT INTO daily_sales_fact VALUES ('2025-03-07',180);

CREATE TABLE sales_change_log(
  change_id int PRIMARY KEY,sale_id int NOT NULL,customer_id int,channel text,
  status text,amount int,operation text NOT NULL,changed_at timestamptz NOT NULL
);
INSERT INTO sales_change_log VALUES
  (1,101,1,'web','pending',120,'I','2025-04-01 15:00+00'),
  (2,102,2,'store','paid',80,'I','2025-04-01 16:00+00'),
  (3,101,1,'web','paid',120,'U','2025-04-01 18:30+00'),
  (4,102,2,NULL,NULL,NULL,'D','2025-04-02 01:00+00'),
  (5,103,NULL,'store','pending',90,'I','2025-04-02 04:00+00'),
  (6,103,NULL,'store','paid',95,'U','2025-04-02 05:00+00'),
  (7,104,3,'web','pending',45,'I','2025-04-02 10:00+00');
CREATE TABLE sales_cdc_checkpoint(last_change_id int NOT NULL);
INSERT INTO sales_cdc_checkpoint VALUES (2);
CREATE TABLE sales_serving(sale_id int PRIMARY KEY,status text NOT NULL,amount int NOT NULL);
INSERT INTO sales_serving VALUES (101,'pending',120),(102,'paid',80);
CREATE TABLE sales_stage(raw_sale_id text,raw_channel text,raw_amount text);
INSERT INTO sales_stage VALUES (' 201 ',' WEB ',' 120 '),('202','Store','75'),
  ('203','web','0'),('204','   ','12'),('205','store','lỗi'),('không có','web','18');
`;

export const engineeringLessons = [
  ["Trung cấp","Đối soát bằng FULL JOIN","Tìm mã hàng thiếu ở một nguồn",["products","stock_receipts"],
    "Kho cần các mã chỉ xuất hiện ở danh mục hoặc phiếu nhập. Gắn nhãn catalog hoặc receipt theo nguồn.",
    "SELECT COALESCE(p.product_id,r.product_id) AS product_id, CASE WHEN p.product_id IS NULL THEN 'receipt' ELSE 'catalog' END AS source FROM products p FULL JOIN stock_receipts r USING(product_id) WHERE p.product_id IS NULL OR r.product_id IS NULL"],
  ["Trung cấp","Đối soát bằng FULL JOIN","Đối chiếu tồn kho và lượng mới nhập",["products","stock_receipts"],
    "Liệt kê mọi mã hàng từ cả hai nguồn, số tồn và số nhập. Nếu thiếu ở nguồn nào thì điền số 0.",
    "SELECT COALESCE(p.product_id,r.product_id) AS product_id,COALESCE(p.stock,0) AS stock,COALESCE(r.received,0) AS received FROM products p FULL JOIN stock_receipts r USING(product_id)"],
  ["Trung cấp","Tìm kiếm văn bản","Tìm chuột và cáp theo tên",["products"],
    "Tìm những sản phẩm có tên chứa chữ chuột hoặc cáp, bất kể viết hoa hay thường. Trả mã và tên hàng.",
    "SELECT product_id,product_name FROM products WHERE product_name ILIKE '%chuột%' OR product_name ILIKE '%cáp%'"],
  ["Trung cấp","Tìm kiếm văn bản","Lọc khách theo đuôi email",["customers"],
    "Nhân viên cần mã và email của khách có địa chỉ kết thúc bằng @example.com.",
    "SELECT customer_id,email FROM customers WHERE email LIKE '%@example.com'"],
  ["Trung cấp","CREATE TABLE và ràng buộc","Tạo bảng nhãn khách hàng",["customers"],
    "Tạo bảng customer_tags để mỗi khách có thể có nhiều nhãn nhưng không lặp nhãn. Mã khách kiểu integer tham chiếu danh sách khách, nhãn kiểu text. Thêm nhãn VIP cho khách 1 rồi đọc lại.",
    "CREATE TABLE customer_tags(customer_id integer REFERENCES customers(customer_id),tag text,PRIMARY KEY(customer_id,tag)); INSERT INTO customer_tags VALUES(1,'VIP'); SELECT customer_id,tag FROM customer_tags",false,true],
  ["Trung cấp","CREATE TABLE và ràng buộc","Tạo bảng phiếu nhập kho",["products"],
    "Tạo bảng stock_moves. Mã phiếu kiểu integer là khóa chính, mã hàng kiểu integer tham chiếu danh mục, lượng nhập kiểu integer phải có và lớn hơn 0. Thêm phiếu 1 nhập 3 sản phẩm mã 4 rồi đọc lại.",
    "CREATE TABLE stock_moves(move_id integer PRIMARY KEY,product_id integer REFERENCES products(product_id),units integer NOT NULL CHECK(units>0)); INSERT INTO stock_moves VALUES(1,4,3); SELECT move_id,product_id,units FROM stock_moves",false,true],
  ["Nâng cao","So sánh dòng kế tiếp","Xem lần mua thành công kế tiếp",["orders"],
    "Với mỗi đơn đã thanh toán, xem ngày mua thành công kế tiếp của cùng khách. Đơn cuối để trống. Trùng ngày thì xét mã đơn.",
    "SELECT order_id,LEAD(order_date) OVER(PARTITION BY customer_id ORDER BY order_date,order_id) AS next_purchase FROM orders WHERE status='paid'"],
  ["Nâng cao","So sánh dòng kế tiếp","Đo số ngày đến lần mua sau",["orders"],
    "Đo số ngày từ mỗi đơn đã thanh toán đến đơn thành công kế tiếp của cùng khách. Bỏ đơn chưa có lần kế tiếp và phân biệt đơn cùng ngày theo mã.",
    "WITH visits AS (SELECT order_id,order_date,LEAD(order_date) OVER(PARTITION BY customer_id ORDER BY order_date,order_id) AS next_day FROM orders WHERE status='paid') SELECT order_id,next_day-order_date AS days_to_next FROM visits WHERE next_day IS NOT NULL"],
  ["Nâng cao","Xếp hạng có đồng hạng","Xếp hạng khách theo số đơn",["orders"],
    "Xếp hạng khách có đơn đã thanh toán theo số đơn giảm dần. Cùng số đơn thì đồng hạng và bỏ qua các vị trí tương ứng ở hạng sau.",
    "WITH counts AS (SELECT customer_id,COUNT(*) AS paid_count FROM orders WHERE status='paid' GROUP BY customer_id) SELECT customer_id,paid_count,RANK() OVER(ORDER BY paid_count DESC) AS sales_rank FROM counts"],
  ["Nâng cao","Xếp hạng có đồng hạng","Xếp hạng khách theo doanh thu",["orders"],
    "Xếp hạng khách có đơn đã thanh toán theo tổng tiền giảm dần. Doanh thu bằng nhau cùng hạng, hạng sau bỏ số.",
    "WITH sales AS (SELECT customer_id,SUM(total) AS revenue FROM orders WHERE status='paid' GROUP BY customer_id) SELECT customer_id,revenue,RANK() OVER(ORDER BY revenue DESC) AS revenue_rank FROM sales"],
  ["Nâng cao","Xử lý dữ liệu JSON","Đọc kênh bán từ nhật ký JSON",["event_inbox"],
    "Đọc mã đơn dạng số và kênh bán của từng sự kiện. Nếu không ghi kênh thì ghi unknown.",
    "SELECT event_id,(payload->>'order_id')::int AS order_id,COALESCE(payload->>'channel','unknown') AS channel FROM event_inbox"],
  ["Nâng cao","Xử lý dữ liệu JSON","Tách từng mặt hàng khỏi mảng JSON",["event_inbox"],
    "Mỗi sự kiện có thể chứa nhiều mặt hàng. Tách từng món thành một dòng với mã sự kiện, SKU và số lượng. Mảng rỗng không sinh dòng.",
    "SELECT e.event_id,i.item->>'sku' AS sku,(i.item->>'qty')::int AS qty FROM event_inbox e CROSS JOIN LATERAL JSONB_ARRAY_ELEMENTS(e.payload->'items') AS i(item)"],
  ["Nâng cao","Xử lý dữ liệu JSON","Đếm số món trong từng sự kiện",["event_inbox"],
    "Đếm số phần tử trong mảng mặt hàng của mỗi sự kiện. Sự kiện có mảng rỗng vẫn xuất hiện với số đếm 0.",
    "SELECT event_id,JSONB_ARRAY_LENGTH(payload->'items') AS item_count FROM event_inbox"],
  ["Nâng cao","Gộp dữ liệu bằng MERGE","Đồng bộ khu vực khách từ nguồn mới",["customers","customer_feed"],
    "Dùng MERGE để cập nhật khu vực cho khách đã có. Khách mới có tên Khách mới và ngày đăng ký 01/04/2025. Đọc lại mã và khu vực của khách xuất hiện trong nguồn.",
    "MERGE INTO customers c USING customer_feed f ON c.customer_id=f.customer_id WHEN MATCHED THEN UPDATE SET region=f.region WHEN NOT MATCHED THEN INSERT(customer_id,customer_name,region,signed_up) VALUES(f.customer_id,'Khách mới',f.region,DATE '2025-04-01'); SELECT c.customer_id,c.region FROM customers c JOIN customer_feed f USING(customer_id)",false,true],
  ["Pro SQL","Đọc EXPLAIN ANALYZE","Đo số dòng thực tế khi lọc",["orders"],
    "Dùng EXPLAIN ANALYZE cho truy vấn lấy mã đơn đang chờ. Tắt COSTS, TIMING và SUMMARY để tập trung vào kế hoạch và số dòng thực tế.",
    "EXPLAIN (ANALYZE,COSTS OFF,TIMING OFF,SUMMARY OFF) SELECT order_id FROM orders WHERE status='pending'",true],
  ["Pro SQL","Đọc EXPLAIN ANALYZE","Đo truy vấn đếm đơn theo khách",["orders"],
    "Dùng EXPLAIN ANALYZE cho truy vấn đếm tất cả đơn của khách 1. Tắt COSTS, TIMING và SUMMARY.",
    "EXPLAIN (ANALYZE,COSTS OFF,TIMING OFF,SUMMARY OFF) SELECT COUNT(*) FROM orders WHERE customer_id=1",true],
  ["Pro SQL","Phân vùng bảng","Chia kho đơn theo tháng",["orders"],
    "Tạo order_archive gồm mã đơn và ngày đặt, phân vùng theo ngày. Tạo archive_jan và archive_feb cho tháng 1 và 2 năm 2025. Chép đơn của hai tháng rồi đọc mã đơn và tên phân vùng chứa nó.",
    "CREATE TABLE order_archive(order_id int,order_date date) PARTITION BY RANGE(order_date); CREATE TABLE archive_jan PARTITION OF order_archive FOR VALUES FROM ('2025-01-01') TO ('2025-02-01'); CREATE TABLE archive_feb PARTITION OF order_archive FOR VALUES FROM ('2025-02-01') TO ('2025-03-01'); INSERT INTO order_archive SELECT order_id,order_date FROM orders WHERE order_date<'2025-03-01'; SELECT order_id,tableoid::regclass::text AS partition_name FROM order_archive",false,true],
  ["Pro SQL","Phân vùng bảng","Đếm đơn trong phân vùng quý",["orders"],
    "Tạo order_archive phân vùng theo ngày. Dùng archive_q1 cho quý I/2025 và archive_later làm phân vùng mặc định. Chép đơn rồi đếm số dòng trong từng phân vùng thực tế.",
    "CREATE TABLE order_archive(order_id int,order_date date) PARTITION BY RANGE(order_date); CREATE TABLE archive_q1 PARTITION OF order_archive FOR VALUES FROM ('2025-01-01') TO ('2025-04-01'); CREATE TABLE archive_later PARTITION OF order_archive DEFAULT; INSERT INTO order_archive SELECT order_id,order_date FROM orders; SELECT tableoid::regclass::text AS partition_name,COUNT(*) AS row_count FROM order_archive GROUP BY tableoid",false,true],
  ["Pro SQL","Star Schema và bảng fact","Tạo bảng fact theo mặt hàng",["products","orders","order_items"],
    "Tạo bảng fact_item_sales ở mức một món trong một đơn đã thanh toán. Lưu mã đơn, mã món và tiền hàng rồi nối danh mục để tính doanh thu theo nhóm sản phẩm.",
    "CREATE TABLE fact_item_sales AS SELECT i.order_id,i.product_id,i.quantity*i.unit_price AS revenue FROM order_items i JOIN orders o USING(order_id) WHERE o.status='paid'; SELECT p.category,SUM(f.revenue) AS revenue FROM fact_item_sales f JOIN products p USING(product_id) GROUP BY p.category",false,true],
  ["Pro SQL","Star Schema và bảng fact","Tạo bảng chiều thời gian",["orders"],
    "Tạo dim_day gồm ngày có đơn và tháng tương ứng, mỗi ngày một dòng. Dùng chiều ngày để tổng hợp tiền đơn đã thanh toán theo tháng.",
    "CREATE TABLE dim_day AS SELECT DISTINCT order_date AS day,DATE_TRUNC('month',order_date)::date AS month_start FROM orders; SELECT d.month_start,SUM(o.total) AS revenue FROM orders o JOIN dim_day d ON d.day=o.order_date WHERE o.status='paid' GROUP BY d.month_start",false,true],
  ["Pro SQL","SCD Type 2","Tìm khách cần ghi lịch sử khu vực mới",["customer_history","customer_feed"],
    "Đối chiếu khu vực mới với hồ sơ đang hiệu lực. Báo cáo mã khách, khu vực cũ và khu vực mới đối với khách thay đổi hoặc chưa có lịch sử.",
    "SELECT f.customer_id,h.region AS old_region,f.region AS new_region FROM customer_feed f LEFT JOIN customer_history h ON h.customer_id=f.customer_id AND h.valid_to IS NULL WHERE h.region IS DISTINCT FROM f.region"],
  ["Pro SQL","SCD Type 2","Cập nhật lịch sử mà vẫn giữ khu vực cũ",["customer_history","customer_feed"],
    "Áp dụng danh sách mới vào ngày 01/04/2025. Kết thúc hồ sơ cũ đúng ngày đó khi khách đổi khu vực, rồi thêm hồ sơ mới hiệu lực từ ngày đó. Thêm khách mới, bỏ khách không đổi và đọc lại lịch sử.",
    "UPDATE customer_history h SET valid_to=DATE '2025-04-01' FROM customer_feed f WHERE h.customer_id=f.customer_id AND h.valid_to IS NULL AND h.region IS DISTINCT FROM f.region; INSERT INTO customer_history(customer_id,region,valid_from) SELECT f.customer_id,f.region,DATE '2025-04-01' FROM customer_feed f WHERE NOT EXISTS(SELECT 1 FROM customer_history h WHERE h.customer_id=f.customer_id AND h.valid_to IS NULL); SELECT customer_id,region,valid_from,valid_to FROM customer_history",false,true],
  ["Pro SQL","Nạp tăng dần vào kho dữ liệu","Lấy đơn mới sau mốc đã nạp",["orders","load_checkpoint"],
    "Kho đã nạp xong đến ngày trong mốc. Lấy mã, ngày và tiền của đơn đã thanh toán phát sinh sau mốc.",
    "SELECT o.order_id,o.order_date,o.total FROM orders o CROSS JOIN load_checkpoint c WHERE o.status='paid' AND o.order_date>c.loaded_through"],
  ["Pro SQL","Nạp tăng dần vào kho dữ liệu","Chạy lại nạp doanh thu không cộng trùng",["orders","load_checkpoint","daily_sales_fact"],
    "Tổng hợp tiền đơn đã thanh toán theo ngày sau mốc. Ngày mới thì thêm, ngày đã có thì thay bằng số tính lại. Đọc lại doanh thu theo ngày đã lưu.",
    "INSERT INTO daily_sales_fact(sale_day,revenue) SELECT o.order_date,SUM(o.total) FROM orders o CROSS JOIN load_checkpoint c WHERE o.status='paid' AND o.order_date>c.loaded_through GROUP BY o.order_date ON CONFLICT(sale_day) DO UPDATE SET revenue=EXCLUDED.revenue; SELECT sale_day,revenue FROM daily_sales_fact",false,true],
  ["Nâng cao","Truy vấn tương đương: Subquery, CTE và JOIN","Tìm đơn cao hơn mức chi tiêu bình quân của khách",["orders"],
    "Cửa hàng muốn tìm đơn đã thanh toán có giá trị cao hơn mức bình quân của chính khách đó, chỉ tính các đơn đã thanh toán. Trả mã đơn, mã khách, giá trị đơn và trung bình làm tròn 2 chữ số. Có thể dùng truy vấn con tương quan hoặc tính trước bằng CTE rồi JOIN.",
    `WITH averages AS (
      SELECT customer_id, AVG(total) AS average_total FROM orders WHERE status='paid' GROUP BY customer_id
    )
    SELECT o.order_id,o.customer_id,o.total,ROUND(a.average_total,2) AS average_total
    FROM orders o JOIN averages a USING(customer_id)
    WHERE o.status='paid' AND o.total>a.average_total`],
  ["Nâng cao","Truy vấn tương đương: EXISTS, IN và JOIN","Tìm khách có ít nhất một đơn đã thanh toán",["customers","orders"],
    "Nhân viên cần mã và tên mỗi khách từng thanh toán thành công, mỗi khách xuất hiện đúng một lần. Thử EXISTS, IN hoặc JOIN rồi kiểm tra cách xử lý khách có nhiều đơn.",
    `SELECT c.customer_id,c.customer_name FROM customers c
    WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id=c.customer_id AND o.status='paid')`],
  ["Nâng cao","Truy vấn tương đương: EXISTS, IN và JOIN","Tìm khách chưa có đơn thành công khi danh sách có NULL",["customers","sales_change_log"],
    "Đối chiếu khách có sự kiện bán thành công trong nhật ký. Sự kiện của khách vãng lai có mã khách trống. Trả mã và tên khách không có sự kiện đã thanh toán, kể cả khi nhật ký chứa mã trống.",
    `SELECT c.customer_id,c.customer_name FROM customers c
    WHERE NOT EXISTS (SELECT 1 FROM sales_change_log l WHERE l.customer_id=c.customer_id AND l.status='paid')`],
  ["Nâng cao","Báo cáo nhiều cấp","Tổng hợp doanh thu theo kênh và trạng thái bằng CUBE",["sales_change_log"],
    "Dùng bản ghi cập nhật cuối cùng còn hiệu lực của mỗi đơn để tổng hợp giá trị theo kênh và trạng thái. Hiện cả tổng riêng theo từng chiều và tổng chung. Trả channel, status, revenue và grouping_level từ GROUPING(channel,status).",
    `WITH latest AS (
      SELECT DISTINCT ON (sale_id) sale_id,channel,status,amount,operation
      FROM sales_change_log ORDER BY sale_id,change_id DESC
    )
    SELECT channel,status,SUM(amount) AS revenue,GROUPING(channel,status) AS grouping_level
    FROM latest WHERE operation<>'D' GROUP BY CUBE(channel,status)`],
  ["Nâng cao","Xử lý ngày giờ và múi giờ","Chốt doanh thu theo ngày tại Việt Nam",["sales_change_log"],
    "Nhật ký ghi thời điểm theo UTC. Tính số sự kiện đã thanh toán và tổng số tiền theo ngày ở Việt Nam, kể cả giao dịch UTC tối hôm trước nhưng tại Việt Nam đã sang ngày mới. Trả sale_day, event_count và revenue.",
    `SELECT (changed_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS sale_day,
      COUNT(*) AS event_count,SUM(amount) AS revenue
    FROM sales_change_log WHERE status='paid' AND operation<>'D' GROUP BY 1`],
  ["Pro SQL","Change Data Capture (CDC)","Chọn thay đổi cuối cùng của từng đơn trong lô CDC",["sales_change_log","sales_cdc_checkpoint"],
    "Kho đã đọc đến mốc trong bảng checkpoint. Chọn các sự kiện sau mốc và giữ sự kiện cuối theo change_id cho mỗi đơn. Giữ cả lệnh xóa để kho biết đơn nào cần loại bỏ. Trả sale_id, change_id, operation và amount.",
    `SELECT DISTINCT ON (l.sale_id) l.sale_id,l.change_id,l.operation,l.amount
    FROM sales_change_log l CROSS JOIN sales_cdc_checkpoint c
    WHERE l.change_id>c.last_change_id ORDER BY l.sale_id,l.change_id DESC`,true],
  ["Pro SQL","Change Data Capture (CDC)","Áp dụng thêm, sửa, xóa từ lô CDC",["sales_change_log","sales_cdc_checkpoint","sales_serving"],
    "Đồng bộ bảng đích từ các thay đổi sau mốc checkpoint theo change_id. Lấy trạng thái cuối của mỗi đơn, xóa đơn có thao tác D, thêm hoặc cập nhật đơn còn lại. Đọc lại sale_id, status và amount của bảng đích.",
    `WITH latest AS (
      SELECT DISTINCT ON (l.sale_id) l.sale_id,l.operation,l.status,l.amount
      FROM sales_change_log l CROSS JOIN sales_cdc_checkpoint c
      WHERE l.change_id>c.last_change_id ORDER BY l.sale_id,l.change_id DESC
    )
    MERGE INTO sales_serving s USING latest l ON s.sale_id=l.sale_id
    WHEN MATCHED AND l.operation='D' THEN DELETE
    WHEN MATCHED THEN UPDATE SET status=l.status,amount=l.amount
    WHEN NOT MATCHED AND l.operation<>'D' THEN INSERT(sale_id,status,amount) VALUES(l.sale_id,l.status,l.amount);
    SELECT sale_id,status,amount FROM sales_serving`,false,true],
  ["Pro SQL","SQL cho ETL và ELT","ETL: Chuẩn hóa dữ liệu trước khi nạp",["sales_stage"],
    "Nguồn thô gửi mã, tên kênh và số tiền ở dạng văn bản. Mã và số tiền phải là chuỗi chữ số sau khi bỏ khoảng trắng, số tiền phải lớn hơn 0 và kênh phải có nội dung. Tạo sales_clean(sale_id int PRIMARY KEY, channel text, amount int), nạp các dòng hợp lệ với kênh viết thường rồi đọc lại ba cột.",
    `CREATE TABLE sales_clean(sale_id int PRIMARY KEY,channel text,amount int);
    INSERT INTO sales_clean
    SELECT sale_code::int,LOWER(TRIM(raw_channel)),amount_text::int
    FROM (SELECT TRIM(raw_sale_id) AS sale_code,raw_channel,TRIM(raw_amount) AS amount_text FROM sales_stage) s
    WHERE sale_code ~ '^[0-9]+$' AND NULLIF(TRIM(raw_channel),'') IS NOT NULL
      AND CASE WHEN amount_text ~ '^[0-9]+$' THEN amount_text::int>0 ELSE FALSE END;
    SELECT sale_id,channel,amount FROM sales_clean`,false,true],
  ["Pro SQL","SQL cho ETL và ELT","ELT: Tạo báo cáo từ lô đã nạp vào kho",["sales_change_log"],
    "Toàn bộ sự kiện nguồn đã nằm trong kho. Tạo view sales_channel_report ngay trong kho, lấy sự kiện cuối cùng mỗi đơn, bỏ đơn đã xóa hoặc chưa thanh toán, rồi tổng hợp số đơn và tổng tiền theo kênh. Đọc lại channel, order_count và revenue từ view.",
    `CREATE VIEW sales_channel_report AS
    WITH latest AS (
      SELECT DISTINCT ON (sale_id) * FROM sales_change_log ORDER BY sale_id,change_id DESC
    )
    SELECT channel,COUNT(*) AS order_count,SUM(amount) AS revenue
    FROM latest WHERE operation<>'D' AND status='paid' GROUP BY channel;
    SELECT channel,order_count,revenue FROM sales_channel_report`,false,true],
  ["Pro SQL","Giao dịch và khóa dòng","Khóa sản phẩm trước khi giữ hàng",["products"],
    "Khi giữ hàng cho khách, hãy dùng một câu truy vấn để khóa các dòng sản phẩm 1 và 4 bằng SELECT FOR UPDATE theo thứ tự mã tăng dần. Trả product_id và stock từ câu khóa dòng. Bài chạy trong một phiên, khóa tự nhả khi hệ thống kết thúc lượt chạy.",
    "SELECT product_id,stock FROM products WHERE product_id IN (1,4) ORDER BY product_id FOR UPDATE",true]
];
