import { z } from 'zod';

// 1. Page Validation Schema
export const pageSchema = z.object({
  title: z
    .string()
    .min(1, { message: 'O título não pode estar vazio' })
    .max(100, { message: 'O título pode ter no máximo 100 caracteres' })
    .trim(),
  icon: z.string().max(10).optional(),
  type: z.enum(['doc', 'database', 'finance', 'meeting', 'habits']),
  parent_id: z.string().nullable().optional()
});

// 2. Finance Row Validation Schema (Anti-Cheat: Positivos, tipos válidos, sem estouro de valor)
export const financeRowSchema = z.object({
  tipo: z.enum(['Entrada', 'Saida'], { message: 'Tipo deve ser Entrada ou Saida' }),
  valor: z
    .number()
    .positive({ message: 'ANTI-CHEAT: Valor financeiro deve ser positivo (> 0)' })
    .max(999999999, { message: 'Valor excede o limite máximo permitido' })
    .finite({ message: 'Valor deve ser um número finito' }),
  categoria: z
    .string()
    .min(1, { message: 'Categoria é obrigatória' })
    .max(50, { message: 'Categoria muito longa' }),
  data: z.string().refine((d) => !isNaN(Date.parse(d)), { message: 'Data inválida' }),
  status: z.enum(['Pago', 'Pendente']),
  cliente: z.string().max(100).optional()
});

// 3. Habit Log Validation Schema (Anti-Cheat: Proíbe marcar datas futuras)
export const habitLogSchema = z.object({
  habit_id: z.string().min(1),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'Formato de data inválido (YYYY-MM-DD)' })
    .refine((d) => {
      const logDate = new Date(d + 'T23:59:59');
      const now = new Date();
      return logDate <= now;
    }, { message: 'ANTI-CHEAT: Não é permitido marcar hábitos em datas futuras!' })
});

// 4. Calendar Event Validation Schema (Anti-Cheat: end_at > start_at)
export const eventSchema = z
  .object({
    title: z.string().min(1, 'Título é obrigatório').max(100, 'Título muito longo'),
    start_at: z.string().refine((d) => !isNaN(Date.parse(d)), 'Data de início inválida'),
    end_at: z.string().refine((d) => !isNaN(Date.parse(d)), 'Data de término inválida'),
    description: z.string().max(500).optional(),
    location: z.string().max(100).optional()
  })
  .refine((data) => new Date(data.end_at) > new Date(data.start_at), {
    message: 'ANTI-CHEAT: Horário de término deve ser posterior ao início!',
    path: ['end_at']
  });

// 5. Habit Schema
export const habitSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(80, 'Nome muito longo'),
  icon: z.string().max(10).optional(),
  frequency: z.enum(['daily', 'weekly'])
});
