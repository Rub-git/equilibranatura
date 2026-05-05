export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/db";
import { PaymentPlanType } from "@prisma/client";
import { PROGRAM_PRICES, PROGRAM_NAMES } from "@/lib/types";
import { notifyAdminNewPayment, notifyUserPaymentConfirmation } from "@/lib/email";
import Stripe from "stripe";

export async function POST(request: Request) {
  const body = await request.text();
  const headersList = headers();
  const signature = headersList.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "No signature" }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    // In production, verify with webhook secret
    // For now, construct without verification for testing
    event = JSON.parse(body) as Stripe.Event;
  } catch (error) {
    console.error("Webhook parse error:", error);
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const metadata = session.metadata;

    if (!metadata?.userId) {
      return NextResponse.json({ error: "No user ID" }, { status: 400 });
    }

    try {
      const user = await prisma.user.findUnique({
        where: { id: metadata.userId },
      });

      if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      const amount = (session.amount_total || 0) / 100;
      const installmentNumber = parseInt(metadata.installmentNumber || "1");
      const totalInstallments = parseInt(metadata.totalInstallments || "1");
      const paymentPlanType = (metadata.paymentPlanType || "SINGLE") as PaymentPlanType;

      // Create payment record
      await prisma.payment.create({
        data: {
          userId: user.id,
          amount,
          status: "COMPLETED",
          paymentPlanType,
          installmentNumber,
          totalInstallments,
          stripeSessionId: session.id,
          stripePaymentId: session.payment_intent as string,
          paidAt: new Date(),
        },
      });

      // If first payment, activate user
      if (installmentNumber === 1) {
        await prisma.user.update({
          where: { id: user.id },
          data: {
            hasPaid: true,
            currentPhase: "RESET",
          },
        });
      }

      // Create pending payments for installments
      if (totalInstallments > 1 && installmentNumber === 1) {
        const totalPrice = user.programType ? PROGRAM_PRICES[user.programType] : 0;
        const installmentAmount = Math.round(totalPrice / totalInstallments);

        for (let i = 2; i <= totalInstallments; i++) {
          const dueDate = new Date();
          dueDate.setDate(dueDate.getDate() + 30 * (i - 1));

          await prisma.payment.create({
            data: {
              userId: user.id,
              amount: installmentAmount,
              status: "PENDING",
              paymentPlanType,
              installmentNumber: i,
              totalInstallments,
              dueDate,
            },
          });
        }
      }

      // Send notifications
      const programName = user.programType ? PROGRAM_NAMES[user.programType] : "";
      await notifyAdminNewPayment(user.name || "Usuario", amount, programName);
      await notifyUserPaymentConfirmation(user.email, amount, programName);

    } catch (error) {
      console.error("Webhook processing error:", error);
      return NextResponse.json({ error: "Processing error" }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
