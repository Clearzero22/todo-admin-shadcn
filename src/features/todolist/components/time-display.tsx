import { useMemo } from 'react'
import { formatTimeDisplay } from '../utils/time-formatter'
import { useTimeUpdateTrigger } from '../hooks/use-real-time'

interface TimeDisplayProps {
  timestamp: number
  className?: string
  showRelative?: boolean
  compact?: boolean
}

export function TimeDisplay({ 
  timestamp, 
  className, 
  showRelative = true, 
  compact = false 
}: TimeDisplayProps) {
  const { updateTrigger } = useTimeUpdateTrigger(timestamp)

  const formattedTime = useMemo(() => {
    const date = new Date(timestamp)
    return formatTimeDisplay(date, {
      showRelative,
      compact,
      showSeconds: false
    })
  }, [timestamp, showRelative, compact, updateTrigger])

  return (
    <span className={className} title={`时间戳: ${timestamp}`}>
      {formattedTime}
    </span>
  )
}