"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import {
  Download,
  FileJson,
  FileText,
  LayoutGrid,
  LayoutTemplate,
  Loader2,
  Palette,
  Save,
  X,
} from "lucide-react"
import { toast } from "sonner"
import { useQueryClient } from "@tanstack/react-query"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { useAppSelector } from "@/store/hooks"
import {
  candidateQueryKeys,
  useUploadResumeMutation,
} from "@/api/candidate.api"
import {
  cvQueryKeys,
  useCreateCvMutation,
  useCvQuery,
  useUpdateCvMutation,
  type SaveCvRequest,
} from "@/api/cv.api"

import { ContentPanel } from "./components/ContentPanel"
import { JsonPanel } from "./components/JsonPanel"
import { LayoutPanel } from "./components/LayoutPanel"
import { PreviewPanel } from "./components/PreviewPanel"
import { StylePanel } from "./components/StylePanel"
import { TemplatePanel } from "./components/TemplatePanel"
import { getTemplate } from "./templates/config"
import { CvProvider, useCv } from "./state/cv-state"
import type { CvDocument } from "./types"

type EditorTab = "content" | "layout" | "style" | "template" | "json"

type EditorTabMeta = {
  value: EditorTab
  label: string
  icon: React.ComponentType<{ className?: string }>
}

const BASE_EDITOR_TABS: EditorTabMeta[] = [
  { value: "content", label: "Nội dung", icon: FileText },
  { value: "layout", label: "Bố cục", icon: LayoutGrid },
  { value: "template", label: "Mẫu CV", icon: LayoutTemplate },
  { value: "style", label: "Kiểu dáng", icon: Palette },
]

// Admin-only shortcut to bulk-fill a CV from pasted JSON — never shown to
// regular candidates, who fill the form through the normal panels.
const JSON_EDITOR_TAB: EditorTabMeta = {
  value: "json",
  label: "Từ JSON",
  icon: FileJson,
}

export default function CreateCvPage() {
  return (
    <CvProvider>
      <React.Suspense fallback={null}>
        <CreateCvInner />
      </React.Suspense>
    </CvProvider>
  )
}

/** Renders `doc` to PDF via the server-side Puppeteer export route (see
 * app/api/cv/export-pdf/route.ts) — a real headless Chrome print, so
 * sections never get sliced across a page break like the old client-side
 * html2canvas+jsPDF export did. */
async function fetchCvPdfBlob(doc: CvDocument): Promise<Blob> {
  const res = await fetch("/api/cv/export-pdf", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: doc.name.trim() || "CV",
      templateId: doc.templateId,
      sections: doc.sections,
      style: doc.style,
    }),
  })
  if (!res.ok) throw new Error("Failed to export CV to PDF")
  return res.blob()
}

function errorMessage(error: unknown, fallback: string): string {
  if (
    error &&
    typeof error === "object" &&
    "response" in error &&
    error.response &&
    typeof error.response === "object" &&
    "data" in error.response &&
    error.response.data &&
    typeof error.response.data === "object" &&
    "message" in error.response.data &&
    typeof error.response.data.message === "string"
  ) {
    return error.response.data.message || fallback
  }
  return fallback
}

function CreateCvInner() {
  const { doc, dispatch } = useCv()
  const [activeTab, setActiveTab] = React.useState<EditorTab | null>("content")

  const isAdmin = useAppSelector((state) => state.auth.user?.role === "Admin")
  const editorTabs = React.useMemo(
    () => (isAdmin ? [...BASE_EDITOR_TABS, JSON_EDITOR_TAB] : BASE_EDITOR_TABS),
    [isAdmin]
  )

  const router = useRouter()
  const searchParams = useSearchParams()
  const cvIdParam = searchParams.get("cvId")
  const templateIdParam = searchParams.get("templateId")
  const queryClient = useQueryClient()

  const { data: cvResponse } = useCvQuery(cvIdParam)
  const createCvMutation = useCreateCvMutation()
  const updateCvMutation = useUpdateCvMutation()
  const uploadResumeMutation = useUploadResumeMutation()

  const [isSavingDraft, setIsSavingDraft] = React.useState(false)
  const [isSavingCv, setIsSavingCv] = React.useState(false)
  const [isDownloadingPdf, setIsDownloadingPdf] = React.useState(false)

  // Load an existing CV into the editor once, when ?cvId= resolves.
  const loadedCvIdRef = React.useRef<string | null>(null)
  React.useEffect(() => {
    const record = cvResponse?.data
    if (!record || loadedCvIdRef.current === record.id) return
    loadedCvIdRef.current = record.id
    dispatch({
      type: "LOAD_DOCUMENT",
      doc: {
        id: record.id,
        name: record.name,
        templateId: record.templateId,
        sections: record.sections,
        style: record.style,
      },
    })
  }, [cvResponse, dispatch])

  // Apply a template picked from the /tao-cv gallery, once — only for a
  // fresh CV (no ?cvId=, which always wins and loads its own template).
  const appliedTemplateParamRef = React.useRef(false)
  React.useEffect(() => {
    if (cvIdParam || !templateIdParam || appliedTemplateParamRef.current)
      return
    appliedTemplateParamRef.current = true
    try {
      getTemplate(templateIdParam)
      dispatch({ type: "SET_TEMPLATE", templateId: templateIdParam })
    } catch {
      // Unknown template id in the URL — keep the default template.
    }
  }, [cvIdParam, templateIdParam, dispatch])

  const activeTabMeta = editorTabs.find((t) => t.value === activeTab)
  const template = getTemplate(doc.templateId)

  const buildPayload = (): SaveCvRequest => ({
    name: doc.name.trim() || "CV chưa đặt tên",
    templateId: doc.templateId,
    sections: doc.sections,
    style: doc.style,
  })

  /** Create-or-update the current document. Calls onSaved with the CV's id
   * once persisted; toasts unless `silent` (used by "Lưu CV", which has its
   * own success toast once the resume upload also finishes). */
  const upsertCv = (
    silent: boolean,
    onSaved: (cvId: string) => void,
    onError: () => void
  ) => {
    const payload = buildPayload()

    if (doc.id) {
      updateCvMutation.mutate(
        { cvId: doc.id, payload },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: cvQueryKeys.list })
            queryClient.invalidateQueries({
              queryKey: cvQueryKeys.detail(doc.id as string),
            })
            if (!silent) toast.success("Đã lưu bản nháp")
            onSaved(doc.id as string)
          },
          onError: (error) => {
            toast.error(errorMessage(error, "Không thể lưu CV. Vui lòng thử lại."))
            onError()
          },
        }
      )
    } else {
      createCvMutation.mutate(payload, {
        onSuccess: (res) => {
          const created = res.data
          if (!created) return onError()
          dispatch({
            type: "LOAD_DOCUMENT",
            doc: { ...doc, id: created.id, name: created.name },
          })
          router.replace(`/create-cv?cvId=${created.id}`)
          queryClient.invalidateQueries({ queryKey: cvQueryKeys.list })
          if (!silent) toast.success("Đã lưu bản nháp")
          onSaved(created.id)
        },
        onError: (error) => {
          toast.error(errorMessage(error, "Không thể lưu CV. Vui lòng thử lại."))
          onError()
        },
      })
    }
  }

  const handleSaveDraft = () => {
    if (isSavingDraft) return
    setIsSavingDraft(true)
    upsertCv(
      false,
      () => setIsSavingDraft(false),
      () => setIsSavingDraft(false)
    )
  }

  const handleSaveCv = () => {
    if (isSavingCv) return
    setIsSavingCv(true)
    upsertCv(
      true,
      async () => {
        try {
          const blob = await fetchCvPdfBlob(doc)
          const file = new File([blob], `${doc.name.trim() || "CV"}.pdf`, {
            type: "application/pdf",
          })
          uploadResumeMutation.mutate(file, {
            onSuccess: () => {
              queryClient.invalidateQueries({
                queryKey: candidateQueryKeys.resumes,
              })
              toast.success("Đã lưu CV, sẵn sàng để ứng tuyển")
              setIsSavingCv(false)
            },
            onError: (error) => {
              toast.error(
                errorMessage(error, "Không thể tải CV lên. Vui lòng thử lại.")
              )
              setIsSavingCv(false)
            },
          })
        } catch {
          toast.error("Không thể tạo file PDF từ CV. Vui lòng thử lại.")
          setIsSavingCv(false)
        }
      },
      () => setIsSavingCv(false)
    )
  }

  const handleDownloadPdf = async () => {
    if (isDownloadingPdf) return
    setIsDownloadingPdf(true)
    try {
      const blob = await fetchCvPdfBlob(doc)
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${doc.name.trim() || "CV"}.pdf`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch {
      toast.error("Không thể tạo file PDF từ CV. Vui lòng thử lại.")
    } finally {
      setIsDownloadingPdf(false)
    }
  }

  return (
    <div className="flex w-full gap-4 px-4 py-6">
      {/* Left panel: icon rail + content/layout/style editor, fills remaining space */}
      <aside className="flex min-w-0 flex-1">
        <div className="sticky top-20 flex max-h-[calc(100svh-6rem)] w-full gap-0 overflow-hidden rounded-lg border bg-card">
          {/* Icon rail */}
          <nav className="flex w-26 shrink-0 flex-col gap-1 overflow-y-auto border-r bg-muted/30 p-2">
            {editorTabs.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.value
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() =>
                    setActiveTab((cur) => (cur === tab.value ? null : tab.value))
                  }
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-md border-l-2 border-transparent px-2 py-3 text-center text-xs font-medium text-muted-foreground transition-colors hover:bg-muted",
                    isActive &&
                    "border-l-primary bg-primary/10 text-primary hover:bg-primary/10"
                  )}
                >
                  <Icon className="size-5" />
                  {tab.label}
                </button>
              )
            })}
          </nav>

          {/* Active tab content */}
          {activeTab && activeTabMeta && (
            <div className="flex min-h-0 min-w-72 flex-1 flex-col">
              <div className="flex shrink-0 items-center justify-between border-b px-4 py-3">
                <h2 className="text-base font-semibold">{activeTabMeta.label}</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab(null)}
                  className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label="Đóng"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="min-h-0 overflow-y-auto p-4">
                {activeTab === "content" && <ContentPanel />}
                {activeTab === "layout" && <LayoutPanel />}
                {activeTab === "template" && <TemplatePanel />}
                {activeTab === "style" && <StylePanel />}
                {activeTab === "json" && <JsonPanel />}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Right panel: toolbar + live preview, fixed to the CV's width */}
      <main className="w-210.5 shrink-0">
        <div className="mb-3">
          <Input
            value={doc.name}
            onChange={(e) => dispatch({ type: "SET_NAME", name: e.target.value })}
            placeholder="Nhập tên CV..."
            className="h-10 text-base font-medium"
          />
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <LayoutTemplate className="size-4" />
            Mẫu: <span className="font-medium text-foreground">{template.name}</span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleDownloadPdf}
              disabled={isDownloadingPdf}
            >
              {isDownloadingPdf ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Download className="size-4" />
              )}
              Tải về dạng PDF
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleSaveDraft}
              disabled={isSavingDraft || isSavingCv}
            >
              {isSavingDraft && <Loader2 className="size-4 animate-spin" />}
              Lưu bản nháp
            </Button>
            <Button
              size="sm"
              onClick={handleSaveCv}
              disabled={isSavingDraft || isSavingCv}
            >
              {isSavingCv ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}
              Hoàn tất và lưu CV
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg bg-muted/50 p-6">
          <div className="mx-auto w-fit">
            <PreviewPanel />
          </div>
        </div>
      </main>
    </div>
  )
}
