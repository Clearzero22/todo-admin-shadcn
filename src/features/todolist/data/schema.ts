import { z } from 'zod'

export const todoSchema = z.object({
  id: z.string(),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  completed: z.boolean(),
  priority: z.enum(['low', 'medium', 'high']),
  dueDate: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export type Todo = z.infer<typeof todoSchema>

export const createTodoSchema = todoSchema.omit({ id: true, createdAt: true, updatedAt: true })
export type CreateTodo = z.infer<typeof createTodoSchema>

export const updateTodoSchema = createTodoSchema.partial()
export type UpdateTodo = z.infer<typeof updateTodoSchema>