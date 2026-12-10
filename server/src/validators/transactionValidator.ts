import { z } from "zod";

export const transactionSchema = z.object({
  type: z.enum(["income", "expense"]),

  amount: z.number().positive(),

  category: z.string().min(2).max(50),

  description: z.string().optional(),

  paymentMethod: z.string().optional(),

  date: z.string().optional(),

  tags: z.array(z.string()).optional(),
});