import type { Todo, CreateTodo, Block } from './schema'

// Mock data - in a real app, this would come from an API
// eslint-disable-next-line prefer-const
let todos: Todo[] = [
  {
    id: '1',
    title: 'Complete project documentation',
    description: 'Write comprehensive documentation for the new features {timestamp:1733010000000}',
    blocks: [
      {
        id: 'block1',
        type: 'paragraph',
        content: 'Write comprehensive documentation for the new features {timestamp:1733010000000}',
      },
      {
        id: 'block2',
        type: 'heading2',
        content: 'Documentation sections to cover',
      },
      {
        id: 'block3',
        type: 'bulleted-list',
        content: '',
        children: [
          { id: 'item1', type: 'list-item', content: 'API Reference' },
          { id: 'item2', type: 'list-item', content: 'Getting Started Guide' },
          { id: 'item3', type: 'list-item', content: 'Advanced Usage' },
        ]
      }
    ],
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
    blocks: [
      {
        id: 'block1',
        type: 'paragraph',
        content: 'Check and approve pending PRs {timestamp:1732989600000}',
      },
      {
        id: 'block2',
        type: 'todo',
        content: 'Review PR #123',
        checked: true,
      },
      {
        id: 'block3',
        type: 'todo',
        content: 'Review PR #124',
        checked: false,
      },
      {
        id: 'block4',
        type: 'todo',
        content: 'Review PR #125',
        checked: false,
      }
    ],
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
    blocks: [
      {
        id: 'block1',
        type: 'paragraph',
        content: 'Update all npm packages to latest versions. Due {timestamp:1733425200000}',
      },
      {
        id: 'block2',
        type: 'toggle',
        content: 'Security updates',
        collapsed: false,
        children: [
          { id: 'child1', type: 'paragraph', content: 'Update vulnerable packages' },
          { id: 'child2', type: 'code', content: 'npm audit fix' }
        ]
      },
      {
        id: 'block3',
        type: 'quote',
        content: 'Always test after dependency updates',
      }
    ],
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
    // Ensure blocks array is initialized
    blocks: todo.blocks || (todo.description ? [{
      id: `block-${Date.now()}`,
      type: 'paragraph',
      content: todo.description
    }] : [])
  }
  todos.push(newTodo)
  return Promise.resolve(newTodo)
}

export const updateTodo = (id: string, updates: Partial<CreateTodo>): Promise<Todo> => {
  const index = todos.findIndex(todo => todo.id === id)
  if (index === -1) {
    return Promise.reject(new Error('Todo not found'))
  }
  
  // If description is being updated but no blocks exist, create a paragraph block from description
  if (updates.description && !todos[index].blocks?.length) {
    todos[index].blocks = [{
      id: `block-${Date.now()}`,
      type: 'paragraph',
      content: updates.description
    }];
    // Remove description from updates to avoid duplication
    delete updates.description;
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