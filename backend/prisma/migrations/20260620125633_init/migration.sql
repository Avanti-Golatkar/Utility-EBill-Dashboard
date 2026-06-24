-- CreateEnum
CREATE TYPE "AnomalyType" AS ENUM ('PREFIX_ANOMALY', 'MULTI_VALUE_ANOMALY', 'LENGTH_TYPE_VIOLATION', 'TOTAL_CONTACT_ABSENCE', 'DESTRUCTIVE_UPDATE', 'GHOSTED_NUMBER', 'REACTIVATED_NUMBER');

-- CreateEnum
CREATE TYPE "Severity" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'admin',
    "lastActiveAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bill_delivery_data" (
    "id" SERIAL NOT NULL,
    "bp_no" TEXT,
    "cust_name" TEXT,
    "contract_acc" TEXT NOT NULL,
    "cust_id" TEXT NOT NULL,
    "mobileno" TEXT,
    "email_id" TEXT,
    "bill_mon" TEXT NOT NULL,
    "bill_date" TIMESTAMP(3) NOT NULL,
    "cycle" INTEGER NOT NULL,
    "ebill_delivery_status" TEXT,
    "ebill_email_del_status" TEXT,
    "ebill_sms_del_status" TEXT,
    "ebill_err_msg" TEXT,
    "ebill_email_err_msg" TEXT,
    "ebill_sms_err_msg" TEXT,
    "sending_dt" TIMESTAMP(3),
    "delivery_dt" TIMESTAMP(3),
    "view_dt" TIMESTAMP(3),
    "division" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bill_delivery_data_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "anomaly_flags" (
    "id" SERIAL NOT NULL,
    "billDeliveryId" INTEGER NOT NULL,
    "cust_id" TEXT NOT NULL,
    "contract_acc" TEXT NOT NULL,
    "anomalyType" "AnomalyType" NOT NULL,
    "anomalyDetail" TEXT,
    "severity" "Severity" NOT NULL DEFAULT 'MEDIUM',
    "isResolved" BOOLEAN NOT NULL DEFAULT false,
    "detectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "bill_mon" TEXT NOT NULL,
    "cycle" INTEGER NOT NULL,

    CONSTRAINT "anomaly_flags_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "export_logs" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "exportType" TEXT NOT NULL,
    "filters" JSONB,
    "recordCount" INTEGER NOT NULL,
    "exportedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ipAddress" TEXT,
    "userAgent" TEXT,

    CONSTRAINT "export_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "bill_delivery_data_cust_id_idx" ON "bill_delivery_data"("cust_id");

-- CreateIndex
CREATE INDEX "bill_delivery_data_contract_acc_idx" ON "bill_delivery_data"("contract_acc");

-- CreateIndex
CREATE INDEX "bill_delivery_data_bill_mon_idx" ON "bill_delivery_data"("bill_mon");

-- CreateIndex
CREATE INDEX "bill_delivery_data_cycle_idx" ON "bill_delivery_data"("cycle");

-- CreateIndex
CREATE INDEX "anomaly_flags_cust_id_idx" ON "anomaly_flags"("cust_id");

-- CreateIndex
CREATE INDEX "anomaly_flags_anomalyType_idx" ON "anomaly_flags"("anomalyType");

-- CreateIndex
CREATE INDEX "anomaly_flags_bill_mon_idx" ON "anomaly_flags"("bill_mon");

-- AddForeignKey
ALTER TABLE "anomaly_flags" ADD CONSTRAINT "anomaly_flags_billDeliveryId_fkey" FOREIGN KEY ("billDeliveryId") REFERENCES "bill_delivery_data"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "export_logs" ADD CONSTRAINT "export_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
