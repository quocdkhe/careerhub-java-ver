"use client"

import Link from "next/link"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { AppliedJobsTab } from "./applied-jobs-tab"
import { SavedJobsTab } from "./saved-jobs-tab"

export type JobManagementTab = "applied" | "saved"

export function JobManagement({
  currentTab = "applied",
}: {
  currentTab?: JobManagementTab
}) {
  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader className="border-b pb-4">
        <CardTitle className="text-lg font-semibold text-foreground">
          Quản lý công việc
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        <Tabs defaultValue={currentTab} value={currentTab} className="w-full space-y-6">
          <TabsList
            variant="default"
            className="grid w-full grid-cols-2 rounded-full bg-muted p-1"
          >
            <TabsTrigger value="applied" asChild>
              <Link href="/tai-khoan-cua-toi/quan-ly-cong-viec/cong-viec-da-ung-tuyen">
                Công việc đã ứng tuyển
              </Link>
            </TabsTrigger>
            <TabsTrigger value="saved" asChild>
              <Link href="/tai-khoan-cua-toi/quan-ly-cong-viec/cong-viec-da-luu">
                Công việc đã lưu
              </Link>
            </TabsTrigger>
          </TabsList>

          {/* Applied Jobs Tab */}
          <TabsContent value="applied" className="space-y-6 mt-0">
            <AppliedJobsTab />
          </TabsContent>

          {/* Saved Jobs Tab */}
          <TabsContent value="saved" className="space-y-4 mt-0">
            <SavedJobsTab />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
