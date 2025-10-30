import type { Todo, CreateTodo } from './schema'

// Mock data - in a real app, this would come from an API
// eslint-disable-next-line prefer-const
let todos: Todo[] = [
  {
    id: '1',
    title: 'Complete project documentation',
    description: 'Write comprehensive documentation for the new features {timestamp:1733010000000}',
    completed: false,
    priority: 'high',
    dueDate: '2024-12-01',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Review pull requests',
    description: 'Check and approve pending PRs {timestamp:1732989600000}',
    completed: true,
    priority: 'medium',
    dueDate: '2024-11-25',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'Update dependencies',
    description: 'Update all npm packages to latest versions. Due {timestamp:1733425200000}',
    completed: false,
    priority: 'low',
    dueDate: '2024-12-15',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

export const getTodos = (): Promise<Todo[]> => {
  return Promise.resolve([...todos])
}

export const getTodoById = (id: string): Promise<Todo | undefined> => {
  return Promise.resolve(todos.find(todo => todo.id === id))
}

export const createTodo = (todo: CreateTodo): Promise<Todo> => {
  const newTodo: Todo = {
    ...todo,
    id: Date.now().toString(),
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  todos.push(newTodo)
  return Promise.resolve(newTodo)
}

export const updateTodo = (id: string, updates: Partial<CreateTodo>): Promise<Todo> => {
  const index = todos.findIndex(todo => todo.id === id)
  if (index === -1) {
    return Promise.reject(new Error('Todo not found'))
  }
  
  todos[index] = {
    ...todos[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  }
  return Promise.resolve(todos[index])
}

export const toggleTodoComplete = (id: string): Promise<Todo> => {
  const todo = todos.find(t => t.id === id)
  if (!todo) {
    return Promise.reject(new Error('Todo not found'))
  }
  
  return updateTodo(id, { completed: !todo.completed })
}

export const deleteTodo = (id: string): Promise<void> => {
  const index = todos.findIndex(todo => todo.id === id)
  if (index === -1) {
    return Promise.reject(new Error('Todo not found'))
  }
  
  todos.splice(index, 1)
  return Promise.resolve()
}