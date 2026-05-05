export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { PROGRAM_NAMES } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { paymentId } = await request.json();
    const origin = request.headers.get("origin") || "";

    const payment = await prisma.payment.findFirst({
      where: {
        id: paymentId,
        userId: session.user.id,
        status: "PENDING",
      },
    });

    if (!payment) {
      return NextResponse.json({ error: "Pago no encontrado" }, { status: 404 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    const programName = user?.programType ? PROGRAM_NAMES[user.programType] : "Programa";

    const stripeSession = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `Programa ${programName}`,
              description: `Cuota ${payment.installmentNumber} de ${payment.totalInstallments}`,
            },
            unit_amount: Math.round(payment.amount * 100),
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${origin}/pago/exitoso?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/dashboard`,
      customer_email: user?.email,
      metadata: {
        userId: session.user.id,
        paymentId: payment.id,
        installmentNumber: payment.installmentNumber.toString(),
        totalInstallments: payment.totalInstallments.toString(),
        paymentPlanType: payment.paymentPlanType,
      },
    });

    return NextResponse.json({ url: stripeSession.url });
  } catch (error) {
    console.error("Pay installment error:", error);
    return NextResponse.json({ error: "Error al procesar pago" }, { status: 500 });
  }
}
