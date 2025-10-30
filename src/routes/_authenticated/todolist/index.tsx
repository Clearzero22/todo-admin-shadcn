import { createFileRoute } from '@tanstack/react-router'
import { TodoListPage } from '@/features/todolist'

export const Route = createFileRoute('/_authenticated/todolist/')({
  component: TodoListPage,
})