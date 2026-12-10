import type { z } from 'zod';

import type { contactFormSchema, contactSchema, newContactSchema, sosOrderSchema } from './schemas';

export type Contact = z.infer<typeof contactSchema>;
export type NewContact = z.infer<typeof newContactSchema>;
export type SosOrder = z.infer<typeof sosOrderSchema>;
export type ContactFormInput = z.input<typeof contactFormSchema>;
