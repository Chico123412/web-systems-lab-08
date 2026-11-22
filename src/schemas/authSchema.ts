import { z } from 'zod'

export const authSchema = z.object({
  username: z.string().trim().min(1, 'Введіть імʼя користувача'),
  password: z.string().min(6, 'Пароль повинен містити щонайменше 6 символів'),
})

export type AuthFormData = z.infer<typeof authSchema>
