import { useEffect, useRef } from 'react'
import { Clock, Calendar, Timer, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { TimeShortcut } from '../utils/time-shortcuts'
import { formatTimeDisplay } from '../utils/time-formatter'

interface TimePickerProps {
  position: { x: number; y: number }
  shortcuts: TimeShortcut[]
  onSelectTime: (shortcut: TimeShortcut) => void
  onClose: () => void
}

export function TimePicker({ position, shortcuts, onSelectTime, onClose }: TimePickerProps) {
  const pickerRef = useRef<HTMLDivElement>(null)

  // 点击外部关闭
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        onClose()
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [onClose])

  // 按分类分组快捷选项
  const groupedShortcuts = shortcuts.reduce((acc, shortcut) => {
    if (!acc[shortcut.category]) {
      acc[shortcut.category] = []
    }
    acc[shortcut.category].push(shortcut)
    return acc
  }, {} as Record<string, TimeShortcut[]>)

  const categoryIcons = {
    quick: <Zap className="h-4 w-4" />,
    work: <Timer className="h-4 w-4" />,
    custom: <Calendar className="h-4 w-4" />
  }

  const categoryLabels = {
    quick: '快速选择',
    work: '工作时间',
    custom: '自定义'
  }

  return (
    <div
      ref={pickerRef}
      className="fixed z-50 min-w-[320px] max-w-[400px] animate-in fade-in-0 zoom-in-95 duration-200"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
      }}
    >
      <Card className="shadow-lg border-2">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">选择时间</CardTitle>
          </div>
          <CardDescription>
            输入 / 可快速插入时间，按数字键1-9快速选择
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(groupedShortcuts).map(([category, categoryShortcuts]) => (
            <div key={category} className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                {categoryIcons[category as keyof typeof categoryIcons]}
                {categoryLabels[category as keyof typeof categoryLabels]}
              </div>
              <div className="grid gap-1">
                {categoryShortcuts.map((shortcut) => (
                  <Button
                    key={shortcut.id}
                    variant="ghost"
                    className="h-auto p-3 justify-start text-left hover:bg-accent/50"
                    onClick={() => onSelectTime(shortcut)}
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
                            {shortcuts.indexOf(shortcut) + 1}
                          </kbd>
                          <span className="font-medium">{shortcut.label}</span>
                        </div>
                        {shortcut.description && (
                          <span className="text-sm text-muted-foreground">
                            {shortcut.description}
                          </span>
                        )}
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {formatTimeDisplay(shortcut.getDate(), { compact: true })}
                      </Badge>
                    </div>
                  </Button>
                ))}
              </div>
            </div>
          ))}
          
          <div className="pt-2 border-t">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>提示：按 ESC 关闭，或点击数字键快速选择</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}