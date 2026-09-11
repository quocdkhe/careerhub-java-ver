// Helper dùng chung cho card + drawer chi tiết của talent search.

export const getInitials = (name: string | null | undefined) => {
  if (!name) {
    return "UV"
  }

  return name
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
}

// "2023-05" -> "2023/05"; is_current -> "Hiện tại"; thiếu dữ liệu -> "?".
export const formatExperienceRange = (
  start: string | null,
  end: string | null,
  isCurrent: boolean
) => {
  const startLabel = start ? start.replace("-", "/") : "?"
  const endLabel = isCurrent ? "Hiện tại" : end ? end.replace("-", "/") : "?"
  return `${startLabel} – ${endLabel}`
}

// Tổng số tháng của 1 mốc kinh nghiệm -> "2 năm 3 tháng".
export const formatMonths = (months: number | null | undefined) => {
  if (!months || months <= 0) {
    return null
  }

  const years = Math.floor(months / 12)
  const remainingMonths = months % 12

  if (years === 0) {
    return `${remainingMonths} tháng`
  }
  if (remainingMonths === 0) {
    return `${years} năm`
  }
  return `${years} năm ${remainingMonths} tháng`
}

export const getErrorMessage = (
  error: unknown,
  fallback = "Không thể tải dữ liệu ứng viên."
) => {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (error as { response?: { data?: { message?: unknown } } })
      .response

    if (typeof response?.data?.message === "string") {
      return response.data.message
    }
  }

  return fallback
}
