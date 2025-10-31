import { useState, useCallback, useRef, useEffect } from 'react'
import { TimeShortcut, getRecommendedTimeShortcuts, timeShortcuts } from '../utils/time-shortcuts'
import { formatTimeForStorage, formatTimeDisplay } from '../utils/time-formatter'

interface UseTimeInputOptions {
  onTimeInsert: (timeString: string) => void
  textareaRef: React.RefObject<HTMLTextAreaElement | null>
}

export function useTimeInput({ onTimeInsert, textareaRef }: UseTimeInputOptions) {
  const [showTimePicker, setShowTimePicker] = useState(false)
  const [pickerPosition, setPickerPosition] = useState({ x: 0, y: 0 })
  const [recommendedShortcuts, setRecommendedShortcuts] = useState<TimeShortcut[]>([])
  const triggerCharRef = useRef<{ start: number; end: number } | null>(null)

  // 更新推荐的快捷选项
  useEffect(() => {
    const updateRecommendations = () => {
      setRecommendedShortcuts(getRecommendedTimeShortcuts())
    }
    
    updateRecommendations()
    const interval = setInterval(updateRecommendations, 60000) // 每分钟更新
    
    return () => clearInterval(interval)
  }, [])

  // 计算弹出框位置的辅助函数
  const calculatePickerPosition = useCallback((textarea: HTMLTextAreaElement, cursorPos: number) => {
    const rect = textarea.getBoundingClientRect()
    const lineHeight = parseInt(getComputedStyle(textarea).lineHeight) || 24
    const fontSize = parseInt(getComputedStyle(textarea).fontSize) || 16
    const charWidth = fontSize * 0.6
    const lines = textarea.value.substring(0, cursorPos).split('\n')
    const lineIndex = lines.length - 1
    const charInLine = lines[lines.length - 1]?.length || 0
    
    // 计算光标在文本域中的相对位置（虽然这里计算了，但暂时没用）
    // const cursorX = charInLine * charWidth
    // const cursorY = (lineIndex + 1) * lineHeight
    
    // 弹出框尺寸
    const pickerWidth = 380
    const pickerHeight = 450
    const margin = 15
    
    // 策略1：优先在文本域下方中央显示
    let x = rect.left + (rect.width - pickerWidth) / 2
    let y = rect.bottom + margin
    
    // 确保水平位置不超出视口
    if (x < margin) {
      x = margin
    } else if (x + pickerWidth > window.innerWidth - margin) {
      x = window.innerWidth - pickerWidth - margin
    }
    
    // 策略2：如果下方空间不够，尝试在上方显示
    if (y + pickerHeight > window.innerHeight - margin) {
      y = rect.top - pickerHeight - margin
      
      // 如果上方空间也不够，则在视口中央显示
      if (y < margin) {
        y = (window.innerHeight - pickerHeight) / 2
        x = (window.innerWidth - pickerWidth) / 2
      }
    }
    
    return {
      x: Math.max(margin, x),
      y: Math.max(margin, y)
    }
  }, [])

  // 检测触发字符并显示时间选择器
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const textarea = e.currentTarget
    const value = textarea.value
    const cursorPos = textarea.selectionStart || 0
    
    // 检查是否输入了触发字符 "/"
    if (value[cursorPos - 1] === '/') {
      // 记录触发字符的位置
      triggerCharRef.current = {
        start: cursorPos - 1,
        end: cursorPos
      }
      
      // 计算弹出菜单位置
      const position = calculatePickerPosition(textarea, cursorPos)
      setPickerPosition(position)
      setShowTimePicker(true)
    } else if (showTimePicker) {
      // 如果继续输入其他字符，隐藏选择器
      setShowTimePicker(false)
      triggerCharRef.current = null
    }
  }, [showTimePicker, calculatePickerPosition])

  // 插入时间到文本域
  const insertTime = useCallback((shortcut: TimeShortcut) => {
    if (!textareaRef.current || !triggerCharRef.current) return
    
    const textarea = textareaRef.current
    const value = textarea.value
    const { start, end } = triggerCharRef.current
    
    // Use a readable time format with explicit date and no relative time for clarity
    const timeString = formatTimeDisplay(shortcut.getDate(), { showSeconds: false, showRelative: false, includeDate: true })
    const newValue = value.substring(0, start) + timeString + value.substring(end)
    
    // 更新文本域的值
    textarea.value = newValue
    textarea.focus()
    
    // 设置光标位置到插入时间的末尾
    const newCursorPos = start + timeString.length
    textarea.setSelectionRange(newCursorPos, newCursorPos)
    
    // 通知父组件
    onTimeInsert(newValue)
    
    // 隐藏选择器
    setShowTimePicker(false)
    triggerCharRef.current = null
  }, [onTimeInsert, textareaRef])

  // 关闭时间选择器
  const closeTimePicker = useCallback(() => {
    setShowTimePicker(false)
    triggerCharRef.current = null
  }, [])

  // 处理键盘快捷键
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!showTimePicker) return
    
    // ESC 键关闭选择器
    if (e.key === 'Escape') {
      e.preventDefault()
      closeTimePicker()
      return
    }
    
    // 数字键快速选择
    if (e.key >= '1' && e.key <= '9') {
      e.preventDefault()
      const index = parseInt(e.key) - 1
      if (recommendedShortcuts[index]) {
        insertTime(recommendedShortcuts[index])
      }
    }
    
    // Tab 键在快捷选项间切换
    if (e.key === 'Tab') {
      e.preventDefault()
      // 这里可以实现焦点切换逻辑
    }
  }, [showTimePicker, recommendedShortcuts, insertTime, closeTimePicker])

  return {
    showTimePicker,
    pickerPosition,
    recommendedShortcuts,
    allShortcuts: timeShortcuts,
    handleInputChange,
    handleKeyDown,
    insertTime,
    closeTimePicker
  }
}