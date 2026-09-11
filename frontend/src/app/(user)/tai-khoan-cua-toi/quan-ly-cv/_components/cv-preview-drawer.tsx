"use client"

import type { ComponentType } from "react"
import { FileTextIcon, XIcon } from "lucide-react"
import dynamic from "next/dynamic"

import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import type { Resume } from "@/types/candidate"

interface CvPdfPreviewProps {
  fileUrl: string
}

const CvPdfPreview = dynamic<CvPdfPreviewProps>(
  () => import("./cv-pdf-preview") as Promise<{ default: ComponentType<CvPdfPreviewProps> }>,
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center rounded-lg border bg-background text-muted-foreground">
        Đang tải trình xem CV...
      </div>
    ),
  }
)

interface CvPreviewDrawerProps {
  resume: Resume | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CvPreviewDrawer({
  resume,
  open,
  onOpenChange,
}: CvPreviewDrawerProps) {
  const handleClose = () => onOpenChange(false)

  return (
    <Drawer
      direction="right"
      open={open}
      onOpenChange={onOpenChange}
      dismissible={false}
    >
      <DrawerContent className="inset-y-0 right-0 h-svh w-[50vw] max-w-none p-0 before:inset-0 before:rounded-none before:border-0 data-[vaul-drawer-direction=right]:w-[50vw] data-[vaul-drawer-direction=right]:sm:max-w-none">
        <DrawerHeader className="flex-row items-center justify-between border-b px-6 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted">
              <FileTextIcon className="size-5" />
            </div>
            <div className="min-w-0">
              <DrawerTitle className="truncate">
                {resume?.fileName ?? "Xem CV"}
              </DrawerTitle>
              <DrawerDescription>Xem trước file CV</DrawerDescription>
            </div>
          </div>
          <Button
            variant="outline"
            size="icon"
            className="size-10"
            onClick={handleClose}
          >
            <XIcon />
            <span className="sr-only">Đóng</span>
          </Button>
        </DrawerHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
          {resume?.fileUrl ? (
            <div className="overflow-hidden rounded-lg border">
              <CvPdfPreview key={resume.fileUrl} fileUrl={resume.fileUrl} />
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              Không có CV để xem trước.
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t px-6 py-4">
          <Button variant="outline" onClick={handleClose}>
            Đóng
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
