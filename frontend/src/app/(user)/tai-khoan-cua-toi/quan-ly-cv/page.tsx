"use client"

import { useState, useRef, type ChangeEvent } from "react"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { Loader2Icon, PlusIcon, UploadIcon } from "lucide-react"

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

import {
  candidateQueryKeys,
  useCandidateResumesQuery,
  useUploadResumeMutation,
  useDeleteResumeMutation,
  useUpdateResumePublicStatusMutation,
} from "@/api/candidate.api"
import {
  cvQueryKeys,
  useCvsQuery,
  useDeleteCvMutation,
  type CvRecord,
} from "@/api/cv.api"
import type { Resume } from "@/types/candidate"
import { CVCardGrid } from "./_components/cv-card-grid"
import { CvPreviewDrawer } from "./_components/cv-preview-drawer"
import { CvBuilderCardGrid } from "./_components/cv-builder-card-grid"

const ALLOWED_EXTENSIONS = [".pdf"]
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB

export default function ManageCVPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [resumeToDelete, setResumeToDelete] = useState<Resume | null>(null)
  const [resumeToView, setResumeToView] = useState<Resume | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [togglingPublicId, setTogglingPublicId] = useState<string | null>(null)

  const [cvToDelete, setCvToDelete] = useState<CvRecord | null>(null)
  const [deletingCvId, setDeletingCvId] = useState<string | null>(null)

  // Fetch candidate resumes
  const { data: resumesResponse, isLoading } = useCandidateResumesQuery()
  const resumes = resumesResponse?.data ?? []

  // Fetch CVs built on our own editor
  const { data: cvsResponse, isLoading: isLoadingCvs } = useCvsQuery()
  const cvs = cvsResponse?.data ?? []

  // Mutations
  const uploadResumeMutation = useUploadResumeMutation()
  const deleteResumeMutation = useDeleteResumeMutation()
  const deleteCvMutation = useDeleteCvMutation()
  const updatePublicStatusMutation = useUpdateResumePublicStatusMutation()

  // File Upload Handler
  const handleUploadButtonClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    // Reset file input value so same file can be uploaded again if needed
    event.target.value = ""

    if (!file) return

    const fileName = file.name.toLowerCase()
    const hasValidExtension = ALLOWED_EXTENSIONS.some((ext) =>
      fileName.endsWith(ext)
    )

    if (!hasValidExtension) {
      toast.error("Vui lòng chọn file định dạng .pdf.")
      return
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error("Kích thước file CV tối đa là 5MB.")
      return
    }

    uploadResumeMutation.mutate(file, {
      onSuccess: (response) => {
        toast.success(response.message || "Tải lên CV thành công!")
        queryClient.invalidateQueries({
          queryKey: candidateQueryKeys.resumes,
        })
      },
      onError: (error) => {
        const message =
          error.response?.data?.message ||
          "Không thể tải CV lên. Vui lòng thử lại."
        toast.error(message)
      },
    })
  }

  // View Action Handler
  const handleViewClick = (resume: Resume) => {
    setResumeToView(resume)
  }

  // Looking-for-job (public CV) Toggle Handler
  const handleTogglePublic = (resume: Resume) => {
    setTogglingPublicId(resume.id)

    updatePublicStatusMutation.mutate(resume.id, {
      onSuccess: (response) => {
        toast.success(
          response.data?.isLookingForJob
            ? "Đã bật trạng thái đang tìm việc cho CV này."
            : "Đã tắt trạng thái đang tìm việc cho CV này."
        )
        queryClient.invalidateQueries({
          queryKey: candidateQueryKeys.resumes,
        })
      },
      onError: (error) => {
        const message =
          error.response?.data?.message ||
          "Không thể cập nhật trạng thái CV. Vui lòng thử lại."
        toast.error(message)
      },
      onSettled: () => {
        setTogglingPublicId(null)
      },
    })
  }

  // Delete Action Handlers
  const handleDeleteClick = (resume: Resume) => {
    setResumeToDelete(resume)
  }

  const handleConfirmDelete = () => {
    if (!resumeToDelete) return
    const targetId = resumeToDelete.id
    const targetName = resumeToDelete.fileName || "CV"

    setDeletingId(targetId)
    setResumeToDelete(null)

    deleteResumeMutation.mutate(targetId, {
      onSuccess: (response) => {
        toast.success(response.message || `Đã xóa CV "${targetName}" thành công.`)
        queryClient.invalidateQueries({
          queryKey: candidateQueryKeys.resumes,
        })
      },
      onError: (error) => {
        const message =
          error.response?.data?.message ||
          "Xóa CV thất bại. Vui lòng thử lại."
        toast.error(message)
      },
      onSettled: () => {
        setDeletingId(null)
      },
    })
  }

  // Download/View Action Handler
  const handleDownload = (resume: Resume) => {
    if (!resume.fileUrl) {
      toast.error("Không tìm thấy đường dẫn tải file CV.")
      return
    }
    window.open(resume.fileUrl, "_blank")
  }

  // CV builder ("My CVs") handlers
  const handleCreateCv = () => {
    router.push("/tao-cv")
  }

  const handleEditCv = (cv: CvRecord) => {
    router.push(`/create-cv?cvId=${cv.id}`)
  }

  const handleDeleteCvClick = (cv: CvRecord) => {
    setCvToDelete(cv)
  }

  const handleConfirmDeleteCv = () => {
    if (!cvToDelete) return
    const targetId = cvToDelete.id
    const targetName = cvToDelete.name || "CV"

    setDeletingCvId(targetId)
    setCvToDelete(null)

    deleteCvMutation.mutate(targetId, {
      onSuccess: (response) => {
        toast.success(response.message || `Đã xóa CV "${targetName}" thành công.`)
        queryClient.invalidateQueries({ queryKey: cvQueryKeys.list })
      },
      onError: (error) => {
        const message =
          error.response?.data?.message ||
          "Xóa CV thất bại. Vui lòng thử lại."
        toast.error(message)
      },
      onSettled: () => {
        setDeletingCvId(null)
      },
    })
  }

  return (
    <>
      <Card className="border-border/60 shadow-sm mb-6">
        <CardHeader className="border-b pb-4 mb-4">
          <CardTitle className="text-lg font-semibold text-foreground">
            CV đã tạo trên hệ thống
          </CardTitle>
          <CardDescription>
            Các CV bạn tự tạo bằng công cụ thiết kế CV — sửa, xóa hoặc tạo mới.
          </CardDescription>
          <CardAction>
            <Button onClick={handleCreateCv} className="font-medium">
              <PlusIcon className="mr-2 size-4" />
              Tạo CV mới
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <CvBuilderCardGrid
            data={cvs}
            isLoading={isLoadingCvs}
            onEdit={handleEditCv}
            onDelete={handleDeleteCvClick}
            deletingId={deletingCvId}
          />
        </CardContent>
      </Card>

      <Card className="border-border/60 shadow-sm">
        <CardHeader className="border-b pb-4 mb-4">
          <CardTitle className="text-lg font-semibold text-foreground">
            Quản lý CV
          </CardTitle>
          <CardDescription>
            Xem, tải lên hoặc xóa các file CV của bạn.
          </CardDescription>
          <CardAction>
            <input
              type="file"
              ref={fileInputRef}
              accept=".pdf"
              className="hidden"
              onChange={handleFileChange}
              disabled={uploadResumeMutation.isPending}
            />
            <Button
              onClick={handleUploadButtonClick}
              disabled={uploadResumeMutation.isPending || isLoading}
              className="font-medium"
            >
              {uploadResumeMutation.isPending ? (
                <>
                  <Loader2Icon className="mr-2 size-4 animate-spin" />
                  Đang tải lên...
                </>
              ) : (
                <>
                  <UploadIcon className="mr-2 size-4" />
                  Tải lên CV
                </>
              )}
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <CVCardGrid
            data={resumes}
            isLoading={isLoading}
            onView={handleViewClick}
            onDownload={handleDownload}
            onDelete={handleDeleteClick}
            onTogglePublic={handleTogglePublic}
            deletingId={deletingId}
            togglingPublicId={togglingPublicId}
          />
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={Boolean(resumeToDelete)}
        onOpenChange={(open) => {
          if (!open) setResumeToDelete(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa CV</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa file CV
              <strong className="text-foreground font-semibold">
                {resumeToDelete?.fileName}
              </strong>
              ? Hành động này không thể hoàn tác và CV sẽ bị xóa.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
            >
              Xác nhận xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation Dialog — CV builder */}
      <AlertDialog
        open={Boolean(cvToDelete)}
        onOpenChange={(open) => {
          if (!open) setCvToDelete(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa CV</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa CV
              <strong className="text-foreground font-semibold">
                {cvToDelete?.name}
              </strong>
              ? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDeleteCv}>
              Xác nhận xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* CV Preview Drawer */}
      <CvPreviewDrawer
        resume={resumeToView}
        open={Boolean(resumeToView)}
        onOpenChange={(open) => {
          if (!open) setResumeToView(null)
        }}
      />
    </>
  )
}
