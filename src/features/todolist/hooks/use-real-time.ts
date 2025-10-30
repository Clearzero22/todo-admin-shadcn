import { useState, useEffect, useCallback } from 'react'

/**
 * 实时更新时间的Hook
 * 每分钟更新一次，用于显示相对时间
 */
export function useRealTime() {
  const [currentTime, setCurrentTime] = useState(new Date())

  const updateTime = useCallback(() => {
    setCurrentTime(new Date())
  }, [])

  useEffect(() => {
    // 立即设置当前时间
    updateTime()

    // 每分钟更新一次
    const interval = setInterval(updateTime, 60000)

    return () => clearInterval(interval)
  }, [updateTime])

  return currentTime
}

/**
 * 检查时间是否需要更新的Hook
 * 用于在时间显示组件中判断是否需要重新渲染
 */
export function useTimeUpdateTrigger(timestamp: number) {
  const [updateTrigger, setUpdateTrigger] = useState(0)
  const currentTime = useRealTime()

  useEffect(() => {
    // 计算时间差（分钟）
    const diffInMinutes = Math.floor((timestamp - currentTime.getTime()) / (1000 * 60))
    
    // 如果时间差小于60分钟，每分钟更新一次
    // 如果时间差大于60分钟，每小时更新一次
    const updateInterval = Math.abs(diffInMinutes) < 60 ? 60000 : 3600000

    const interval = setInterval(() => {
      setUpdateTrigger(prev => prev + 1)
    }, updateInterval)

    return () => clearInterval(interval)
  }, [timestamp, currentTime])

  return { updateTrigger, currentTime }
}