import { useMemo } from 'react'
import { processDescriptionWithTimeReact } from '../utils/time-formatter'
import { TimeDisplay } from './time-display'

interface TimeDisplayTextProps {
  description: string
  className?: string
}

export function TimeDisplayText({ description, className }: TimeDisplayTextProps) {
  const processedContent = useMemo(() => {
    return processDescriptionWithTimeReact(description)
  }, [description])

  // 如果没有时间戳，直接返回原文本
  if (typeof processedContent === 'string') {
    return <span className={className}>{processedContent}</span>
  }

  // 如果有时间戳，渲染带时间组件的内容
  return (
    <span className={className}>
      {Array.isArray(processedContent) && processedContent.map((part: any, index: number) => {
        if (typeof part === 'string') {
          return part
        }
        
        if (part && typeof part === 'object' && part.type === 'time') {
          return (
            <TimeDisplay
              key={index}
              timestamp={part.timestamp}
              className="inline-flex items-center gap-1 text-primary hover:bg-primary/10 px-1 rounded transition-colors"
            />
          )
        }
        
        return null
      })}
    </span>
  )
}