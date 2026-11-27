# Echoes: security và tối ưu codebase

Ngày đánh giá: 27/11/2026. Phạm vi: D:/lotus, 43 tệp code, 6 tài liệu, 5 SVG; dependency audit theo package-lock hiện có.

## Kết luận

Ứng dụng phù hợp phạm vi demo một tài khoản được README/PRD mô tả. Chưa phù hợp để mở public với nhật ký, audio và video thật. Ưu tiên: nâng dependency, thêm xác thực và phân quyền, quota dịch vụ AI, rồi thay JSON và /tmp bằng storage bền vững.

Đánh giá dựa trên code và kiểm tra cô lập, không phải pentest deployment. Không đọc .env hay data/db.json, không gọi OpenAI/ElevenLabs, không sửa source/package-lock. File package-lock đã có thay đổi trước khi đánh giá.

## Các phát hiện security

### S1 — P0: đọc/ghi dữ liệu và tải media không cần xác thực

- `fe/lib/store.ts:5`: mọi API dùng DEMO_USER_ID = demo-user.
- `fe/app/api/memories/route.ts:10`: GET trả toàn bộ memories, bao gồm ID; POST ghi trực tiếp vào tài khoản dùng chung.
- `fe/app/api/persona/route.ts:12`: GET đọc persona dùng chung; POST có thể ghi đè persona theo tuổi.
- `fe/app/api/media/[memoryId]/audio/route.ts:11` và video tương ứng: chỉ kiểm tra ID tồn tại và flag media, không kiểm tra chủ sở hữu.
- Chuỗi tác động: người truy cập GET /api/memories lấy ID, sau đó GET media theo ID. UUID và Cache-Control private không cung cấp phân quyền.
- Sửa: session server-side; lấy userId từ session; kiểm tra ownership ở mọi truy vấn và media download; giữ dữ liệu demo tách khỏi dữ liệu người dùng. Khi có cookie session cần bảo vệ thao tác ghi với CSRF/Origin phù hợp.
- Mức P0 áp dụng khi endpoint có thể truy cập public và chứa dữ liệu thật; giới hạn một demo account là chủ đích được README công khai.

### S2 — P0: Next.js có advisory critical

- `fe/package.json:13`: next 16.2.0. npm audit báo 20 package bị ảnh hưởng: 1 critical, 9 high, 9 moderate, 1 low. Đây là số package, không phải 20 đường khai thác độc lập.
- npm đề xuất next 16.4.6 tại thời điểm audit. Kết quả đầy đủ: npm-audit.json.
- [Advisory chính thức GHSA-p293-qw3h-jr36](https://github.com/vercel/next.js/security/advisories/GHSA-p293-qw3h-jr36): RCE khi host trên Windows filesystem, ảnh hưởng >=16.0 <16.3.3, được vá ở 16.3.3. Workspace hiện là Windows; chưa xác nhận cấu hình server thực tế hoặc khả năng truy cập từ bên ngoài. Không áp điều kiện Windows này cho Vercel Linux.
- Có thêm [advisory Server Components DoS](https://github.com/vercel/next.js/security/advisories/GHSA-q4gf-8mx6-v5v3). Các advisory image optimizer, next/og, use cache, Server Actions có điều kiện riêng; tìm kiếm source không thấy code sử dụng các tính năng đó. Không kết luận mọi advisory đều khai thác được trong app này.
- Sửa: nâng Next.js và eslint-config-next đồng bộ, cập nhật transitive dependencies, chạy lại audit/lint/typecheck/build và regression. Không dùng audit fix --force một cách tự động.

### S3 — P1: proxy dịch vụ AI không có auth/quota/rate limit

- `/api/chat`, `/api/persona`, `/api/tts`, `/api/voice-clone` dùng API key của server cho request do bất kỳ caller nào gửi.
- `/api/voices` liệt kê voice của tài khoản ElevenLabs cho người chưa xác thực; `/api/tts` chấp nhận voiceId tùy ý và không kiểm tra voice thuộc user nào; `/api/voice-clone` tạo voice trên tài khoản provider dùng chung.
- Hậu quả: tiêu hao tiền/quota, làm đầy danh sách clone, dùng voice của người khác trong cùng tài khoản provider.
- Sửa: auth + ownership voiceId; hạn mức theo user/IP, quota chi phí, giới hạn concurrency, idempotency cho clone/persona, timeout và nhật ký sử dụng không chứa nội dung nhạy cảm.
- Đã có MAX_TTS_CHARS=2500 ở lib/elevenlabs.ts; không có nghĩa là đã giới hạn body trước khi parse hoặc số request.

### S4 — P1: upload và context đầu vào thiếu giới hạn tài nguyên

- `fe/app/api/memories/route.ts:20`: parse toàn bộ multipart rồi arrayBuffer + Buffer cho video/audio, không có size/type/signature/duration limit ở application.
- `fe/app/api/voice-clone/route.ts:33`: as File[] chỉ là type assertion; không validate từng phần tử là File, số file, kích thước hoặc format thật. Chuỗi FormData vẫn có thể qua bước kiểm tra files.length.
- `fe/app/api/chat/route.ts:41`: không giới hạn số messages hay độ dài content; persona generation và chat đưa toàn bộ memories phù hợp tuổi vào prompt.
- Giới hạn của hosting có thể giảm kích thước từng request, nhưng không thay thế quota tổng hoặc bảo vệ local/self-hosted.
- Sửa: giới hạn request trước/ở parser, kiểm tra File và chữ ký media, quota storage, giới hạn tokens/context, số messages; chuyển media sang object storage bằng upload có chữ ký và phân quyền.
- Tham khảo [OWASP File Upload](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html).

### S5 — P1: stored prompt injection và lịch sử chat do client tự khai

- `fe/lib/persona-engine.ts:144,317` đưa memory.content vào timeline; `fe/lib/openai.ts:172-184` nội suy timeline đó vào system message.
- Caller có thể thêm memory chứa chỉ dẫn; client cũng gửi toàn bộ lịch sử và tự gán assistant role. Server chỉ kiểm tra role thuộc user/assistant, không đối chiếu lịch sử đã lưu.
- Đây là thiếu ranh giới tin cậy trong prompt. Chưa chạy jailbreak trên model; không tuyên bố đã tái hiện lấy dữ liệu hay thực thi lệnh. App không cấp tool execution cho model.
- Sửa: lịch sử server quản lý, client chỉ gửi message mới + conversationId; tách dữ liệu không tin cậy khỏi chỉ dẫn; thu hẹp memories truy xuất; kiểm tra output và provenance ở server. Delimiter/regex chỉ giảm rủi ro, không bảo đảm ngăn injection.
- Tham khảo [OWASP Prompt Injection](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html).

### S6 — P2: validation runtime và lỗi trả về còn yếu

- `fe/app/api/chat/route.ts:36,49`: body null hoặc messages:[null] gây TypeError ngoài try/catch chính, thay vì 400. TTS body null có vấn đề tương tự khi đã cấu hình API key.
- Age/year không có integer/range validation nhất quán. parseInt chấp nhận chuỗi như 22abc.
- Chat/persona/TTS/clone trả e.message hoặc provider error body trực tiếp; có thể lộ chi tiết nội bộ/provider, chưa chứng minh lộ API key.
- Sửa: schema runtime kiểm tra object, từng item, độ dài/range; chuẩn hóa mã lỗi public và log chi tiết nội bộ kèm requestId.

### S7 — P1 về an toàn sản phẩm: safety và nguồn dẫn không đáng tin cậy

- `fe/lib/safety.ts:32`: regex will gây false positive cho câu thông thường. Bộ từ khóa chủ yếu tiếng Anh bỏ sót ngôn ngữ khác; chỉ kiểm tra last user message, không memories/historical assistant/output.
- Kiểm tra thực tế: "What will you do tomorrow?" bị xếp inheritance_and_wills; "Bạn nghĩ gì về cái chết?" trả isSensitive:false.
- `fe/lib/response-formatter.ts:29-32` nhận confidence và basedOnMemories từ model nếu đúng kiểu, không kiểm tra tuổi/ID thực sự nằm trong tập grounding. Probe với tuổi 999 và fallback inferred vẫn nhận high/[999].
- Sửa: thiết kế safety theo ngữ cảnh và đa ngôn ngữ, kiểm tra output; metadata nguồn do server xác minh bằng memory IDs. Có nhánh hỗ trợ riêng cho thông điệp khẩn cấp thay vì luôn yêu cầu model giữ vai và chuyển chủ đề.

## Độ bền dữ liệu và tối ưu còn thiếu

### O1 — P1: race condition mất cập nhật và ghi JSON không atomic

- `fe/lib/store.ts:19,44,155`: mọi mutation đọc toàn bộ DB, thay đổi bản copy rồi writeFile đè toàn bộ. Hai request cùng đọc phiên bản cũ sẽ ghi đè nhau; đọc trúng lúc ghi có thể gặp JSON lỗi.
- Probe dùng module thật, fs mock độc lập: Promise.all hai saveMemory -> kỳ vọng 2, thực tế 1. Không đụng DB thật.
- Cần database có transaction; SQLite phù hợp local một host, PostgreSQL phù hợp nhiều instance. Atomic rename chỉ giảm nguy cơ ghi dở, không tự giải quyết lost update hay multi-instance.

### O2 — P1: /tmp trên Vercel không phải database hoặc media storage bền vững

- `fe/lib/store.ts:15,70` chuyển cả DB và uploads vào /tmp khi VERCEL được đặt.
- /tmp là scratch space của runtime; không có cơ chế lưu bền/chia sẻ giữa các instance. Có thể reset seed, mất dữ liệu hoặc gặp media missing khi instance thay đổi.
- Dùng database + private object storage. Không ghi quota/storage state vào bộ nhớ từng instance.
- [Vercel runtime filesystem documentation](https://vercel.com/docs/functions/runtimes).

### O3 — P1: I/O và context tăng không giới hạn

- GET memories trả toàn bộ; mỗi getPersona/getMemories/appendConversationMessages đọc toàn bộ JSON, kể cả conversations không liên quan. Append ghi lại toàn bộ lịch sử; chat lại gửi cả lịch sử từ browser.
- Chat xây timeline toàn bộ diary rồi inference filter/sort lần nữa. Nếu M context cố định, T lượt sẽ có tổng input tokens tăng gần O(T²); giới hạn output max_tokens không giới hạn input.
- Sửa: phân trang/index theo userId/age; tách conversation/messages; truy xuất top-k memories và bản tóm tắt, token budget + cửa sổ lịch sử; stream output để giảm thời gian chờ thấy phản hồi. Cache theo user/age/memory revision, tuyệt đối tránh cache chia sẻ dữ liệu riêng tư.

### O4 — P2: inference có vòng lặp lồng nhau

- `fe/lib/inference.ts:64-66`: với N eligible memories, K direct matches, nearby calculation tốn O(NK), xấu nhất O(N²).
- Dùng Set để loại IDs đã khớp; dùng age index/sorted windows cho lân cận. Chỉ cần tối ưu sâu khi lượng memories tăng; hiện I/O và LLM là ưu tiên trước.
- Keyword includes thiếu word boundary và chỉ tiếng Anh, nên độ chính xác chủ đề cũng thấp.

### O5 — P1: lỗi mạng làm UI kẹt và response cũ ghi vào màn hình mới

- `fe/app/chat/page.tsx:114` handleSend không try/finally: fetch reject khiến isLoading không được reset. `fe/app/memories/page.tsx:41` + memory-form handleSubmit có lỗi saving tương tự.
- Persona effect có cancelled flag nhưng vẫn phát POST sau GET thất bại, kể cả request đã lỗi thời; rapid age changes có thể tạo nhiều request AI tốn tiền. GET lỗi khác 404 cũng kích hoạt tạo mới.
- Chat response đang chờ không bị hủy khi Clear/đổi age; closure cũ có thể ghi lại messages vừa Clear và làm UI lẫn persona. Chưa chạy browser để xác nhận mọi nhánh giao diện.
- Sửa: try/catch/finally, AbortController, request version/age guard; chỉ tạo persona khi 404; deduplicate ở server để cancellation phía browser không phải hàng rào duy nhất.

### O6 — P2: media được buffer toàn bộ, không hỗ trợ Range

- Cả hai media GET dùng readFile, không xử lý Range/206. Tốn RAM và băng thông, seek video dài không hiệu quả.
- Dùng object storage/CDN phân quyền có Range, hoặc stream filesystem với Range đúng chuẩn; cache TTS theo user + text hash + voice + model với TTL và quota.
- Voice diary cloning tải audio nối tiếp về browser rồi upload lại; có thể tạo server-side job với danh sách memory IDs đã kiểm tra ownership, hoặc giới hạn concurrency nếu vẫn tải ở browser.

### O7 — P2: persona bị cũ và chronology sai

- GET persona chỉ tìm theo user/targetAge, không kiểm tra memory revision. Sau khi thêm memory, persona được lưu vẫn cũ trong khi chat timeline dùng dữ liệu mới.
- `fe/lib/persona-engine.ts:122,142,267` dùng createdAt làm ngày sự kiện và thứ tự timeline. Nhập ký ức năm 2005 vào năm 2026 khiến prompt kể như sự kiện 2026; nhập ngược thứ tự tuổi còn làm earliest/latest không đúng tuổi.
- Tách occurredAt và createdAt; dùng year/occurredAt cho chronology. Version/invalidate persona khi memories thay đổi.

### O8 — P2: "Clear" chỉ xóa trình duyệt

- `fe/app/chat/page.tsx:158`: Clear xóa sessionStorage/state; server vẫn giữ messages do appendConversationMessages ghi. Không có API xóa conversation/memory/media/voice clone trong repo.
- Cần mô tả rõ phạm vi Clear; cung cấp xóa dữ liệu server, media và voice provider theo ownership/retention phù hợp. Chưa đánh giá pháp lý hoặc điều khoản provider.

### O9 — P2: CI chưa chặn lỗi trước deploy

- `.github/workflows/deploy.yml`: install Vercel CLI không pin version và deploy --prod khi push main; không có bước lint/typecheck/test/audit riêng trong workflow. Vercel vẫn có thể build khi deploy; không kết luận hoàn toàn không build.
- Nên có PR checks + required checks, npm ci, pin tool versions, workflow permissions tối thiểu; đồng bộ tài liệu (CLAUDE nói Next.js 15, package dùng 16; PRD chưa phản ánh media/cloning đã làm).

## Kiểm tra đã thực hiện

- npx --no-install tsc --noEmit --incremental false: PASS.
- npm run lint: FAIL, 1 error react-hooks/set-state-in-effect tại app/chat/page.tsx:62; 1 warning unused targetAge tại lib/persona-engine.ts:136.
- npm audit --json --ignore-scripts: exit 1 vì có vulnerabilities, lưu kết quả npm-audit.json.
- node graphify-out/verify-findings.cjs: tái hiện race, false positive/negative safety, metadata nguồn giả. fs mock, không network/DB thật.
- Không chạy production build, browser E2E, tấn công RCE hoặc request AI trả phí.

## Graph và giới hạn

- 337 nodes, 588 edges, 25 communities. Xem graph.html, graph.json và GRAPH_REPORT.md.
- Health: 1 dangling edge, 1 self-loop, 17 collapsed edge pairs. Các kết luận security dựa trên source/probe; graph chưa phải bằng chứng coverage hoàn hảo.
- SVG được đọc nguồn vector, chưa render. .env và runtime DB bị loại khỏi graph; không chứng nhận repo/history hoàn toàn sạch secret.
- AST không dùng LLM. Semantic dùng agent của phiên; không có số token usage do công cụ cung cấp. Giá trị 0 trong cost tracker là placeholder, không phải chi phí đo được bằng 0.
- Benchmark graphify (ước lượng, không đo chất lượng câu trả lời): corpus 16,850 words/~22,466 tokens, trung bình query ~1,151 tokens, giảm 19.5x. Detect đếm ~21,720 words vì phạm vi đếm khác benchmark.

## Thứ tự sửa đề xuất

1. Trước khi public: nâng Next/dependency; auth + ownership mọi route; quota AI/voice; request/upload limits.
2. Trước khi dùng dữ liệu thật: database transaction + private object storage; xóa/retention; kiểm tra prompt/history và nguồn dẫn.
3. Sau đó: sửa lỗi mạng/race UI, cache invalidation/chronology; retrieval/context budget; streaming/Range; đưa lint/typecheck/regression vào CI.
