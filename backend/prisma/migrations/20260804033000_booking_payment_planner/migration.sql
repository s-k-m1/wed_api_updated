-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "paidById" TEXT,
ADD COLUMN     "paidDate" TIMESTAMP(3),
ADD COLUMN     "paymentType" TEXT NOT NULL DEFAULT 'TEST_GATEWAY',
ADD COLUMN     "transactionId" TEXT,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Payment_transactionId_key" ON "Payment"("transactionId");

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_paidById_fkey" FOREIGN KEY ("paidById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

