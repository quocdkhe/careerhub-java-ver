// Tham số chấm điểm AI dùng chung cho các thẻ minh hoạ trên trang đăng ký HR.
// Trọng số khớp với hệ thống thật (màn hình xếp hạng ứng viên).
export const scoringCriteria = [
  {
    label: "Kỹ năng",
    weight: 35,
    description: "Đối chiếu kỹ năng của ứng viên với yêu cầu công việc.",
  },
  {
    label: "Liên quan",
    weight: 30,
    description:
      "Phân tích mức độ liên quan ngữ nghĩa giữa CV và bản mô tả công việc.",
  },
  {
    label: "Kinh nghiệm",
    weight: 20,
    description: "Đo lường số năm và mức độ phù hợp của kinh nghiệm làm việc.",
  },
  {
    label: "Học vấn",
    weight: 10,
    description: "Đánh giá trình độ và chuyên ngành được đào tạo.",
  },
  {
    label: "Từ khóa",
    weight: 5,
    description: "Kiểm tra các từ khóa quan trọng xuất hiện trong hồ sơ.",
  },
]
