CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE "Role" AS ENUM ('ADMIN', 'PLANNER', 'CLIENT');
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED');
CREATE TYPE "BookingRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
CREATE TYPE "WeddingStatus" AS ENUM ('PLANNING', 'CONFIRMED', 'COMPLETED', 'CANCELLED');
CREATE TYPE "GuestSide" AS ENUM ('BRIDE_FAMILY', 'GROOM_FAMILY', 'FRIENDS', 'OFFICE', 'VIP', 'OTHERS');
CREATE TYPE "RSVPStatus" AS ENUM ('ACCEPTED', 'DECLINED', 'MAYBE', 'PENDING');
CREATE TYPE "InvitationType" AS ENUM ('DIGITAL', 'PRINTED');
CREATE TYPE "InvitationStatus" AS ENUM ('SENT', 'OPENED', 'CLICKED', 'RESPONDED');
CREATE TYPE "TableType" AS ENUM ('ROUND', 'SQUARE', 'VIP', 'FAMILY');
CREATE TYPE "VendorAvailabilityStatus" AS ENUM ('AVAILABLE', 'BUSY', 'BOOKED');
CREATE TYPE "WeddingVendorStatus" AS ENUM ('REQUESTED', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');
CREATE TYPE "PaymentMethod" AS ENUM ('CASH', 'BANK_TRANSFER', 'CARD', 'CHEQUE');
CREATE TYPE "PaymentStatus" AS ENUM ('PAID', 'PENDING', 'FAILED', 'PARTIAL', 'UNPAID');
CREATE TYPE "TaskStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED');
CREATE TYPE "TaskPriority" AS ENUM ('HIGH', 'MEDIUM', 'LOW');
CREATE TYPE "EventType" AS ENUM ('WEDDING', 'MEETING', 'PAYMENT', 'TASK', 'OTHER');
CREATE TYPE "ReportType" AS ENUM ('WEDDING_SUMMARY', 'BUDGET_SUMMARY', 'GUEST_SUMMARY', 'RSVP_SUMMARY', 'VENDOR_SUMMARY', 'EXPENSE_SUMMARY');
CREATE TYPE "NotificationType" AS ENUM ('WEDDING', 'PAYMENT', 'RSVP', 'TASK', 'VENDOR', 'INVITATION', 'SYSTEM');
CREATE TYPE "NotificationPriority" AS ENUM ('HIGH', 'MEDIUM', 'LOW');

CREATE TABLE "User" (
  "id" TEXT NOT NULL,
  "fullName" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "phone" TEXT,
  "password" TEXT NOT NULL,
  "profilePhoto" TEXT,
  "role" "Role" NOT NULL DEFAULT 'CLIENT',
  "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE',
  "otp" TEXT,
  "otpExpiry" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

CREATE TABLE "BookingRequest" (
  "id" TEXT NOT NULL,
  "clientName" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "phone" TEXT,
  "weddingDate" TIMESTAMP(3),
  "expectedGuest" INTEGER,
  "budget" DECIMAL(12,2),
  "preferredLocation" TEXT,
  "message" TEXT,
  "status" "BookingRequestStatus" NOT NULL DEFAULT 'PENDING',
  "clientId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "BookingRequest_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Venue" (
  "id" TEXT NOT NULL,
  "venueName" TEXT NOT NULL,
  "address" TEXT NOT NULL,
  "location" TEXT NOT NULL,
  "capacity" INTEGER,
  "priceRange" TEXT,
  "gallery" TEXT,
  "contactPerson" TEXT,
  "contactPhone" TEXT,
  "availabilityStatus" "VendorAvailabilityStatus" NOT NULL DEFAULT 'AVAILABLE',
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Venue_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Wedding" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "weddingDate" TIMESTAMP(3) NOT NULL,
  "theme" TEXT,
  "expectedGuest" INTEGER,
  "progressPercentage" INTEGER NOT NULL DEFAULT 0,
  "status" "WeddingStatus" NOT NULL DEFAULT 'PLANNING',
  "notes" TEXT,
  "plannerId" TEXT,
  "clientId" TEXT NOT NULL,
  "venueId" TEXT,
  "bookingRequestId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Wedding_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Wedding_bookingRequestId_key" ON "Wedding"("bookingRequestId");

CREATE TABLE "Couple" (
  "id" TEXT NOT NULL,
  "weddingId" TEXT NOT NULL,
  "groomName" TEXT NOT NULL,
  "groomPhone" TEXT,
  "groomEmail" TEXT,
  "brideName" TEXT NOT NULL,
  "bridePhone" TEXT,
  "brideEmail" TEXT,
  "weddingPreference" TEXT,
  "photo" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Couple_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Couple_weddingId_key" ON "Couple"("weddingId");

CREATE TABLE "Guest" (
  "id" TEXT NOT NULL,
  "weddingId" TEXT NOT NULL,
  "fullName" TEXT NOT NULL,
  "phone" TEXT,
  "email" TEXT,
  "guestSide" "GuestSide",
  "guestGroup" TEXT,
  "mealPreference" TEXT,
  "vip" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Guest_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "InvitationTemplate" (
  "id" TEXT NOT NULL,
  "templateName" TEXT NOT NULL,
  "category" TEXT,
  "previewImage" TEXT,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "InvitationTemplate_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Invitation" (
  "id" TEXT NOT NULL,
  "weddingId" TEXT NOT NULL,
  "guestId" TEXT NOT NULL,
  "templateId" TEXT,
  "invitationType" "InvitationType" NOT NULL,
  "sentDate" TIMESTAMP(3),
  "openedDate" TIMESTAMP(3),
  "respondedAt" TIMESTAMP(3),
  "status" "InvitationStatus" NOT NULL DEFAULT 'SENT',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Invitation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "RSVP" (
  "id" TEXT NOT NULL,
  "guestId" TEXT NOT NULL,
  "weddingId" TEXT NOT NULL,
  "invitationId" TEXT,
  "responseStatus" "RSVPStatus" NOT NULL DEFAULT 'PENDING',
  "numberOfGuest" INTEGER NOT NULL DEFAULT 1,
  "remarks" TEXT,
  "respondedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "RSVP_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "RSVP_invitationId_key" ON "RSVP"("invitationId");

CREATE TABLE "SeatingTable" (
  "id" TEXT NOT NULL,
  "weddingId" TEXT NOT NULL,
  "tableName" TEXT NOT NULL,
  "tableType" "TableType",
  "capacity" INTEGER,
  "location" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SeatingTable_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SeatingAssignment" (
  "id" TEXT NOT NULL,
  "tableId" TEXT NOT NULL,
  "guestId" TEXT NOT NULL,
  "seatNo" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SeatingAssignment_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "SeatingAssignment_guestId_key" ON "SeatingAssignment"("guestId");

CREATE TABLE "Vendor" (
  "id" TEXT NOT NULL,
  "vendorName" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "phone" TEXT,
  "email" TEXT,
  "website" TEXT,
  "address" TEXT,
  "startingPrice" DECIMAL(12,2),
  "averageRating" DOUBLE PRECISION,
  "availabilityStatus" "VendorAvailabilityStatus" NOT NULL DEFAULT 'AVAILABLE',
  "responseTime" TEXT,
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Vendor_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "VendorReview" (
  "id" TEXT NOT NULL,
  "vendorId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "rating" INTEGER NOT NULL,
  "review" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "VendorReview_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "WeddingVendor" (
  "id" TEXT NOT NULL,
  "weddingId" TEXT NOT NULL,
  "vendorId" TEXT NOT NULL,
  "serviceType" TEXT,
  "contractPrice" DECIMAL(12,2),
  "advancePaid" DECIMAL(12,2),
  "remainingAmount" DECIMAL(12,2),
  "bookingDate" TIMESTAMP(3),
  "status" "WeddingVendorStatus" NOT NULL DEFAULT 'REQUESTED',
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "WeddingVendor_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Budget" (
  "id" TEXT NOT NULL,
  "weddingId" TEXT NOT NULL,
  "totalBudget" DECIMAL(12,2) NOT NULL,
  "spentAmount" DECIMAL(12,2) NOT NULL DEFAULT 0,
  "remainingBudget" DECIMAL(12,2) NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Budget_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Budget_weddingId_key" ON "Budget"("weddingId");

CREATE TABLE "Expense" (
  "id" TEXT NOT NULL,
  "weddingId" TEXT NOT NULL,
  "budgetId" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "description" TEXT,
  "amount" DECIMAL(12,2) NOT NULL,
  "expenseDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'UNPAID',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Expense_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Payment" (
  "id" TEXT NOT NULL,
  "weddingId" TEXT NOT NULL,
  "vendorId" TEXT,
  "amount" DECIMAL(12,2) NOT NULL,
  "paymentMethod" "PaymentMethod" NOT NULL,
  "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
  "paymentDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Task" (
  "id" TEXT NOT NULL,
  "weddingId" TEXT NOT NULL,
  "assignedToId" TEXT,
  "taskName" TEXT NOT NULL,
  "description" TEXT,
  "priority" "TaskPriority" NOT NULL DEFAULT 'MEDIUM',
  "status" "TaskStatus" NOT NULL DEFAULT 'PENDING',
  "dueDate" TIMESTAMP(3),
  "reminderDate" TIMESTAMP(3),
  "isReminderSent" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Task_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CalendarEvent" (
  "id" TEXT NOT NULL,
  "weddingId" TEXT NOT NULL,
  "createdById" TEXT,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "eventType" "EventType" NOT NULL,
  "startDateTime" TIMESTAMP(3) NOT NULL,
  "endDateTime" TIMESTAMP(3),
  "location" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "CalendarEvent_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Report" (
  "id" TEXT NOT NULL,
  "weddingId" TEXT NOT NULL,
  "generatedById" TEXT,
  "reportType" "ReportType" NOT NULL,
  "dateRangeStart" TIMESTAMP(3),
  "dateRangeEnd" TIMESTAMP(3),
  "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Notification" (
  "id" TEXT NOT NULL,
  "recipientId" TEXT NOT NULL,
  "senderId" TEXT,
  "type" "NotificationType" NOT NULL,
  "title" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "isRead" BOOLEAN NOT NULL DEFAULT false,
  "priority" "NotificationPriority" NOT NULL DEFAULT 'MEDIUM',
  "readAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "BookingRequest" ADD CONSTRAINT "BookingRequest_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Wedding" ADD CONSTRAINT "Wedding_plannerId_fkey" FOREIGN KEY ("plannerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Wedding" ADD CONSTRAINT "Wedding_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Wedding" ADD CONSTRAINT "Wedding_venueId_fkey" FOREIGN KEY ("venueId") REFERENCES "Venue"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Wedding" ADD CONSTRAINT "Wedding_bookingRequestId_fkey" FOREIGN KEY ("bookingRequestId") REFERENCES "BookingRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Couple" ADD CONSTRAINT "Couple_weddingId_fkey" FOREIGN KEY ("weddingId") REFERENCES "Wedding"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Guest" ADD CONSTRAINT "Guest_weddingId_fkey" FOREIGN KEY ("weddingId") REFERENCES "Wedding"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_weddingId_fkey" FOREIGN KEY ("weddingId") REFERENCES "Wedding"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES "Guest"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "InvitationTemplate"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "RSVP" ADD CONSTRAINT "RSVP_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES "Guest"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RSVP" ADD CONSTRAINT "RSVP_weddingId_fkey" FOREIGN KEY ("weddingId") REFERENCES "Wedding"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RSVP" ADD CONSTRAINT "RSVP_invitationId_fkey" FOREIGN KEY ("invitationId") REFERENCES "Invitation"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "SeatingTable" ADD CONSTRAINT "SeatingTable_weddingId_fkey" FOREIGN KEY ("weddingId") REFERENCES "Wedding"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SeatingAssignment" ADD CONSTRAINT "SeatingAssignment_tableId_fkey" FOREIGN KEY ("tableId") REFERENCES "SeatingTable"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SeatingAssignment" ADD CONSTRAINT "SeatingAssignment_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES "Guest"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "VendorReview" ADD CONSTRAINT "VendorReview_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "Vendor"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "VendorReview" ADD CONSTRAINT "VendorReview_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "WeddingVendor" ADD CONSTRAINT "WeddingVendor_weddingId_fkey" FOREIGN KEY ("weddingId") REFERENCES "Wedding"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "WeddingVendor" ADD CONSTRAINT "WeddingVendor_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "Vendor"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Budget" ADD CONSTRAINT "Budget_weddingId_fkey" FOREIGN KEY ("weddingId") REFERENCES "Wedding"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Expense" ADD CONSTRAINT "Expense_weddingId_fkey" FOREIGN KEY ("weddingId") REFERENCES "Wedding"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Expense" ADD CONSTRAINT "Expense_budgetId_fkey" FOREIGN KEY ("budgetId") REFERENCES "Budget"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_weddingId_fkey" FOREIGN KEY ("weddingId") REFERENCES "Wedding"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "Vendor"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Task" ADD CONSTRAINT "Task_weddingId_fkey" FOREIGN KEY ("weddingId") REFERENCES "Wedding"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Task" ADD CONSTRAINT "Task_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "CalendarEvent" ADD CONSTRAINT "CalendarEvent_weddingId_fkey" FOREIGN KEY ("weddingId") REFERENCES "Wedding"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CalendarEvent" ADD CONSTRAINT "CalendarEvent_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Report" ADD CONSTRAINT "Report_weddingId_fkey" FOREIGN KEY ("weddingId") REFERENCES "Wedding"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Report" ADD CONSTRAINT "Report_generatedById_fkey" FOREIGN KEY ("generatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
