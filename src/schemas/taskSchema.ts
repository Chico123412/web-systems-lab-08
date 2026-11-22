import { z } from 'zod'

export const taskSchema = z.object({
  title: z.string().trim().min(2, 'Назва повинна містити щонайменше 2 символи'),
  description: z.string().trim().min(3, 'Додайте короткий опис'),
  category: z.string().trim().min(2, 'Вкажіть категорію'),
  priority: z.enum(['low', 'medium', 'high']),
})

export type TaskSchemaData = z.infer<typeof taskSchema>
