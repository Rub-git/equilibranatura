export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { PROGRAM_PRICES, PROGRAM_NAMES, PaymentPlanType } from "@/lib/types";
import { ProgramType } from "@prisma/client";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { paymentPlan } = await request.json();
    const origin = request.headers.get("origin") || "";

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user?.programType) {
      return NextResponse.json({ error: "Primero selecciona un programa" }, { status: 400 });
    }

    if (!user.hasCompletedForm) {
      return NextResponse.json({ error: "Primero completa el formulario de salud" }, { status: 400 });
    }

    const totalPrice = PROGRAM_PRICES[user.programType as ProgramType];
    const programName = PROGRAM_NAMES[user.programType as ProgramType];

    let amount: number;
    let installments: number;
    let planType: PaymentPlanType;

    switch (paymentPlan) {
      case 'single':
        amount = totalPrice;
        installments = 1;
        planType = 'SINGLE';
        break;
      case 'two':
        amount = Math.round(totalPrice / 2);
        installments = 2;
        planType = 'TWO_INSTALLMENTS';
        break;
      case 'three':
        if (!user.allowThreePayments) {
          return NextResponse.json({ error: "Pago en 3 cuotas no habilitado" }, { status: 403 });
        }
        amount = Math.round(totalPrice / 3);
        installments = 3;
        planType = 'THREE_INSTALLMENTS';
        break;
      default:
        return NextResponse.json({ error: "Plan de pago inválido" }, { status: 400 });
    }

    // Check for existing pending payments
    const existingPending = await prisma.payment.findFirst({
      where: {
        userId: user.id,
        status: 'PENDING',
      },
    });

    if (existingPending) {
      // Use existing payment
      amount = existingPending.amount;
    }

    const stripeSession = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `Programa ${programName}`,
              description: installments > 1 ? `Cuota 1 de ${installments}` : 'Pago único',
            },
            unit_amount: Math.round(amount * 100),
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${origin}/pago/exitoso?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/pago/cancelado`,
      customer_email: user.email,
      metadata: {
        userId: user.id,
        programType: user.programType,
        paymentPlanType: planType,
        installmentNumber: '1',
        totalInstallments: installments.toString(),
      },
    });

    return NextResponse.json({ url: stripeSession.url });
  } catch (error) {
    console.error("Create checkout error:", error);
    return NextResponse.json({ error: "Error al crear sesión de pago" }, { status: 500 });
  }
}
