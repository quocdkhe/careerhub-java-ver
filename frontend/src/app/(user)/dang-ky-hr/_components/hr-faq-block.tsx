import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { UserContainer } from "@/components/user/user-container"

// Nội dung mẫu — chỉnh lại theo chính sách thực tế của bạn.
const faqs = [
  {
    question: "Đăng ký tài khoản nhà tuyển dụng có mất phí không?",
    answer:
      "Việc tạo tài khoản và gửi yêu cầu đăng ký hoàn toàn miễn phí. Các gói dịch vụ nâng cao (nếu có) sẽ được thông báo rõ ràng trước khi bạn sử dụng.",
  },
  {
    question: "Sau khi gửi yêu cầu, bao lâu thì tài khoản được duyệt?",
    answer:
      "Hồ sơ của bạn sẽ được quản trị viên xem xét trong thời gian sớm nhất. Bạn sẽ nhận được email thông báo ngay khi tài khoản được kích hoạt.",
  },
  {
    question: "AI sàng lọc CV dựa trên những tiêu chí nào?",
    answer:
      "Hệ thống đánh giá mỗi CV theo 5 khía cạnh: ngữ nghĩa, kỹ năng, học vấn, kinh nghiệm và vị trí địa lý, sau đó chấm điểm và xếp hạng để bạn dễ dàng chọn ứng viên phù hợp.",
  },
  {
    question: "Dữ liệu ứng viên và công ty có được bảo mật không?",
    answer:
      "Chúng tôi bảo vệ thông tin của bạn và ứng viên theo chính sách bảo mật, chỉ sử dụng cho mục đích tuyển dụng và không chia sẻ cho bên thứ ba khi chưa được phép.",
  },
  {
    question: "Tôi cần chuẩn bị những thông tin gì để đăng ký?",
    answer:
      "Bạn cần thông tin người phụ trách tuyển dụng (họ tên, email, số điện thoại) và thông tin công ty (tên, quy mô, ngành nghề, quốc gia). Mã số thuế và website là tuỳ chọn.",
  },
  {
    question: "Tôi có thể chỉnh sửa thông tin công ty sau khi đăng ký không?",
    answer:
      "Có. Sau khi tài khoản được kích hoạt, bạn có thể cập nhật thông tin công ty và quản lý các tin tuyển dụng trong khu vực quản trị dành cho nhà tuyển dụng.",
  },
]

export function HrFaqBlock() {
  return (
    <section className="border-b bg-muted/30 py-16 lg:py-20">
      <UserContainer>
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <h2 className="text-3xl font-semibold leading-[1.1] tracking-normal text-balance sm:text-4xl">
              Câu hỏi thường gặp
            </h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground">
              Những thắc mắc phổ biến từ nhà tuyển dụng trước khi bắt đầu.
            </p>
          </div>

          <Accordion
            type="single"
            collapsible
            className="mt-8 bg-background"
            defaultValue="faq-0"
          >
            {faqs.map((faq, index) => (
              <AccordionItem key={faq.question} value={`faq-${index}`}>
                <AccordionTrigger className="text-base">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </UserContainer>
    </section>
  )
}
