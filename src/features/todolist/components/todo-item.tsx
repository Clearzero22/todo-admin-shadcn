import { useState } from 'react'
import { format } from 'date-fns'
import { Calendar, Check, MoreHorizontal, Trash2, Edit3 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'
import type { Todo } from '../data/schema'
import { TimeDisplayText } from './time-display-text'
import { BlockRenderer } from './block-renderer'

interface TodoItemProps {
  todo: Todo
  onToggleComplete: (id: string) => void
  onDelete: (id: string) => void
  onUpdate: (id: string, updates: Partial<Todo>) => void
}

const priorityColors = {
  low: 'bg-primary/10 text-primary border-primary/20',
  medium: 'bg-secondary/50 text-secondary-foreground border-secondary/50',
  high: 'bg-destructive/10 text-destructive border-destructive/20',
}

interface TodoItemProps {
  todo: Todo
  onToggleComplete: (id: string) => void
  onDelete: (id: string) => void
  onUpdate: (id: string, updates: Partial<Todo>) => void
}

export function TodoItem({ todo, onToggleComplete, onDelete, onUpdate }: TodoItemProps) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [editTitle, setEditTitle] = useState(todo.title)
  const [isEditingDescription, setIsEditingDescription] = useState(false)
  const [editDescription, setEditDescription] = useState(todo.description || '')

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await onDelete(todo.id)
    } finally {
      setIsDeleting(false)
    }
  }

  const handleSaveTitle = async () => {
    if (editTitle.trim() !== todo.title) {
      await onUpdate(todo.id, { title: editTitle })
    }
    setIsEditingTitle(false)
  }

  const handleSaveDescription = async () => {
    if (editDescription !== (todo.description || '')) {
      await onUpdate(todo.id, { description: editDescription })
    }
    setIsEditingDescription(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent, saveFunction: () => void) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      saveFunction()
    } else if (e.key === 'Escape') {
      setIsEditingTitle(false)
      setIsEditingDescription(false)
    }
  }

  return (
    <Card className={cn(
      'transition-all duration-200',
      todo.completed && 'opacity-60',
      isDeleting && 'opacity-50'
    )}>
      <CardHeader className="pb-3">
        <div className="flex items-start gap-3">
          <Checkbox
            checked={todo.completed}
            onCheckedChange={() => onToggleComplete(todo.id)}
            className="mt-1"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              {isEditingTitle ? (
                <div className="flex flex-1 items-center gap-2">
                  <Input
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, handleSaveTitle)}
                    onBlur={handleSaveTitle}
                    autoFocus
                    className="h-7 px-2 py-1 text-base font-medium"
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleSaveTitle}
                    className="h-7 w-7 p-0"
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <>
                  <h3 
                    className={cn(
                      'font-medium truncate cursor-text',
                      todo.completed && 'line-through text-muted-foreground'
                    )}
                    onClick={() => setIsEditingTitle(true)}
                  >
                    {todo.title}
                  </h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 p-0 ml-auto"
                    onClick={() => setIsEditingTitle(true)}
                  >
                    <Edit3 className="h-4 w-4" />
                  </Button>
                </>
              )}
              <Badge variant="outline" className={cn('text-xs', priorityColors[todo.priority])}>
                {todo.priority}
              </Badge>
            </div>
            {isEditingDescription ? (
              <div className="mt-2">
                <Input
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  onKeyDown={(e) => handleKeyDown(e, handleSaveDescription)}
                  onBlur={handleSaveDescription}
                  autoFocus
                  className="text-sm"
                />
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleSaveDescription}
                  className="h-6 w-6 p-0 mt-1"
                >
                  <Check className="h-3 w-3" />
                </Button>
              </div>
            ) : todo.blocks && todo.blocks.length > 0 ? (
              <div 
                className="text-sm cursor-text mt-2"
                onClick={() => setIsEditingDescription(true)}
              >
                {todo.blocks.map((block, index) => (
                  <BlockRenderer key={block.id || index} block={block} />
                ))}
              </div>
            ) : todo.description ? (
              <CardDescription 
                className="text-sm whitespace-pre-wrap cursor-text"
                onClick={() => setIsEditingDescription(true)}
              >
                <TimeDisplayText description={todo.description} />
              </CardDescription>
            ) : (
              <CardDescription 
                className="text-sm text-muted-foreground cursor-pointer italic"
                onClick={() => setIsEditingDescription(true)}
              >
                Add description...
              </CardDescription>
            )}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => setIsEditingTitle(true)}
                className="cursor-pointer"
              >
                <Edit3 className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onToggleComplete(todo.id)}
                className="cursor-pointer"
              >
                <Check className="mr-2 h-4 w-4" />
                {todo.completed ? 'Mark as incomplete' : 'Mark as complete'}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleDelete}
                className="cursor-pointer text-destructive focus:text-destructive"
                disabled={isDeleting}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      {todo.dueDate && (
        <CardContent className="pt-0">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            Due: {format(new Date(todo.dueDate), 'MMM d, yyyy')}
          </div>
        </CardContent>
      )}
    </Card>
  )
}