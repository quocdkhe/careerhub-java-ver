"use client"

import { useEffect } from "react"

import { fetchCurrentUser } from "@/store/auth.slice"
import { useAppDispatch, useAppSelector } from "@/store/hooks"

// Module-level (not Redux) guard for the initial bootstrap fetch. Many
// components call useCurrentUser() on mount, and `bootstrapped` alone doesn't
// prevent a race: it only flips to true once the request settles, not when it
// starts, so every one of those components' mount effects can fire its own
// fetchCurrentUser() dispatch before the first one resolves. Effects run
// synchronously one after another within a commit, so setting this flag in the
// first effect to run closes the window before the next one checks it.
let bootstrapStarted = false

export function useCurrentUser() {
  const dispatch = useAppDispatch()
  const { user, bootstrapped, isLoading, error } = useAppSelector(
    (state) => state.auth
  )

  useEffect(() => {
    if (!bootstrapped && !bootstrapStarted) {
      bootstrapStarted = true
      dispatch(fetchCurrentUser())
    }
  }, [bootstrapped, dispatch])

  return {
    user,
    bootstrapped,
    isLoading,
    error,
  }
}
