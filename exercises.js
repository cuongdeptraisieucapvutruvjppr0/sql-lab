import { workplaceExercises } from "./workplace-exercises.js?v=6";

const salesScenarios = [
  ["Đơn hàng theo kênh", "cửa hàng điện tử", "sales_channels", "orders", "order_total", "giá trị đơn (nghìn đồng)", ["Website", "Cửa hàng", "Sàn thương mại"], 4600],
  ["Nhập kho", "kho bán lẻ", "warehouses", "stock_receipts", "received_units", "số sản phẩm nhập kho", ["Kho Bắc", "Kho Nam", "Kho Trung"], 160],
  ["Giao hàng", "bộ phận giao nhận", "delivery_regions", "deliveries", "delivery_minutes", "thời gian giao (phút)", ["Nội thành", "Ngoại thành", "Liên tỉnh"], 180],
  ["Hàng trả lại", "quầy đổi trả", "return_reasons", "returns", "refunded_amount", "tiền hoàn (nghìn đồng)", ["Lỗi sản phẩm", "Sai kích cỡ", "Giao nhầm"], 850],
  ["Thanh toán", "bộ phận thu ngân", "payment_methods", "payments", "amount", "số tiền thanh toán (nghìn đồng)", ["Tiền mặt", "Thẻ", "Chuyển khoản"], 1600],
  ["Khuyến mãi", "đội tiếp thị bán lẻ", "campaigns", "coupon_redemptions", "discount_amount", "mức giảm giá (nghìn đồng)", ["Cuối tuần", "Mở bán", "Khách thân thiết"], 250],
  ["Doanh thu cửa hàng", "chuỗi cửa hàng tiện lợi", "stores", "daily_sales", "revenue", "doanh thu ngày (nghìn đồng)", ["Cầu Giấy", "Hoàn Kiếm", "Hà Đông"], 8000],
  ["Sản phẩm", "cửa hàng thiết bị", "categories", "products", "price", "giá niêm yết (nghìn đồng)", ["Tai nghe", "Bàn phím", "Màn hình"], 2300],
  ["Tồn kho", "kho phụ kiện", "stock_locations", "inventory_checks", "units_on_hand", "số lượng tồn kho", ["Kệ A", "Kệ B", "Kệ C"], 200],
  ["Khách hàng", "bộ phận chăm sóc khách hàng", "customer_segments", "customers", "loyalty_points", "điểm tích lũy", ["Khách mới", "Thân thiết", "Hội viên"], 950],
  ["Đơn bán sỉ", "nhà phân phối hàng tiêu dùng", "wholesale_accounts", "wholesale_orders", "case_count", "số thùng đặt mua", ["Đại lý An Bình", "Đại lý Minh Tâm", "Đại lý Hải Sơn"], 180],
  ["Nhà cung cấp", "bộ phận thu mua", "suppliers", "purchase_orders", "purchase_total", "giá trị nhập hàng (nghìn đồng)", ["An Phát", "Sao Việt", "Thái Sơn"], 7400],
  ["Giỏ hàng", "website bán lẻ", "traffic_sources", "shopping_carts", "cart_value", "giá trị giỏ (nghìn đồng)", ["Tìm kiếm", "Email", "Giới thiệu"], 2100],
  ["Đánh giá sản phẩm", "cửa hàng trực tuyến", "product_lines", "product_reviews", "helpful_votes", "số lượt bình chọn hữu ích", ["Đồ bếp", "Đồ gia dụng", "Đồ cá nhân"], 42],
  ["Bảo hành", "trung tâm bảo hành bán lẻ", "service_centers", "warranty_claims", "repair_minutes", "thời gian sửa (phút)", ["Quầy Bắc", "Quầy Nam", "Quầy Trung"], 150],
  ["Chiết khấu", "chuỗi cửa hàng thời trang", "discount_tiers", "sale_items", "final_price", "giá sau chiết khấu (nghìn đồng)", ["Ưu đãi 10%", "Ưu đãi 20%", "Ưu đãi 30%"], 1800],
  ["Chi phí vận chuyển", "đội hoàn tất đơn hàng", "carriers", "shipments", "shipping_fee", "phí giao hàng (nghìn đồng)", ["Giao nhanh", "Giao tiết kiệm", "Nhận tại quầy"], 120],
  ["Mặt hàng bán ra", "cửa hàng sách", "book_sections", "sales_items", "quantity", "số cuốn bán ra", ["Văn học", "Kỹ năng", "Thiếu nhi"], 36],
  ["Đơn đặt trước", "cửa hàng điện máy", "product_launches", "preorders", "deposit", "tiền đặt cọc (nghìn đồng)", ["Máy ảnh", "Điện thoại", "Máy tính bảng"], 1800],
  ["Hiệu suất bán hàng", "đội bán hàng trực tuyến", "sales_teams", "sales_shifts", "order_count", "số đơn xử lý", ["Ca sáng", "Ca chiều", "Ca tối"], 65]
];

const salesStories = [
  "Cửa hàng điện tử nhận đơn từ website, quầy bán và sàn thương mại điện tử. Mỗi đơn có tổng tiền riêng. Nhân viên cửa hàng ghi lại ngày đặt và nơi khách đặt đơn để theo dõi từng nơi bán.",
  "Khi xe chở hàng đến, nhân viên kho đếm số sản phẩm thực nhận trước khi xếp hàng lên kệ. Mỗi dòng là một lần hàng về ở một kho, giúp quản lý biết hàng đã về đâu và về bao nhiêu.",
  "Sau khi một đơn được giao, nhân viên giao hàng ghi số phút mất để giao xong. Cửa hàng theo dõi thời gian này theo khu vực để biết nơi nào thường phải chờ lâu.",
  "Khi khách trả hàng, nhân viên quầy đổi trả hỏi lý do và ghi số tiền thực tế hoàn lại. Quản lý dùng sổ này để xem vì sao khách thường trả hàng và cửa hàng đã hoàn bao nhiêu tiền.",
  "Mỗi lần khách thanh toán, thu ngân ghi số tiền đã nhận và cách khách trả, chẳng hạn tiền mặt hoặc thẻ. Cuối ca, thu ngân dựa vào sổ này để đối chiếu số tiền thực thu.",
  "Khi khách áp dụng mã giảm giá, cửa hàng ghi vào sổ số tiền được giảm và chương trình đã cấp mã. Nhân viên phụ trách khuyến mãi dùng sổ này để theo dõi chi phí của từng chương trình.",
  "Cuối ngày, quản lý mỗi cửa hàng tiện lợi chốt tổng tiền bán hàng của ngày đó. Mỗi dòng là một cửa hàng trong một ngày, giúp quản lý chuỗi so sánh các điểm bán.",
  "Nhân viên cửa hàng thiết bị lưu giá niêm yết khi đưa một sản phẩm vào danh mục. Mỗi dòng là một sản phẩm thuộc một nhóm hàng, giúp nhân viên kiểm tra mức giá đang công bố cho khách.",
  "Nhân viên kho đi từng kệ và đếm lượng hàng còn lại. Mỗi dòng ghi một lần kiểm kê ở một vị trí, giúp quản lý biết kệ nào còn hàng và kệ nào cần bổ sung.",
  "Khách mua hàng được tích điểm. Nhân viên chăm sóc khách ghi lại số điểm của khách cùng nhóm hội viên để theo dõi quyền lợi và ưu đãi của từng nhóm.",
  "Các đại lý đặt hàng theo thùng thay vì mua lẻ từng món. Nhân viên bán sỉ ghi ngày đặt, đại lý và số thùng để kho biết phải chuẩn bị bao nhiêu hàng.",
  "Khi đặt hàng từ nhà cung cấp, nhân viên mua hàng ghi số tiền của lần đặt đó. Kế toán dùng dữ liệu này để theo dõi cửa hàng đã đặt bao nhiêu tiền hàng từ từng nhà cung cấp.",
  "Người mua trên website có thể thêm hàng vào giỏ trước khi trả tiền. Cửa hàng ghi giá trị giỏ và cách khách tìm đến website. Đây là tiền hàng trong giỏ, có thể chưa trở thành doanh thu.",
  "Người mua có thể bấm hữu ích dưới một bài đánh giá. Cửa hàng ghi số lượt bấm của từng bài và dòng sản phẩm liên quan để biết đánh giá nào được khách thấy có ích.",
  "Khi hoàn tất một ca bảo hành, kỹ thuật viên ghi số phút sửa và quầy tiếp nhận. Quản lý dùng số liệu để xem thời gian xử lý ở từng quầy.",
  "Khi một mặt hàng được bán với ưu đãi, thu ngân ghi mức ưu đãi và số tiền khách phải trả sau khi giảm. Dữ liệu này giúp cửa hàng kiểm tra giá bán thực tế theo từng mức ưu đãi.",
  "Trước khi chuyển hàng cho khách, nhân viên đóng gói ghi hình thức giao và phí giao của từng kiện. Sổ này giúp cửa hàng kiểm tra mức phí giữa giao nhanh, giao tiết kiệm và nhận tại quầy.",
  "Cuối ngày, nhân viên cửa hàng sách ghi số cuốn đã bán tại từng khu, như Văn học, Kỹ năng hay Thiếu nhi. Một dòng là số cuốn ghi nhận ở một khu vào một ngày, chứ không phải tên một cuốn sách.",
  "Khách có thể đặt trước thiết bị chưa mở bán bằng một khoản cọc. Nhân viên cửa hàng ghi số tiền cọc và nhóm thiết bị để biết khách đã giữ chỗ và thanh toán trước bao nhiêu.",
  "Cuối ca, nhân viên bán hàng trực tuyến ghi số đơn đã xử lý trong ca. Quản lý dùng số liệu để biết ca nào bận hơn và bố trí nhân viên phù hợp."
];

const topics = [
  ["SELECT và hiển thị dữ liệu", "Cơ bản", ({ event, metric, measure }) => [
    "Chọn cột cần xem", `Lấy record_id, recorded_on và ${metric} (${measure}) từ ${event}.`,
    `SELECT record_id, recorded_on, ${metric} FROM ${event}`
  ]],
  ["WHERE, lọc và sắp xếp", "Cơ bản", ({ event, metric, threshold }) => [
    "Lọc theo ngưỡng", `Lấy record_id và ${metric} với ${metric} lớn hơn ${threshold}. Xếp giảm dần theo ${metric}, sau đó tăng dần theo record_id.`,
    `SELECT record_id, ${metric} FROM ${event} WHERE ${metric} > ${threshold} ORDER BY ${metric} DESC, record_id`, true
  ]],
  ["Hàm tổng hợp và GROUP BY", "Cơ bản", ({ event, metric }) => [
    "Thống kê theo nhóm", `Trả về group_id, số bản ghi dưới tên record_count và tổng ${metric} dưới tên total_value cho từng nhóm trong ${event}.`,
    `SELECT group_id, COUNT(*) AS record_count, SUM(${metric}) AS total_value FROM ${event} GROUP BY group_id`
  ]],
  ["JOIN", "Trung cấp", ({ group, event, metric }) => [
    "Ghép tên nhóm", `Hiện record_id, group_name và ${metric} cho mọi bản ghi. Nối ${event} với ${group} qua group_id.`,
    `SELECT e.record_id, g.group_name, e.${metric} FROM ${event} e JOIN ${group} g USING (group_id)`
  ]],
  ["Truy vấn con và EXISTS", "Trung cấp", ({ group, event }) => [
    "Tìm nhóm chưa có dữ liệu", `Dùng NOT EXISTS để lấy group_id và group_name trong ${group} khi nhóm chưa có bản ghi ở ${event}.`,
    `SELECT g.group_id, g.group_name FROM ${group} g WHERE NOT EXISTS (SELECT 1 FROM ${event} e WHERE e.group_id = g.group_id)`
  ]],
  ["Chuỗi, ngày giờ và phép tập hợp", "Trung cấp", ({ event }) => [
    "Đếm bản ghi theo tháng", `Trả về month_start (ngày đầu tháng, kiểu date) và record_count từ ${event}. Xếp tháng sớm trước.`,
    `SELECT DATE_TRUNC('month', recorded_on)::date AS month_start, COUNT(*) AS record_count FROM ${event} GROUP BY 1 ORDER BY 1`, true
  ]],
  ["CTE", "Nâng cao", ({ event, metric }) => [
    "So sánh tổng với mức trung bình", `Dùng CTE tính total_value là tổng ${metric} cho từng group_id. Trả về group_id và total_value của các nhóm có tổng trên mức trung bình của những nhóm có dữ liệu.`,
    `WITH totals AS (SELECT group_id, SUM(${metric}) AS total_value FROM ${event} GROUP BY group_id) SELECT group_id, total_value FROM totals WHERE total_value > (SELECT AVG(total_value) FROM totals)`
  ]],
  ["Window functions", "Nâng cao", ({ event, metric }) => [
    "Tính tổng lũy kế", `Trả về group_id, record_id và running_total của ${metric} trong từng nhóm. Cộng theo recorded_on tăng dần, rồi record_id tăng dần khi trùng ngày.`,
    `SELECT group_id, record_id, SUM(${metric}) OVER (PARTITION BY group_id ORDER BY recorded_on, record_id ROWS UNBOUNDED PRECEDING) AS running_total FROM ${event}`
  ]],
  ["Thêm, sửa và xóa dữ liệu", "Trung cấp", ({ event, metric, threshold }) => [
    "Sửa số liệu đã xác minh", `Cập nhật ${metric} thành ${threshold} cho bản ghi record_id = 1 trong ${event}. Dùng RETURNING để trả về record_id và ${metric}.`,
    `UPDATE ${event} SET ${metric} = ${threshold} WHERE record_id = 1 RETURNING record_id, ${metric}`, false, true
  ]],
  ["Ràng buộc, hiệu năng và phân tích", "Nâng cao", ({ event }) => [
    "Tạo chỉ mục cho truy vấn theo ngày", `Tạo chỉ mục ${event}_group_date_idx trên ${event} theo thứ tự group_id, recorded_on. Sau đó dùng SELECT lấy indexname của chỉ mục đó từ pg_indexes trong schema public.`,
    `CREATE INDEX ${event}_group_date_idx ON ${event} (group_id, recorded_on); SELECT indexname FROM pg_indexes WHERE schemaname = 'public' AND tablename = '${event}' AND indexname = '${event}_group_date_idx'`, false, true
  ]]
];

const alternatePrompts = [
  ({ event, metric }) => [
    "Đổi nhãn cột báo cáo", `Lấy record_id dưới tên entry_id và ${metric} dưới tên measured_value từ ${event}.`,
    `SELECT record_id AS entry_id, ${metric} AS measured_value FROM ${event}`
  ],
  ({ event, metric, threshold }) => [
    "Tìm số đo trong khoảng", `Trả về record_id và ${metric} trong khoảng ${Math.floor(threshold / 2)} đến ${threshold}, tính cả hai đầu.`,
    `SELECT record_id, ${metric} FROM ${event} WHERE ${metric} BETWEEN ${Math.floor(threshold / 2)} AND ${threshold}`
  ],
  ({ event, metric }) => [
    "Tìm biên độ từng nhóm", `Với mỗi group_id trong ${event}, trả về giá trị ${metric} thấp nhất là min_value và cao nhất là max_value.`,
    `SELECT group_id, MIN(${metric}) AS min_value, MAX(${metric}) AS max_value FROM ${event} GROUP BY group_id`
  ],
  ({ group, event }) => [
    "Giữ nhóm chưa có hoạt động", `Dùng LEFT JOIN lấy group_id, group_name và record_count cho mọi nhóm. Nhóm chưa có bản ghi phải có record_count bằng 0.`,
    `SELECT g.group_id, g.group_name, COUNT(e.record_id) AS record_count FROM ${group} g LEFT JOIN ${event} e USING (group_id) GROUP BY g.group_id, g.group_name`
  ],
  ({ event, metric }) => [
    "So sánh với trung bình cùng nhóm", `Trả về record_id và ${metric} của những bản ghi có giá trị cao hơn trung bình của chính group_id đó. Dùng truy vấn con tương quan.`,
    `SELECT e.record_id, e.${metric} FROM ${event} e WHERE e.${metric} > (SELECT AVG(peer.${metric}) FROM ${event} peer WHERE peer.group_id = e.group_id)`
  ],
  ({ group }) => [
    "Tạo nhãn chữ hoa", `Từ ${group}, trả về group_id và group_label là group_name viết hoa.`,
    `SELECT group_id, UPPER(group_name) AS group_label FROM ${group}`
  ],
  ({ event, metric, threshold }) => [
    "Lọc trước khi tổng hợp", `Dùng CTE lọc các bản ghi có ${metric} từ ${threshold} trở lên. Từ tập đã lọc, lấy group_id và số bản ghi high_count theo từng nhóm có dữ liệu.`,
    `WITH high_readings AS (SELECT group_id FROM ${event} WHERE ${metric} >= ${threshold}) SELECT group_id, COUNT(*) AS high_count FROM high_readings GROUP BY group_id`
  ],
  ({ event, metric }) => [
    "Đọc số đo liền trước", `Dùng LAG trả về record_id, group_id và previous_value là ${metric} của bản ghi trước trong cùng nhóm. Xét recorded_on rồi record_id tăng dần. Bản ghi đầu tiên có previous_value bằng NULL.`,
    `SELECT record_id, group_id, LAG(${metric}) OVER (PARTITION BY group_id ORDER BY recorded_on, record_id) AS previous_value FROM ${event}`
  ],
  ({ event, metric }) => [
    "Xóa bản ghi bị nhập nhầm", `Xóa bản ghi record_id = 3 khỏi ${event}. Dùng RETURNING lấy record_id và ${metric} của dòng vừa xóa.`,
    `DELETE FROM ${event} WHERE record_id = 3 RETURNING record_id, ${metric}`, false, true
  ],
  ({ group }) => [
    "Ràng buộc tên nhóm duy nhất", `Thêm UNIQUE cho group_name của ${group}, đặt tên ràng buộc unique_group_name. Sau đó trả về constraint_name của nó từ information_schema.table_constraints.`,
    `ALTER TABLE ${group} ADD CONSTRAINT unique_group_name UNIQUE (group_name); SELECT constraint_name FROM information_schema.table_constraints WHERE table_schema = 'public' AND table_name = '${group}' AND constraint_name = 'unique_group_name' AND constraint_type = 'UNIQUE'`, false, true
  ]
];

const literal = (text) => "'" + text.replaceAll("'", "''") + "'";
const businessNeeds = [
  [
    () => "Nhân viên cần một danh sách theo từng lần ghi nhận, có mã để đối chiếu, ngày phát sinh và số liệu đã ghi.",
    () => "Đội vận hành nhập báo cáo vào một mẫu dùng chung. Giữ mỗi lần ghi nhận trên một dòng, chỉ đưa mã dòng và số liệu vào mẫu."
  ],
  [
    threshold => `Quản lý chỉ muốn kiểm tra những lần ghi nhận vượt ${threshold}. Đưa số lớn nhất lên trước và dùng mã dòng để phân biệt các số bằng nhau.`,
    threshold => `Nhân viên đang rà soát các lần ghi nhận trong khoảng từ ${Math.floor(threshold / 2)} đến ${threshold}, tính cả hai đầu.`
  ],
  [
    () => "Quản lý cần so sánh các nhóm. Mỗi nhóm có một dòng báo cáo, cho biết đã ghi nhận bao nhiêu lần và tổng số liệu là bao nhiêu.",
    () => "Đội vận hành muốn biết mức dao động của từng nhóm qua số thấp nhất và cao nhất đã ghi nhận."
  ],
  [
    () => "Báo cáo hiện dùng mã nhóm nên nhân viên khó đọc. Họ cần thấy tên nhóm bên cạnh số liệu của từng lần ghi nhận.",
    () => "Quản lý cần biết mỗi nhóm đã phát sinh bao nhiêu lần. Các nhóm chưa có hoạt động vẫn phải xuất hiện với số đếm bằng 0."
  ],
  [
    () => "Đội vận hành cần danh sách những nhóm đã được khai báo nhưng chưa phát sinh hoạt động.",
    () => "Quản lý muốn xem những lần ghi nhận cao hơn mức trung bình của chính nhóm đó."
  ],
  [
    () => "Quản lý muốn đếm số lần ghi nhận theo từng tháng, dùng ngày đầu tháng làm mốc và trình bày từ tháng sớm đến tháng muộn.",
    () => "Nhóm báo cáo muốn các tên nhóm xuất hiện bằng chữ in hoa để đồng nhất với nhãn trên báo cáo."
  ],
  [
    () => "Đội phân tích cần tính tổng riêng cho từng nhóm có hoạt động, rồi tìm những nhóm có tổng cao hơn mức trung bình của các nhóm đó.",
    threshold => `Đội phân tích coi mức từ ${threshold} trở lên là cao. Họ muốn xử lý theo hai bước và đếm số lần đạt mức đó ở từng nhóm có phát sinh.`
  ],
  [
    () => "Quản lý muốn thấy tổng tích lũy sau từng lần ghi nhận trong mỗi nhóm. Xét theo ngày; nếu cùng ngày, xét mã dòng từ nhỏ đến lớn.",
    () => "Quản lý muốn đặt số liệu lần trước cạnh mỗi lần ghi nhận trong cùng nhóm. Xét theo ngày rồi mã dòng. Lần đầu của mỗi nhóm chưa có số liệu trước."
  ],
  [
    threshold => `Nhân viên xác nhận số đúng của dòng số 1 là ${threshold}. Hãy sửa dòng đó và trả lại thông tin vừa cập nhật để kiểm tra.`,
    () => "Nhân viên phát hiện dòng số 3 được nhập nhầm. Hãy xóa dòng này và trả lại thông tin của dòng vừa xóa để đối chiếu."
  ],
  [
    () => "Nhân viên thường tra cứu lịch sử theo nhóm và ngày. Đội dữ liệu cần tạo chỉ mục theo nhóm trước, ngày sau, rồi xác nhận chỉ mục đã xuất hiện trong danh mục PostgreSQL.",
    () => "Nhân viên dùng tên nhóm để nhận diện dữ liệu. Đội dữ liệu cần ngăn trùng tên bằng ràng buộc duy nhất rồi xác nhận ràng buộc trong danh mục PostgreSQL."
  ]
];

function makeExercise(salesScenario, topicIndex, scenarioIndex, id) {
  const [scenario, organization, group, event, metric, measure, names, scale] = salesScenario;
  const [topicName, level, primaryPrompt] = topics[topicIndex];
  const buildPrompt = scenarioIndex % 2 ? alternatePrompts[topicIndex] : primaryPrompt;
  const threshold = Math.floor(scale / 2) + id % 7;
  const [action, requirement, query, ordered = false, changesData = false] =
    buildPrompt({ group, event, metric, measure, threshold });
  const groups = [...names, "Nhóm dự phòng"];
  const rows = Array.from({ length: 8 + id % 5 }, (_, index) => {
    const groupId = index % 3 + 1;
    const month = String(1 + (id + Math.floor(index / 3)) % 12).padStart(2, "0");
    const day = String(3 + index % 3 * 4).padStart(2, "0");
    const value = 1 + (id * 11 + index * 17) % scale;
    return { groupId, month, day, value };
  });
  const first = rows[0];
  const year = 2020 + topicIndex;
  const bookReport = event === "sales_items" && topicIndex === 0;
  const businessGoal = businessNeeds[topicIndex][scenarioIndex % 2](threshold);
  return {
    id, level, topic: topicName, scenario,
    difficulty: level === "Cơ bản" ? "Làm quen" : level === "Trung cấp" ? "Luyện tập" : "Thử thách",
    title: `${scenario} · ${action}`,
    dataContext: `${salesStories[scenarioIndex]} Ví dụ, dòng số 1 thuộc ${names[0]} vào ngày ${first.day}/${first.month}/${year}. Số liệu ghi trong dòng là ${first.value}, thể hiện ${measure}.`,
    context: bookReport
      ? `Quản lý cửa hàng muốn in một danh sách ngắn để dò lại sổ bán sách. Giữ nguyên từng dòng đã ghi, chỉ hiện số thứ tự của dòng và số cuốn bán được. Chẳng hạn, dòng số 1 sẽ hiện “1 — ${first.value} cuốn”.`
      : businessGoal,
    description: requirement,
    query, ordered, changesData,
    tables: [
      { name: event, description: `Mỗi dòng là một lần ghi nhận. record_id là mã bản ghi, recorded_on là ngày ghi nhận, ${metric} là ${measure}. group_id cho biết bản ghi thuộc nhóm nào trong bảng ${group}.` },
      { name: group, description: `Mỗi dòng là một nhóm, như ${names[0]} hoặc ${names[1]}. group_id là mã nhóm, group_name là tên nhóm. Nhóm dự phòng chưa có bản ghi.` }
    ],
    seed: `
      CREATE TABLE ${group} (group_id integer PRIMARY KEY, group_name text NOT NULL);
      CREATE TABLE ${event} (record_id integer PRIMARY KEY, group_id integer NOT NULL REFERENCES ${group}, recorded_on date NOT NULL, ${metric} integer NOT NULL CHECK (${metric} >= 0));
      INSERT INTO ${group} VALUES ${groups.map((name, index) => `(${index + 1}, ${literal(name)})`).join(", ")};
      INSERT INTO ${event} VALUES ${rows.map(({groupId, month, day, value}, index) =>
        `(${index + 1}, ${groupId}, '${year}-${month}-${day}', ${value})`).join(", ")};
    `
  };
}

// Keep the shuffled order stable so saved work always opens the same exercise.
let shuffleSeed = 20261204;
function shuffleScenarios(previousScenario) {
  const order = salesScenarios.map((_, index) => index);
  for (let index = order.length - 1; index > 0; index--) {
    shuffleSeed = (Math.imul(shuffleSeed, 1664525) + 1013904223) >>> 0;
    const swap = Math.floor(shuffleSeed / 2 ** 32 * (index + 1));
    [order[index], order[swap]] = [order[swap], order[index]];
  }
  if (order[0] === previousScenario) [order[0], order[1]] = [order[1], order[0]];
  return order;
}

let previousScenario;
const foundationExercises = topics.flatMap((_, topicIndex) => {
  const order = shuffleScenarios(previousScenario);
  previousScenario = order.at(-1);
  const available = topics[topicIndex][1] === "Cơ bản" ? order.slice(0, 8) : order;
  return available.map((scenarioIndex, position) =>
    makeExercise(salesScenarios[scenarioIndex], topicIndex, scenarioIndex, topicIndex * salesScenarios.length + position + 1)
  );
});

export const levels = ["Cơ bản", "Trung cấp", "Nâng cao", "Pro SQL"];
const allExercises = [...foundationExercises, ...workplaceExercises];
export const exercises = levels.flatMap(level => allExercises.filter(exercise => exercise.level === level))
  .map((exercise, index) => ({ ...exercise, position: index + 1 }));
