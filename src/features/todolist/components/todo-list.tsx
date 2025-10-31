import { useState, useEffect } from 'react'
import { Loader2, Plus, CheckCircle, Circle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TodoForm } from './todo-form'
import { TodoItem } from './todo-item'
import { getTodos, createTodo, toggleTodoComplete, deleteTodo, updateTodo } from '../data/todos'
import type { Todo, CreateTodo } from '../data/schema'
import { toast } from 'sonner'

export function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterPriority, setFilterPriority] = useState<string>('all')
  const [activeTab, setActiveTab] = useState('all')

  useEffect(() => {
    loadTodos()
  }, [])

  const loadTodos = async () => {
    try {
      const data = await getTodos()
      setTodos(data)
    } catch (_error) {
      toast.error('Failed to load todos')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateTodo = async (todoData: CreateTodo) => {
    try {
      const newTodo = await createTodo(todoData)
      setTodos(prev => [newTodo, ...prev])
      toast.success('Todo created successfully')
    } catch (_error) {
      toast.error('Failed to create todo')
    }
  }

  const handleToggleComplete = async (id: string) => {
    try {
      await toggleTodoComplete(id)
      setTodos(prev =>
        prev.map(todo =>
          todo.id === id ? { ...todo, completed: !todo.completed } : todo
        )
      )
      toast.success('Todo updated successfully')
    } catch (_error) {
      toast.error('Failed to update todo')
    }
  }

  const handleUpdateTodo = async (id: string, updates: Partial<Todo>) => {
    try {
      const updatedTodo = await updateTodo(id, updates)
      setTodos(prev =>
        prev.map(todo =>
          todo.id === id ? updatedTodo : todo
        )
      )
      toast.success('Todo updated successfully')
    } catch (_error) {
      toast.error('Failed to update todo')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteTodo(id)
      setTodos(prev => prev.filter(todo => todo.id !== id))
      toast.success('Todo deleted successfully')
    } catch (_error) {
      toast.error('Failed to delete todo')
    }
  }

  const filteredTodos = todos.filter(todo => {
    const matchesSearch = todo.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (todo.description?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false)
    const matchesPriority = filterPriority === 'all' || todo.priority === filterPriority
    
    if (activeTab === 'completed') {
      return matchesSearch && matchesPriority && todo.completed
    } else if (activeTab === 'pending') {
      return matchesSearch && matchesPriority && !todo.completed
    }
    
    return matchesSearch && matchesPriority
  })

  const stats = {
    total: todos.length,
    completed: todos.filter(t => t.completed).length,
    pending: todos.filter(t => !t.completed).length,
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Todo List</h2>
          <p className="text-muted-foreground">
            Manage your tasks and stay organized
          </p>
        </div>
        <TodoForm onSubmit={handleCreateTodo}>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Todo
          </Button>
        </TodoForm>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-lg border p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Circle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Total Tasks</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-lg border p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary/50 text-secondary-foreground">
            <Circle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Pending</p>
            <p className="text-2xl font-bold">{stats.pending}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-lg border p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400">
            <CheckCircle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Completed</p>
            <p className="text-2xl font-bold">{stats.completed}</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 gap-2 sm:max-w-sm">
          <Input
            placeholder="Search todos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Select value={filterPriority} onValueChange={setFilterPriority}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Todo List */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All ({stats.total})</TabsTrigger>
          <TabsTrigger value="pending">Pending ({stats.pending})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({stats.completed})</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="space-y-4">
          {filteredTodos.length === 0 ? (
            <div className="text-center py-12">
              <Circle className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-semibold">No todos found</h3>
              <p className="mt-2 text-muted-foreground">
                {searchTerm || filterPriority !== 'all'
                  ? 'Try adjusting your filters'
                  : 'Get started by creating your first todo'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTodos.map((todo) => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  onToggleComplete={handleToggleComplete}
                  onDelete={handleDelete}
                  onUpdate={handleUpdateTodo}
                />
              ))}
            </div>
          )}
        </TabsContent>
        <TabsContent value="pending" className="space-y-4">
          {filteredTodos.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-semibold">No pending tasks</h3>
              <p className="mt-2 text-muted-foreground">
                All caught up! Great job!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTodos.map((todo) => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  onToggleComplete={handleToggleComplete}
                  onDelete={handleDelete}
                  onUpdate={handleUpdateTodo}
                />
              ))}
            </div>
          )}
        </TabsContent>
        <TabsContent value="completed" className="space-y-4">
          {filteredTodos.length === 0 ? (
            <div className="text-center py-12">
              <Circle className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-semibold">No completed tasks</h3>
              <p className="mt-2 text-muted-foreground">
                Complete some tasks to see them here
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTodos.map((todo) => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  onToggleComplete={handleToggleComplete}
                  onDelete={handleDelete}
                  onUpdate={handleUpdateTodo}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}