import { addMinutes, addHours, addDays, startOfDay, endOfDay, setHours, setMinutes } from 'date-fns'

export interface TimeShortcut {
  id: string
  label: string
  description?: string
  getDate: () => Date
  category: 'quick' | 'work' | 'custom'
}

export const timeShortcuts: TimeShortcut[] = [
  // 快速选择
  {
    id: 'now',
    label: '现在',
    description: '当前时间',
    getDate: () => new Date(),
    category: 'quick'
  },
  {
    id: '15min',
    label: '15分钟后',
    description: '当前时间 + 15分钟',
    getDate: () => addMinutes(new Date(), 15),
    category: 'quick'
  },
  {
    id: '30min',
    label: '30分钟后',
    description: '当前时间 + 30分钟',
    getDate: () => addMinutes(new Date(), 30),
    category: 'quick'
  },
  {
    id: '1hour',
    label: '1小时后',
    description: '当前时间 + 1小时',
    getDate: () => addHours(new Date(), 1),
    category: 'quick'
  },
  {
    id: '2hours',
    label: '2小时后',
    description: '当前时间 + 2小时',
    getDate: () => addHours(new Date(), 2),
    category: 'quick'
  },
  
  // 工作时间
  {
    id: 'work-9am',
    label: '今天 09:00',
    description: '今天上午9点',
    getDate: () => setHours(setMinutes(startOfDay(new Date()), 0), 9),
    category: 'work'
  },
  {
    id: 'work-12pm',
    label: '今天 12:00',
    description: '今天中午12点',
    getDate: () => setHours(setMinutes(startOfDay(new Date()), 0), 12),
    category: 'work'
  },
  {
    id: 'work-2pm',
    label: '今天 14:00',
    description: '今天下午2点',
    getDate: () => setHours(setMinutes(startOfDay(new Date()), 0), 14),
    category: 'work'
  },
  {
    id: 'work-6pm',
    label: '今天 18:00',
    description: '今天下午6点',
    getDate: () => setHours(setMinutes(startOfDay(new Date()), 0), 18),
    category: 'work'
  },
  
  // 日期选择
  {
    id: 'tomorrow-9am',
    label: '明天 09:00',
    description: '明天上午9点',
    getDate: () => setHours(setMinutes(addDays(startOfDay(new Date()), 1), 0), 9),
    category: 'custom'
  },
  {
    id: 'end-of-day',
    label: '今天结束',
    description: '今天23:59',
    getDate: () => endOfDay(new Date()),
    category: 'custom'
  },
  {
    id: 'next-week',
    label: '下周同一时间',
    description: '7天后同一时间',
    getDate: () => addDays(new Date(), 7),
    category: 'custom'
  }
]

/**
 * 根据分类获取快捷选项
 */
export function getTimeShortcutsByCategory(category: TimeShortcut['category']): TimeShortcut[] {
  return timeShortcuts.filter(shortcut => shortcut.category === category)
}

/**
 * 获取推荐的快捷选项（根据当前时间智能推荐）
 */
export function getRecommendedTimeShortcuts(): TimeShortcut[] {
  const now = new Date()
  const hour = now.getHours()
  
  const recommended: TimeShortcut[] = []
  
  // 根据当前时间推荐不同的选项
  if (hour < 9) {
    // 早上推荐工作时间
    recommended.push(...getTimeShortcutsByCategory('work').slice(0, 2))
  } else if (hour >= 9 && hour < 12) {
    // 上午推荐中午和下午
    recommended.push(
      timeShortcuts.find(s => s.id === 'work-12pm')!,
      timeShortcuts.find(s => s.id === 'work-2pm')!
    )
  } else if (hour >= 12 && hour < 18) {
    // 下午推荐下班时间
    recommended.push(
      timeShortcuts.find(s => s.id === 'work-6pm')!,
      timeShortcuts.find(s => s.id === 'end-of-day')!
    )
  } else {
    // 晚上推荐明天的安排
    recommended.push(
      timeShortcuts.find(s => s.id === 'tomorrow-9am')!,
      timeShortcuts.find(s => s.id === 'next-week')!
    )
  }
  
  // 总是包含几个快速选项
  recommended.unshift(
    timeShortcuts.find(s => s.id === 'now')!,
    timeShortcuts.find(s => s.id === '30min')!
  )
  
  return recommended.slice(0, 6)
}