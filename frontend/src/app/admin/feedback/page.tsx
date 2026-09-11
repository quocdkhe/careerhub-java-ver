"use client"

import type { PaginationState } from "@tanstack/react-table"
import { toast } from "sonner"
import { useState } from "react"
import { useQueryClient } from "@tanstack/react-query"

import { Feedback, FeedbackStatus, FeedbackTopic } from "@/types/feedback"
import {
  useFeedbacksQuery,
  useMarkFeedbackSeenMutation,
} from "@/api/adminfeedback.api"

import { FeedbackTable } from "./_components/feedback-table"
import { FeedbackDetailModal } from "./_components/feedback-detail-modal"

export default function FeedbackManagementPage() {
  const queryClient = useQueryClient()
  const [topicFilter, setTopicFilter] = useState<FeedbackTopic | "all">("all")
  const [statusFilter, setStatusFilter] = useState<FeedbackStatus | "all">("all")
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  })
  const [viewingFeedback, setViewingFeedback] = useState<Feedback | null>(null)

  const apiTopic = topicFilter === "all" ? undefined : topicFilter
  const apiStatus = statusFilter === "all" ? undefined : statusFilter
  const apiPage = pagination.pageIndex + 1
  const apiLimit = pagination.pageSize

  const { data: response } = useFeedbacksQuery({
    topic: apiTopic,
    status: apiStatus,
    page: apiPage,
    limit: apiLimit,
  })

  const markSeenMutation = useMarkFeedbackSeenMutation()

  const handleView = (feedback: Feedback) => {
    setViewingFeedback(feedback)
  }

  const handleMarkSeen = (feedback: Feedback) => {
    markSeenMutation.mutate(feedback.id, {
      onSuccess: () => {
        toast.success("Đã đánh dấu góp ý là đã xem")
        queryClient.invalidateQueries({ queryKey: ["admin", "feedbacks"] })
      },
      onError: (err) => {
        const errMsg = err.response?.data?.message || "Đánh dấu đã xem thất bại."
        toast.error(errMsg)
      },
    })
  }

  const handleTopicFilterChange = (value: FeedbackTopic | "all") => {
    setTopicFilter(value)
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
  }

  const handleStatusFilterChange = (value: FeedbackStatus | "all") => {
    setStatusFilter(value)
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
  }

  const feedbacks = response?.data?.items ?? []
  const totalCount = response?.data?.totalCount ?? 0
  const pageCount = response?.data?.totalPage ?? 1
  const markingId = markSeenMutation.isPending ? markSeenMutation.variables : null

  return (
    <>
      <FeedbackDetailModal
        key={viewingFeedback?.id || "empty"}
        open={Boolean(viewingFeedback)}
        onOpenChange={(open) => {
          if (!open) setViewingFeedback(null)
        }}
        feedback={viewingFeedback}
      />

      <main className="flex flex-1 flex-col gap-4 p-4 lg:p-6">
        <FeedbackTable
          data={feedbacks}
          topicFilter={topicFilter}
          onTopicFilterChange={handleTopicFilterChange}
          statusFilter={statusFilter}
          onStatusFilterChange={handleStatusFilterChange}
          onView={handleView}
          onMarkSeen={handleMarkSeen}
          markingId={markingId ?? null}
          pagination={pagination}
          onPaginationChange={setPagination}
          pageCount={pageCount}
          totalCount={totalCount}
        />
      </main>
    </>
  )
}
