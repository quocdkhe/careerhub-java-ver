import { notFound } from "next/navigation"

import { JobManagement, type JobManagementTab } from "../_components/job-management"

const tabBySlug: Record<string, JobManagementTab> = {
  "cong-viec-da-ung-tuyen": "applied",
  "cong-viec-da-luu": "saved",
}

interface ManageJobsTabPageProps {
  params: Promise<{
    tab: string
  }>
}

export default async function ManageJobsTabPage({
  params,
}: ManageJobsTabPageProps) {
  const { tab } = await params
  const currentTab = tabBySlug[tab]

  if (!currentTab) {
    notFound()
  }

  return <JobManagement currentTab={currentTab} />
}
