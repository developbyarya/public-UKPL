/*
  Warnings:

  - A unique constraint covering the columns `[midtrans_order_id]` on the table `Transaction` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Transaction_midtrans_order_id_key" ON "Transaction"("midtrans_order_id");
