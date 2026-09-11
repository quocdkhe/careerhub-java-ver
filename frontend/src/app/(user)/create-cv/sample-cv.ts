import type { AnyCvSection } from "./types"

/** Fixed sample dataset used for the whole PoC (mirrors the reference CV). */
export const SAMPLE_SECTIONS: AnyCvSection[] = [
  {
    id: "sec-avatar",
    type: "avatar",
    order: 0,
    visible: true,
    title: "Ảnh đại diện",
    data: { imageUrl: null },
  },
  {
    id: "sec-business-card",
    type: "business_card",
    order: 1,
    visible: true,
    title: "Danh thiếp",
    data: {
      fullName: "Quốc Đoàn",
      jobTitle: "Nhân viên kinh doanh",
    },
  },
  {
    id: "sec-contact",
    type: "contact_info",
    order: 2,
    visible: true,
    title: "Thông tin liên hệ",
    data: {
      birthDate: "18/12/1997",
      gender: "Nam",
      phone: "0987654321",
      email: "doanquoc281004@gmail.com",
      website: "facebook.com/CareerHub.vn",
      address: "Phường Phú Diễn, Hà Nội",
    },
  },
  {
    id: "sec-objective",
    type: "career_objective",
    order: 3,
    visible: true,
    title: "Mục tiêu nghề nghiệp",
    data: {
      text: "Với hơn 3 năm kinh nghiệm làm việc tại vị trí Nhân viên kinh doanh, tôi có nền tảng vững chắc về quy trình bán hàng, kỹ năng nắm bắt tâm lý khách hàng và kinh nghiệm chốt sales. Tại công ty gần nhất, tôi đã tư vấn và xây dựng mối quan hệ bền vững với hơn 200 khách hàng lớn, đạt danh hiệu Nhân viên kinh doanh xuất sắc năm 2024. Tôi mong muốn có cơ hội làm việc tại Quý công ty để nâng cao kỹ năng chuyên môn đồng thời đóng góp sự phát triển bền vững của công ty trong tương lai.",
    },
  },
  {
    id: "sec-education",
    type: "education",
    order: 4,
    visible: true,
    title: "Học vấn",
    data: {
      entries: [
        {
          id: "edu-1",
          school: "Đại học Kinh tế CareerHub",
          degree: "Quản trị kinh doanh",
          major: "Chuyên ngành Quản trị doanh nghiệp",
          startDate: "2017",
          endDate: "2021",
        },
      ],
    },
  },
  {
    id: "sec-experience",
    type: "work_experience",
    order: 5,
    visible: true,
    title: "Kinh nghiệm làm việc",
    data: {
      entries: [
        {
          id: "exp-1",
          position: "Chuyên viên kinh doanh",
          company: "Công ty cổ phần nội thất HLT",
          startDate: "2024",
          endDate: "Nay",
          bullets: [
            "Tìm kiếm khách hàng mới thông qua các kênh: LinkedIn, Facebook, Zalo, Email Marketing để phát triển mạng lưới khách hàng và tăng độ phủ thương hiệu.",
            "Phân tích nhu cầu khách hàng để đưa ra các đề xuất cải tiến quy trình bán hàng, tối ưu hóa chiến lược tiếp cận khách hàng.",
            "Quản lý và phát triển mối quan hệ với hơn 200 khách hàng lớn, gồm các nhóm khách hàng chiến lược trong ngành đồ gia dụng và nội thất, giúp duy trì hợp đồng dài hạn và gia tăng doanh thu.",
            "Phối hợp với bộ phận Marketing triển khai các chiến dịch quảng cáo, khuyến mãi và các hoạt động marketing để mở rộng tệp khách hàng tiềm năng và tăng trưởng doanh thu.",
            "Theo dõi tình trạng đơn hàng và hỗ trợ giải đáp thắc mắc của khách hàng.",
            "Hỗ trợ giải đáp của khách hàng sau khi mua sản phẩm, giúp nâng cao trải nghiệm sau mua và duy trì mối quan hệ lâu dài với khách hàng.",
            "Thành tựu: Đạt danh hiệu \"Nhân viên xuất sắc nhất năm 2024\" với doanh số vượt 15% KPI trong Quý I và Quý II.",
          ],
        },
        {
          id: "exp-2",
          position: "Nhân viên kinh doanh",
          company: "Công ty cổ phần MML",
          startDate: "2022",
          endDate: "2023",
          bullets: [
            "Tìm kiếm và phát triển mối quan hệ với khách hàng tiềm năng, đồng thời duy trì kết nối với khách hàng cũ, hỗ trợ giải đáp thắc mắc và xử lý các khiếu nại liên quan đến sản phẩm/dịch vụ.",
            "Tổng hợp thông tin, đánh giá tình hình kinh doanh của đối thủ, đề xuất phương án triển khai để tăng doanh số bán hàng cho doanh nghiệp.",
            "Gửi mail thông báo chương trình khuyến mãi, hội chợ, trải nghiệm sản phẩm cho khách hàng.",
            "Tổ chức triển khai sự kiện, chương trình PR sản phẩm của công ty.",
            "Lên dự thảo hợp đồng, báo giá gửi khách hàng.",
            "Làm báo cáo tuần/tháng/quý về tiến độ công việc.",
          ],
        },
      ],
    },
  },
  {
    id: "sec-projects",
    type: "projects",
    order: 6,
    visible: true,
    title: "Dự án",
    data: {
      entries: [
        {
          id: "prj-1",
          name: "Chiến dịch mở rộng khách hàng doanh nghiệp",
          role: "Thành viên nhóm kinh doanh",
          startDate: "2023",
          endDate: "2024",
          bullets: [
            "Phối hợp xây dựng quy trình tiếp cận nhóm khách hàng doanh nghiệp mới, đóng góp tăng 20% số hợp đồng ký mới trong 6 tháng.",
          ],
        },
      ],
    },
  },
  {
    id: "sec-activities",
    type: "activities",
    order: 7,
    visible: true,
    title: "Hoạt động",
    data: {
      entries: [
        {
          id: "act-1",
          organization: "Câu lạc bộ Tình nguyện Xanh",
          role: "Tình nguyện viên",
          startDate: "2015",
          endDate: "2017",
          bullets: [
            "Tham gia vào các chiến dịch thu gom và phân loại rác thải tại khu vực công cộng, góp phần nâng cao nhận thức bảo vệ môi trường cho người dân địa phương.",
            "Hỗ trợ tổ chức các buổi gây quỹ và phân phát nhu yếu phẩm cho các gia đình có hoàn cảnh khó khăn, đảm bảo sự kiện diễn ra suôn sẻ và hiệu quả.",
          ],
        },
      ],
    },
  },
  {
    id: "sec-certificates",
    type: "certificates",
    order: 8,
    visible: true,
    title: "Chứng chỉ",
    data: {
      entries: [
        {
          id: "cer-1",
          date: "2022",
          title: "SCPS™ – Chuyên viên bán hàng chuyên nghiệp",
        },
      ],
    },
  },
  {
    id: "sec-awards",
    type: "awards",
    order: 9,
    visible: true,
    title: "Danh hiệu và giải thưởng",
    data: {
      entries: [
        {
          id: "awd-1",
          date: "2024",
          title: "Nhân viên Kinh doanh xuất sắc nhất Quý I và Quý II năm 2024",
        },
      ],
    },
  },
  {
    id: "sec-skills",
    type: "skills",
    order: 10,
    visible: true,
    title: "Kỹ năng",
    data: {
      entries: [
        {
          id: "skl-1",
          name: "Đàm phán & chốt sales",
          description: "Tư vấn, thương lượng và chốt hợp đồng với khách hàng lớn.",
        },
        {
          id: "skl-2",
          name: "CRM & chăm sóc khách hàng",
          description: "Quản lý dữ liệu khách hàng, duy trì quan hệ sau bán.",
        },
      ],
    },
  },
  {
    id: "sec-hobbies",
    type: "hobbies",
    order: 11,
    visible: true,
    title: "Sở thích",
    data: {
      items: ["Đọc sách kinh doanh", "Chạy bộ", "Du lịch"],
    },
  },
  {
    id: "sec-additional",
    type: "additional_info",
    order: 12,
    visible: true,
    title: "Thông tin thêm",
    data: {
      text: "Sẵn sàng đi công tác và nhận việc ngay khi có yêu cầu.",
    },
  },
  {
    id: "sec-references",
    type: "references",
    order: 13,
    visible: true,
    title: "Người giới thiệu",
    data: {
      text: "Người giới thiệu sẽ được cung cấp khi có yêu cầu.",
    },
  },
]

/** "Lập trình viên" sample content — same section envelope as SAMPLE_SECTIONS. */
const SAMPLE_SECTIONS_DEVELOPER: AnyCvSection[] = [
  {
    id: "sec-avatar",
    type: "avatar",
    order: 0,
    visible: true,
    title: "Ảnh đại diện",
    data: { imageUrl: null },
  },
  {
    id: "sec-business-card",
    type: "business_card",
    order: 1,
    visible: true,
    title: "Danh thiếp",
    data: {
      fullName: "Nguyễn Văn An",
      jobTitle: "Kỹ sư phần mềm",
    },
  },
  {
    id: "sec-contact",
    type: "contact_info",
    order: 2,
    visible: true,
    title: "Thông tin liên hệ",
    data: {
      birthDate: "05/03/1998",
      gender: "Nam",
      phone: "0912345678",
      email: "nguyenvanan@gmail.com",
      website: "github.com/nguyenvanan",
      address: "Quận Cầu Giấy, Hà Nội",
    },
  },
  {
    id: "sec-objective",
    type: "career_objective",
    order: 3,
    visible: true,
    title: "Mục tiêu nghề nghiệp",
    data: {
      text: "Với hơn 4 năm kinh nghiệm phát triển ứng dụng web, tôi mong muốn ứng tuyển vị trí Kỹ sư phần mềm để áp dụng kiến thức về kiến trúc hệ thống và tối ưu hiệu năng, đồng thời đóng góp vào sự phát triển sản phẩm của công ty.",
    },
  },
  {
    id: "sec-education",
    type: "education",
    order: 4,
    visible: true,
    title: "Học vấn",
    data: {
      entries: [
        {
          id: "edu-1",
          school: "Đại học Bách Khoa Hà Nội",
          degree: "Kỹ sư Công nghệ thông tin",
          major: "Khoa học máy tính",
          startDate: "2016",
          endDate: "2020",
        },
      ],
    },
  },
  {
    id: "sec-experience",
    type: "work_experience",
    order: 5,
    visible: true,
    title: "Kinh nghiệm làm việc",
    data: {
      entries: [
        {
          id: "exp-1",
          position: "Kỹ sư phần mềm Backend",
          company: "Công ty TNHH Công nghệ ABC",
          startDate: "2022",
          endDate: "Nay",
          bullets: [
            "Thiết kế và xây dựng các API RESTful phục vụ hơn 500,000 người dùng hàng tháng.",
            "Tối ưu hóa truy vấn cơ sở dữ liệu, giảm 40% thời gian phản hồi trung bình.",
            "Phối hợp với đội Frontend và QA trong quy trình phát triển Agile/Scrum.",
            "Xây dựng hệ thống CI/CD tự động hóa việc kiểm thử và triển khai.",
          ],
        },
        {
          id: "exp-2",
          position: "Lập trình viên Fullstack",
          company: "Công ty Cổ phần Giải pháp XYZ",
          startDate: "2020",
          endDate: "2022",
          bullets: [
            "Phát triển các tính năng mới cho hệ thống quản lý nội bộ bằng React và Node.js.",
            "Tham gia refactor codebase legacy, giảm 25% số lỗi phát sinh trong production.",
            "Viết tài liệu kỹ thuật và hướng dẫn onboard cho thành viên mới.",
          ],
        },
      ],
    },
  },
  {
    id: "sec-projects",
    type: "projects",
    order: 6,
    visible: true,
    title: "Dự án",
    data: {
      entries: [
        {
          id: "prj-1",
          name: "Hệ thống quản lý kho thông minh",
          role: "Backend Developer",
          startDate: "2023",
          endDate: "2024",
          bullets: [
            "Xây dựng hệ thống theo dõi tồn kho theo thời gian thực sử dụng Node.js, PostgreSQL và Redis, tích hợp cảnh báo tự động khi hàng tồn thấp.",
          ],
        },
      ],
    },
  },
  {
    id: "sec-activities",
    type: "activities",
    order: 7,
    visible: true,
    title: "Hoạt động",
    data: {
      entries: [
        {
          id: "act-1",
          organization: "Cộng đồng Lập trình viên Việt Nam",
          role: "Diễn giả",
          startDate: "2021",
          endDate: "2023",
          bullets: [
            "Chia sẻ kiến thức về kiến trúc microservices tại các buổi meetup hàng tháng.",
            "Hướng dẫn workshop lập trình cho sinh viên năm cuối.",
          ],
        },
      ],
    },
  },
  {
    id: "sec-certificates",
    type: "certificates",
    order: 8,
    visible: true,
    title: "Chứng chỉ",
    data: {
      entries: [
        {
          id: "cer-1",
          date: "2023",
          title: "AWS Certified Solutions Architect – Associate",
        },
      ],
    },
  },
  {
    id: "sec-awards",
    type: "awards",
    order: 9,
    visible: true,
    title: "Danh hiệu và giải thưởng",
    data: {
      entries: [
        {
          id: "awd-1",
          date: "2023",
          title: "Nhân viên xuất sắc nhất Quý III năm 2023",
        },
      ],
    },
  },
  {
    id: "sec-skills",
    type: "skills",
    order: 10,
    visible: true,
    title: "Kỹ năng",
    data: {
      entries: [
        {
          id: "skl-1",
          name: "Backend Development",
          description: "Node.js, Java Spring Boot, PostgreSQL, Redis, thiết kế API RESTful.",
        },
        {
          id: "skl-2",
          name: "DevOps & Cloud",
          description: "Docker, Kubernetes, AWS, CI/CD với GitHub Actions.",
        },
      ],
    },
  },
  {
    id: "sec-hobbies",
    type: "hobbies",
    order: 11,
    visible: true,
    title: "Sở thích",
    data: {
      items: ["Đọc sách công nghệ", "Cờ vua", "Đạp xe"],
    },
  },
  {
    id: "sec-additional",
    type: "additional_info",
    order: 12,
    visible: true,
    title: "Thông tin thêm",
    data: {
      text: "Có thể làm việc remote hoặc onsite, sẵn sàng bắt đầu công việc trong vòng 2 tuần.",
    },
  },
  {
    id: "sec-references",
    type: "references",
    order: 13,
    visible: true,
    title: "Người giới thiệu",
    data: {
      text: "Người giới thiệu sẽ được cung cấp khi có yêu cầu.",
    },
  },
]

/** "Nhân viên bán hàng" (retail) sample content. */
const SAMPLE_SECTIONS_RETAIL: AnyCvSection[] = [
  {
    id: "sec-avatar",
    type: "avatar",
    order: 0,
    visible: true,
    title: "Ảnh đại diện",
    data: { imageUrl: null },
  },
  {
    id: "sec-business-card",
    type: "business_card",
    order: 1,
    visible: true,
    title: "Danh thiếp",
    data: {
      fullName: "Trần Thị Mai",
      jobTitle: "Nhân viên bán hàng",
    },
  },
  {
    id: "sec-contact",
    type: "contact_info",
    order: 2,
    visible: true,
    title: "Thông tin liên hệ",
    data: {
      birthDate: "22/09/2000",
      gender: "Nữ",
      phone: "0978123456",
      email: "tranthimai@gmail.com",
      website: "facebook.com/tranthimai",
      address: "Quận Bình Thạnh, TP. Hồ Chí Minh",
    },
  },
  {
    id: "sec-objective",
    type: "career_objective",
    order: 3,
    visible: true,
    title: "Mục tiêu nghề nghiệp",
    data: {
      text: "Với 2 năm kinh nghiệm bán hàng trực tiếp tại showroom và siêu thị, tôi có khả năng tư vấn sản phẩm, chốt đơn và chăm sóc khách hàng tốt. Tôi mong muốn được làm việc trong môi trường bán lẻ năng động để phát huy kỹ năng giao tiếp và đóng góp vào doanh số cửa hàng.",
    },
  },
  {
    id: "sec-education",
    type: "education",
    order: 4,
    visible: true,
    title: "Học vấn",
    data: {
      entries: [
        {
          id: "edu-1",
          school: "Trung cấp Kinh tế - Kỹ thuật",
          degree: "Trung cấp",
          major: "Quản trị bán hàng",
          startDate: "2018",
          endDate: "2020",
        },
      ],
    },
  },
  {
    id: "sec-experience",
    type: "work_experience",
    order: 5,
    visible: true,
    title: "Kinh nghiệm làm việc",
    data: {
      entries: [
        {
          id: "exp-1",
          position: "Nhân viên bán hàng",
          company: "Siêu thị điện máy Xanh Dương",
          startDate: "2023",
          endDate: "Nay",
          bullets: [
            "Tư vấn, giới thiệu sản phẩm và chốt đơn trực tiếp tại quầy, trung bình 30-40 khách/ngày.",
            "Sắp xếp, trưng bày hàng hóa theo tiêu chuẩn merchandising của cửa hàng.",
            "Kiểm kê tồn kho định kỳ, báo cáo hàng hóa sắp hết để nhập bổ sung kịp thời.",
            "Xử lý khiếu nại, đổi trả sản phẩm, đảm bảo hài lòng khách hàng.",
          ],
        },
        {
          id: "exp-2",
          position: "Nhân viên bán hàng thời vụ",
          company: "Cửa hàng thời trang Fashion House",
          startDate: "2021",
          endDate: "2023",
          bullets: [
            "Đón tiếp, tư vấn phối đồ và chăm sóc khách hàng tại cửa hàng.",
            "Hỗ trợ thu ngân, đóng gói sản phẩm và quản lý quầy trưng bày.",
            "Đạt danh hiệu Nhân viên bán hàng xuất sắc tháng liên tiếp 3 lần trong năm 2022.",
          ],
        },
      ],
    },
  },
  {
    id: "sec-projects",
    type: "projects",
    order: 6,
    visible: true,
    title: "Dự án",
    data: {
      entries: [
        {
          id: "prj-1",
          name: "Chương trình khuyến mãi cuối năm",
          role: "Nhân viên hỗ trợ sự kiện",
          startDate: "2023",
          endDate: "2023",
          bullets: [
            "Hỗ trợ tổ chức gian hàng khuyến mãi, tư vấn trực tiếp cho khách hàng, góp phần tăng 25% doanh số trong tuần diễn ra chương trình.",
          ],
        },
      ],
    },
  },
  {
    id: "sec-activities",
    type: "activities",
    order: 7,
    visible: true,
    title: "Hoạt động",
    data: {
      entries: [
        {
          id: "act-1",
          organization: "Đoàn Thanh niên phường",
          role: "Tình nguyện viên",
          startDate: "2019",
          endDate: "2020",
          bullets: [
            "Tham gia các hoạt động hỗ trợ cộng đồng, phát quà cho người có hoàn cảnh khó khăn.",
          ],
        },
      ],
    },
  },
  {
    id: "sec-certificates",
    type: "certificates",
    order: 8,
    visible: true,
    title: "Chứng chỉ",
    data: {
      entries: [
        {
          id: "cer-1",
          date: "2022",
          title: "Chứng chỉ Kỹ năng bán hàng chuyên nghiệp",
        },
      ],
    },
  },
  {
    id: "sec-awards",
    type: "awards",
    order: 9,
    visible: true,
    title: "Danh hiệu và giải thưởng",
    data: {
      entries: [
        {
          id: "awd-1",
          date: "2022",
          title: "Nhân viên bán hàng xuất sắc nhất tháng 6, 8, 11/2022",
        },
      ],
    },
  },
  {
    id: "sec-skills",
    type: "skills",
    order: 10,
    visible: true,
    title: "Kỹ năng",
    data: {
      entries: [
        {
          id: "skl-1",
          name: "Tư vấn & chốt đơn",
          description: "Tư vấn sản phẩm phù hợp nhu cầu, xử lý từ chối và chốt đơn hiệu quả.",
        },
        {
          id: "skl-2",
          name: "Chăm sóc khách hàng",
          description: "Giao tiếp thân thiện, xử lý khiếu nại và giữ chân khách hàng cũ.",
        },
      ],
    },
  },
  {
    id: "sec-hobbies",
    type: "hobbies",
    order: 11,
    visible: true,
    title: "Sở thích",
    data: {
      items: ["Xem phim", "Nấu ăn", "Mua sắm"],
    },
  },
  {
    id: "sec-additional",
    type: "additional_info",
    order: 12,
    visible: true,
    title: "Thông tin thêm",
    data: {
      text: "Có thể làm việc theo ca, kể cả cuối tuần và ngày lễ.",
    },
  },
  {
    id: "sec-references",
    type: "references",
    order: 13,
    visible: true,
    title: "Người giới thiệu",
    data: {
      text: "Người giới thiệu sẽ được cung cấp khi có yêu cầu.",
    },
  },
]

export interface SampleContentPreset {
  id: string
  label: string
  sections: AnyCvSection[]
}

/** Sample content offered in the /tao-cv template picker's "chọn nội dung
 * mẫu" step. Each is a complete, independent AnyCvSection[] — picking one
 * seeds a brand-new CV, it never mutates SAMPLE_SECTIONS itself. */
export const SAMPLE_CONTENT_PRESETS: SampleContentPreset[] = [
  { id: "sales-rep", label: "Nhân viên kinh doanh", sections: SAMPLE_SECTIONS },
  { id: "developer", label: "Lập trình viên", sections: SAMPLE_SECTIONS_DEVELOPER },
  { id: "retail-sales", label: "Nhân viên bán hàng", sections: SAMPLE_SECTIONS_RETAIL },
]
