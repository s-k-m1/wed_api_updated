-- AlterTable PaymentMethod enum
ALTER TYPE "PaymentMethod" ADD VALUE IF NOT EXISTS 'ESEWA';
ALTER TYPE "PaymentMethod" ADD VALUE IF NOT EXISTS 'KHALTI';
