import { Suspense } from "react"

import { ResetPasswordForm } from "./_components/reset-password-form"

export default function ResetPasswordPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md items-center px-4 py-10">
      <Suspense>
        <ResetPasswordForm />
      </Suspense>
    </div>
  )
}
