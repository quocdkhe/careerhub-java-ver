import { ReactNode } from "react"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface FormSectionProps {
  children: ReactNode
  title: string
  titleClassName?: string
}

export function FormSection({
  children,
  title,
  titleClassName,
}: FormSectionProps) {
  return (
    <Card className="gap-5 py-6">
      <CardHeader className="px-5 pb-0 md:px-6">
        <CardTitle className={cn("text-base font-semibold", titleClassName)}>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 px-5 md:px-6">{children}</CardContent>
    </Card>
  )
}
