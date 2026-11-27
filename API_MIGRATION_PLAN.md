# Kế hoạch port API .NET sang Java Spring Boot

## Phạm vi và quy ước

- Nguồn API: `original/JobHunterCapstoneProject/backend/JobHunter.WebAPI/Controllers` và routes khai báo trong `Program.cs`.
- Đích: `backend/src/main/java/id/vn/quocdk/careerhub` (Spring Boot). Route checklist hiển thị path .NET; các route đã có ở Java dùng prefix `/api/v1` (ví dụ `/api/users/me` → `/api/v1/users/me`).
- `✅` = đã có controller/mapping Java tương ứng theo source hiện tại và các ghi chú sep11–sep13; `⬜` = chưa thấy port. Dấu tick ghi nhận mapping đã port, không thay cho kiểm thử parity nghiệp vụ.
- Các mục gắn **XỬ LÝ SAU** là phần cần thiết kế/đối chiếu riêng do realtime, tích hợp, scoring, side effect hoặc chạy nền; không nên coi như CRUD thường.
- Tổng: **102 REST endpoints** được phát hiện từ attribute routes; hai SignalR hubs được theo dõi riêng bên dưới.

## Checklist endpoints

### Admin

- [✅] `GET /api/admin/company-registrations` — `GetCompanyRegistrations`
- [✅] `GET /api/admin/company-registrations/{uid}` — `GetCompanyRegistration`
- [✅] `PATCH /api/admin/company-registrations/{uid}/approve` — `ApproveCompanyRegistration` — **XỬ LÝ SAU:** side-effect / xử lý nền cần đối chiếu
- [✅] `POST /api/admin/companies` — `CreateCompany`
- [✅] `GET /api/admin/check-tax-code` — `CheckTaxCode`
### AdminDashboard

- [⬜] `GET /api/admin/dashboard` — `GetDashboard`
### AdminFeedback

- [✅] `GET /api/admin/feedbacks` — `GetFeedbacks`
- [✅] `PATCH /api/admin/feedbacks/{id}/seen` — `MarkAsSeen`
### Auth

- [✅] `POST /api/Auth/login` — `Login`
- [✅] `POST /api/Auth/google` — `GoogleLogin`
- [✅] `POST /api/Auth/logout` — `Logout`
- [✅] `POST /api/Auth/refresh` — `Refresh`
- [✅] `POST /api/Auth/forgot-password` — `ForgotPassword`
- [✅] `POST /api/Auth/reset-password` — `ResetPassword`
### Candidate

- [✅] `GET /api/candidate/resumes` — `GetResumes`
- [⬜] `POST /api/candidate/resumes` — `UploadResume` — **XỬ LÝ SAU:** tác vụ ngoài CRUD / tích hợp, side-effect / xử lý nền cần đối chiếu
- [✅] `PATCH /api/candidate/resumes/{resumeId}/status` — `ToggleStatus`
- [✅] `PATCH /api/candidate/resumes/{resumeId}/public` — `UpdateResumePublicStatus`
- [✅] `DELETE /api/candidate/resumes/{resumeId}` — `DeleteResume`
- [⬜] `POST /api/candidate/applications` — `ApplyJob` — **XỬ LÝ SAU:** tác vụ ngoài CRUD / tích hợp, side-effect / xử lý nền cần đối chiếu
- [✅] `GET /api/candidate/applications/{jobId}/status` — `GetApplicationStatus`
- [✅] `DELETE /api/candidate/applications/{applicationId}` — `WithdrawApplication`
- [✅] `POST /api/candidate/following/jobs/{jobId}` — `ToggleJobLike`
- [✅] `GET /api/candidate/following/jobs/liked-status` — `GetLikedJobStatus`
- [✅] `POST /api/candidate/following/companies/{companyId}` — `ToggleCompanyLike`
- [✅] `GET /api/candidate/following/companies/liked-status` — `GetLikedCompanyStatus`
- [✅] `GET /api/candidate/following/jobs` — `GetLikedJobs`
- [⬜] `POST /api/candidate/applications/{applicationId}/conversation` — `StartConversation` — **XỬ LÝ SAU:** chat / realtime
- [⬜] `GET /api/candidate/conversations` — `GetConversations` — **XỬ LÝ SAU:** chat / realtime
- [⬜] `GET /api/candidate/conversations/{conversationId}/messages` — `GetMessages` — **XỬ LÝ SAU:** chat / realtime
- [⬜] `POST /api/candidate/conversations/{conversationId}/messages` — `SendMessage` — **XỬ LÝ SAU:** chat / realtime
- [⬜] `POST /api/candidate/conversations/{conversationId}/read` — `MarkAsRead` — **XỬ LÝ SAU:** chat / realtime
- [⬜] `GET /api/candidate/conversations/unread-count` — `GetUnreadCount` — **XỬ LÝ SAU:** chat / realtime
### Company

- [⬜] `POST /api/companies/register` — `RegisterHrCompany` — **XỬ LÝ SAU:** tác vụ ngoài CRUD / tích hợp, side-effect / xử lý nền cần đối chiếu
- [⬜] `POST /api/companies/upload-erc` — `UploadErcFile` — **XỬ LÝ SAU:** tác vụ ngoài CRUD / tích hợp
- [✅] `GET /api/companies/top` — `GetTopCompanies`
- [✅] `GET /api/companies` — `GetCompanies`
- [✅] `GET /api/companies/{slug}` — `GetCompanyBySlug`
### Cv

- [✅] `GET /api/candidate/cvs` — `GetCvs`
- [✅] `GET /api/candidate/cvs/{cvId}` — `GetCvById`
- [✅] `POST /api/candidate/cvs` — `CreateCv`
- [✅] `PUT /api/candidate/cvs/{cvId}` — `UpdateCv`
- [✅] `DELETE /api/candidate/cvs/{cvId}` — `DeleteCv`
### Dummy

- [⬜] `GET /api/Dummy` — `Get`
### Feedback

- [✅] `POST /api/feedbacks` — `CreateFeedback`
### HRRecruitment

- [⬜] `GET /api/hr/dashboard` — `GetDashboard`
- [✅] `GET /api/hr/jobs/application-summary` — `GetJobs`
- [✅] `GET /api/hr/jobs/{jobId}/candidates` — `GetCandidates`
- [✅] `GET /api/hr/applications/{applicationId}` — `GetApplicationDetail` *(đọc DB/cached score; lazy AI scoring xử lý sau)*
- [⬜] `POST /api/hr/applications/{applicationId}/rescore` — `RescoreApplication` — **XỬ LÝ SAU:** tác vụ ngoài CRUD / tích hợp, side-effect / xử lý nền cần đối chiếu
- [⬜] `POST /api/hr/applications/{applicationId}/narrative` — `GenerateNarrative` — **XỬ LÝ SAU:** tác vụ ngoài CRUD / tích hợp, side-effect / xử lý nền cần đối chiếu
- [⬜] `POST /api/hr/applications/{applicationId}/status` — `UpdateApplicationStatus` — **XỬ LÝ SAU:** side-effect / xử lý nền cần đối chiếu
### HrChat

- [⬜] `POST /api/hr/applications/{applicationId}/conversation` — `StartConversation` — **XỬ LÝ SAU:** chat / realtime
- [⬜] `GET /api/hr/conversations` — `GetConversations` — **XỬ LÝ SAU:** chat / realtime
- [⬜] `GET /api/hr/conversations/{conversationId}/messages` — `GetMessages` — **XỬ LÝ SAU:** chat / realtime
- [⬜] `POST /api/hr/conversations/{conversationId}/messages` — `SendMessage` — **XỬ LÝ SAU:** chat / realtime
- [⬜] `POST /api/hr/conversations/{conversationId}/read` — `MarkAsRead` — **XỬ LÝ SAU:** chat / realtime
- [⬜] `GET /api/hr/conversations/unread-count` — `GetUnreadCount` — **XỬ LÝ SAU:** chat / realtime
### HrCompany

- [✅] `POST /api/hr/company/branding/team-images` — `AddTeamImages` — **XỬ LÝ SAU:** tác vụ ngoài CRUD / tích hợp
- [✅] `DELETE /api/hr/company/branding/team-images` — `DeleteTeamImage`
- [✅] `GET /api/hr/company/branding` — `GetBranding`
- [✅] `PUT /api/hr/company/branding` — `UpdateBranding` — **XỬ LÝ SAU:** tác vụ ngoài CRUD / tích hợp
- [✅] `PUT /api/hr/company/logo` — `UpdateLogo` — **XỬ LÝ SAU:** tác vụ ngoài CRUD / tích hợp
- [✅] `PUT /api/hr/company/cover-image` — `UpdateCoverImage` — **XỬ LÝ SAU:** tác vụ ngoài CRUD / tích hợp
- [✅] `PUT /api/hr/company/erc` — `UpdateErcFile` — **XỬ LÝ SAU:** tác vụ ngoài CRUD / tích hợp
- [✅] `PUT /api/hr/company/general` — `UpdateGeneralInfo`
- [✅] `GET /api/hr/company/general` — `GetGeneralInfo`
- [✅] `GET /api/hr/company/branch/getbyUid` — `GetBranchesByUserId`
- [✅] `GET /api/hr/company/branches` — `GetBranches`
- [✅] `POST /api/hr/company/branch` — `CreateBranch`
- [✅] `PUT /api/hr/company/branch/{id}` — `UpdateBranch`
- [✅] `DELETE /api/hr/company/branch/{id}` — `DeleteBranch`
### HrJob

- [✅] `GET /api/hr/jobs` — `GetJobs`
- [✅] `GET /api/hr/jobs/options` — `GetJobOptions`
- [✅] `GET /api/categories` — `GetCategories`
- [✅] `GET /api/experienceLevels` — `GetExperienceLevels`
- [✅] `POST /api/hr/jobs` — `CreateJob` *(CRUD DB; parse JD AI nền xử lý sau)*
- [✅] `PUT /api/hr/jobs/{uid}` — `UpdateJob` *(CRUD DB; parse JD AI nền xử lý sau)*
- [✅] `PATCH /api/hr/jobs/{uid}/close` — `CloseJob`
- [✅] `PATCH /api/hr/jobs/{uid}/score-weights` — `UpdateScoreWeights` *(CRUD DB; rescore ứng viên qua AI service xử lý sau)*
- [✅] `GET /api/hr/jobs/{uid}` — `GetJobDetail`
### HrTalentSearch

- [✅] `GET /api/hr/talent-search` — `Search`
- [✅] `GET /api/hr/talent-search/saved` — `GetSaved`
- [✅] `GET /api/hr/talent-search/{resumeId}` — `GetDetail`
- [✅] `POST /api/hr/talent-search/{resumeId}/save` — `ToggleSave`
- [✅] `PUT /api/hr/talent-search/{resumeId}/note` — `UpdateNote`
- [⬜] `POST /api/hr/talent-search/{resumeId}/conversation` — `StartConversation` — **XỬ LÝ SAU:** chat / realtime
### Job

- [✅] `GET /api/jobs/top` — `GetTopJobs`
- [✅] `GET /api/jobs/filter-options` — `GetFilterOptions`
- [✅] `GET /api/jobs/applications/me` — `GetMyApplications`
- [✅] `GET /api/jobs` — `GetJobs`
- [✅] `GET /api/jobs/{slug}` — `GetJobBySlug`
- [✅] `GET /api/jobs/{jobId}/suggestions` — `GetJobSuggestions`
### Notification

- [⬜] `GET /api/notifications` — `GetNotifications` — **XỬ LÝ SAU:** notification / SignalR
- [⬜] `POST /api/notifications/read-all` — `MarkAllAsRead` — **XỬ LÝ SAU:** chat / realtime, notification / SignalR
### User

- [✅] `GET /api/users` — `GetUsers`
- [✅] `GET /api/users/me` — `GetCurrentUser`
- [✅] `POST /api/users/register` — `Register`
- [✅] `PUT /api/users/me` — `UpdateUser`
- [✅] `DELETE /api/users/{id}` — `DeleteUser`
- [✅] `POST /api/users` — `CreateUser`
- [✅] `POST /api/users/avatar` — `UpdateAvatar` — **XỬ LÝ SAU:** tác vụ ngoài CRUD / tích hợp

## Realtime endpoints (SignalR)

- [ ] `WebSocket/SignalR /hubs/chat` — `ChatHub`; xác định giao thức thay thế trong Java (Spring WebSocket/STOMP hoặc giữ tương thích SignalR), xác thực, group theo conversation và broadcast message. **XỬ LÝ SAU.**
- [ ] `WebSocket/SignalR /hubs/notification` — `NotificationHub`; broadcast notification theo group `user:{userId}`. **XỬ LÝ SAU.**
- [ ] HTTP chat endpoints (`api/hr/conversations/**`, `api/candidate/conversations/**`) được liệt kê phía trên: port persistence/REST cùng lúc cần giữ event broadcast từ `HrChatController`/`CandidateController` qua `ChatHub` và `NotificationHub`.
- [ ] Notification REST (`GET api/notifications`, `POST api/notifications/read-all`) cùng với broadcast realtime.

## Fire-and-forget, scoring và các side effect cần xử lý sau

- **CV upload/parse/score:** `POST api/candidate/resumes` kích hoạt lưu file, parse/scoring AI và notification khi hoàn tất; xem `CandidateResumeUseCase`. Thiết kế Java theo async queue đã ghi trong sep11 (RabbitMQ ↔ scoring service), trạng thái job, retry/DLQ, idempotency và notification hoàn tất.
- **CV create/update / scoring:** `POST/PUT/DELETE api/candidate/cvs/**` cần kiểm kê các bước tạo CV, đồng bộ dữ liệu và gọi scoring; không giả định là CRUD đơn giản.
- **Application + scoring:** `POST api/candidate/applications`, `POST api/hr/applications/{id}/rescore`, `POST .../narrative`, `POST .../status`; cần giữ kết quả scoring, tạo narrative, cập nhật trạng thái, thông báo hai phía và broadcast realtime.
- **Email bất đồng bộ:** các luồng đăng ký công ty, duyệt công ty, auth/reset password và thông báo email; đối chiếu `LazyEmailService` và hành vi best-effort. Không để lỗi email làm sai kết quả nghiệp vụ nếu .NET đang chạy fire-and-forget.
- **File/S3:** upload resume, avatar, ERC, company branding/team images: giữ validate MIME/size, thay thế/xóa object cũ, xử lý partial failure; HR company Java đã có upload nhiều ảnh best-effort và delete file theo sep13.
- **Thiết kế port:** ghi rõ với từng side effect nguồn kích hoạt, đồng bộ hay nền, retry, lỗi có ảnh hưởng HTTP response hay không, trạng thái quan sát được và cách tạo notification.

## Các đầu việc còn mở theo ghi chú sep11–sep13

- [x] Port toàn bộ 44 CRUD endpoints còn lại (Feedback, AdminFeedback, Public Company, Candidate CV Builder, Candidate Resumes/Applications/Following, HrJob & Taxonomy, Public Job, HrTalentSearch, HRRecruitment read).
- [ ] Port các endpoints phi-CRUD còn `⬜`: Dashboards (`GET /api/admin/dashboard`, `GET /api/hr/dashboard`), đăng ký công ty/upload ERC, upload resume/apply job/rescore/narrative/update application status, và tích hợp AI parsing/scoring nền cho `CreateJob`/`UpdateJob`/`UpdateScoreWeights`/`GetApplicationDetail`.
- [ ] Hoàn thành chat/notification realtime (REST + hubs) bằng kiến trúc tương thích đã chọn.
- [ ] Port company và quan hệ user/company/jobs/CV; hiện `isCompanyActive` trong `GET /api/v1/users/me` còn `null` cho đến khi quan hệ được hoàn tất (sep12–sep13).
- [x] Port validation, phân quyền, status/error shape `ResponseBase<T>` (`GlobalExceptionHandler`) và query/pagination cho các CRUD endpoints đã port.
- [ ] Hoàn thiện chặn xóa branch khi đang có job đăng tại branch (TODO trong `HrCompanyServiceImpl.deleteBranch`, sep13).
- [ ] Cập nhật CORS cho domain production trước deploy (open item sep12–sep13).

## Nguồn kiểm kê

- `.claude/sep11.md`, `.claude/sep12.md`, `.claude/sep13.md`.
- .NET controllers trong `original/JobHunterCapstoneProject/backend/JobHunter.WebAPI/Controllers`.
- Hub routes trong `original/JobHunterCapstoneProject/backend/JobHunter.WebAPI/Program.cs` (`/hubs/chat`, `/hubs/notification`).
- Java mappings trong `backend/src/main/java/id/vn/quocdk/careerhub/controller`.
