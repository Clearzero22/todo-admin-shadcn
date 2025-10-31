import { createFileRoute } from '@tanstack/react-router'
import { CountdownTimerPage } from '@/features/countdown-timer'

export const Route = createFileRoute('/_authenticated/countdown/')({
  component: CountdownTimerPage,
})