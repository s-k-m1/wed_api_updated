-- AlterTable
ALTER TABLE "BookingRequest" ADD COLUMN     "paymentMethod" TEXT,
ADD COLUMN     "paymentNumber" TEXT,
ADD COLUMN     "plannerId" TEXT,
ADD COLUMN     "vendorIds" TEXT,
ADD COLUMN     "venueId" TEXT;

-- AddForeignKey
ALTER TABLE "BookingRequest" ADD CONSTRAINT "BookingRequest_plannerId_fkey" FOREIGN KEY ("plannerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

