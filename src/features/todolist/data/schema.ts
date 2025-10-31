import { z } from 'zod'

// Define block types for Notion-like functionality
export type BlockType = 
  | 'paragraph'
  | 'heading1' 
  | 'heading2'
  | 'heading3'
  | 'todo'
  | 'toggle'
  | 'quote'
  | 'code'
  | 'divider'
  | 'bulleted-list'
  | 'numbered-list'
  | 'list-item'

export interface BaseBlock {
  id: string
  type: BlockType
  content: string
  properties?: Record<string, any>
}

export interface ParagraphBlock extends BaseBlock {
  type: 'paragraph'
  content: string
}

export interface HeadingBlock extends BaseBlock {
  type: 'heading1' | 'heading2' | 'heading3'
  content: string
}

export interface TodoBlock extends BaseBlock {
  type: 'todo'
  content: string
  checked: boolean
}

export interface ToggleBlock extends BaseBlock {
  type: 'toggle'
  content: string
  collapsed: boolean
  children?: Block[]
}

export interface QuoteBlock extends BaseBlock {
  type: 'quote'
  content: string
}

export interface CodeBlock extends BaseBlock {
  type: 'code'
  content: string
  language?: string
}

export interface DividerBlock extends BaseBlock {
  type: 'divider'
  content: ''
}

export interface ListItemBlock extends BaseBlock {
  type: 'list-item'
  content: string
  checked?: boolean
}

export interface ListBlock extends BaseBlock {
  type: 'bulleted-list' | 'numbered-list'
  content: ''
  children?: ListItemBlock[]
}

export type Block = 
  | ParagraphBlock
  | HeadingBlock
  | TodoBlock
  | ToggleBlock
  | QuoteBlock
  | CodeBlock
  | DividerBlock
  | ListBlock
  | ListItemBlock

export const todoSchema = z.object({
  id: z.string(),
  title: z.string().min(1, 'Title is required'),
  blocks: z.array(z.any()).optional(), // Array of blocks
  description: z.string().optional(), // Keep for backward compatibility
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