import { format, formatDistanceToNow, isToday, isTomorrow, isYesterday, startOfDay, endOfDay, addDays } from 'date-fns'

export interface TimeFormatOptions {
  showSeconds?: boolean
  showRelative?: boolean
  compact?: boolean
  includeDate?: boolean  // Explicitly include date even for same day
}

const TIME_EMOJI = '🕐'

/**
 * 格式化时间显示
 */
export function formatTimeDisplay(date: Date, options: TimeFormatOptions = {}): string {
  const { showSeconds = false, showRelative = true, compact = false, includeDate = false } = options
  
  const now = new Date()
  
  if (showRelative) {
    const diffInMinutes = (date.getTime() - now.getTime()) / (1000 * 60)
    
    // 最近的时间显示相对时间
    if (Math.abs(diffInMinutes) < 60 && diffInMinutes !== 0) {
      const relative = formatDistanceToNow(date, { addSuffix: true })
      return `${TIME_EMOJI} ${relative}`
    }
  }
  
  let timeFormat = showSeconds ? 'HH:mm:ss' : 'HH:mm'
  
  // If includeDate is true, always show the full date regardless of day
  if (includeDate) {
    if (compact) {
      return `${TIME_EMOJI} ${format(date, 'yyyy-MM-dd HH:mm')}`
    }
    return `${TIME_EMOJI} ${format(date, 'yyyy年MM月dd日 HH:mm')}`
  }
  
  if (isToday(date)) {
    return `${TIME_EMOJI} 今天 ${format(date, timeFormat)}`
  }
  
  if (isTomorrow(date)) {
    return `${TIME_EMOJI} 明天 ${format(date, timeFormat)}`
  }
  
  if (isYesterday(date)) {
    return `${TIME_EMOJI} 昨天 ${format(date, timeFormat)}`
  }
  
  // 本周内显示星期
  const weekStart = startOfDay(now)
  const weekEnd = addDays(endOfDay(now), 6)
  
  if (date >= weekStart && date <= weekEnd) {
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    const dayName = weekDays[date.getDay()]
    if (compact) {
      return `${TIME_EMOJI} ${dayName} ${format(date, 'HH:mm')}`
    }
    return `${TIME_EMOJI} ${dayName} ${format(date, 'HH:mm')}`
  }
  
  // 本年内显示月日
  if (date.getFullYear() === now.getFullYear()) {
    if (compact) {
      return `${TIME_EMOJI} ${format(date, 'MM-dd HH:mm')}`
    }
    return `${TIME_EMOJI} ${format(date, 'MM月dd日 HH:mm')}`
  }
  
  // 其他显示完整日期
  if (compact) {
    return `${TIME_EMOJI} ${format(date, 'yyyy-MM-dd HH:mm')}`
  }
  return `${TIME_EMOJI} ${format(date, 'yyyy年MM月dd日 HH:mm')}`
}

/**
 * 格式化时间戳（用于存储）
 */
export function formatTimeForStorage(date: Date): string {
  return `{timestamp:${date.getTime()}}`
}

/**
 * 解析时间戳
 */
export function parseTimeFromStorage(timestampStr: string): Date | null {
  const match = timestampStr.match(/\{timestamp:(\d+)\}/)
  if (!match) return null
  
  return new Date(parseInt(match[1]))
}

/**
 * 提取文本中的所有时间戳
 */
export function extractTimeStamps(text: string): string[] {
  const regex = /\{timestamp:(\d+)\}/g
  const matches = []
  let match
  
  while ((match = regex.exec(text)) !== null) {
    matches.push(match[0])
  }
  
  return matches
}

/**
 * 处理描述文本，替换时间戳为React组件
 * Processes {timestamp:1733010000000} format if present in description
 * For now, if there are no timestamp formats, returns as-is
 */
export function processDescriptionWithTimeReact(description: string): React.ReactNode {
  const parts = []
  let lastIndex = 0
  const timeStamps = extractTimeStamps(description)
  
  timeStamps.forEach(timestampStr => {
    const startIndex = description.indexOf(timestampStr, lastIndex)
    if (startIndex === -1) return
    
    // 添加时间戳前的文本
    if (startIndex > lastIndex) {
      parts.push(description.substring(lastIndex, startIndex))
    }
    
    // 解析时间戳
    const date = parseTimeFromStorage(timestampStr)
    if (date) {
      parts.push({ type: 'time', timestamp: date.getTime() })
    }
    
    lastIndex = startIndex + timestampStr.length
  })
  
  // 添加剩余文本
  if (lastIndex < description.length) {
    parts.push(description.substring(lastIndex))
  }
  
  // If no special timestamp formats were found, return as single string
  if (parts.length === 1 && typeof parts[0] === 'string') {
    return parts[0]
  }
  
  return parts
}

/**
 * 处理描述文本，替换时间戳为格式化显示（纯文本版本）
 * Still processes {timestamp:1733010000000} format if present in description
 */
export function processDescriptionWithTime(description: string): string {
  let processed = description
  
  const timeStamps = extractTimeStamps(description)
  timeStamps.forEach(timestampStr => {
    const date = parseTimeFromStorage(timestampStr)
    if (date) {
      const formatted = formatTimeDisplay(date)
      processed = processed.replace(timestampStr, formatted)
    }
  })
  
  return processed
}