const ADMIN_EMAIL = "drrubisel@thelambcentronaturista.com";

interface EmailParams {
  notificationId: string;
  subject: string;
  body: string;
  recipientEmail?: string;
}

export async function sendEmail({ notificationId, subject, body, recipientEmail }: EmailParams) {
  try {
    const appUrl = process.env.NEXTAUTH_URL || '';
    const hostname = appUrl ? new URL(appUrl).hostname : 'programa-regulacion';
    const appName = 'EquilibraNatura';

    const response = await fetch('https://apps.abacus.ai/api/sendNotificationEmail', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deployment_token: process.env.ABACUSAI_API_KEY,
        app_id: process.env.WEB_APP_ID,
        notification_id: notificationId,
        subject,
        body,
        is_html: true,
        recipient_email: recipientEmail || ADMIN_EMAIL,
        sender_email: `noreply@${hostname}`,
        sender_alias: appName,
      }),
    });

    const result = await response.json();
    if (!result.success && !result.notification_disabled) {
      console.error('Email send failed:', result);
    }
    return result;
  } catch (error) {
    console.error('Email error:', error);
    return { success: false };
  }
}

export async function notifyAdminNewRegistration(userName: string, userEmail: string) {
  const htmlBody = `
    <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #8B7355; border-bottom: 2px solid #D4A574; padding-bottom: 10px;">
        Nuevo Registro en el Sistema
      </h2>
      <div style="background: #FDF8F4; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 10px 0;"><strong>Nombre:</strong> ${userName}</p>
        <p style="margin: 10px 0;"><strong>Email:</strong> <a href="mailto:${userEmail}">${userEmail}</a></p>
      </div>
      <p style="color: #666; font-size: 12px;">Registrado: ${new Date().toLocaleString('es-MX')}</p>
    </div>
  `;
  return sendEmail({
    notificationId: process.env.NOTIF_ID_NUEVO_REGISTRO_DE_USUARIO || '',
    subject: `Nuevo registro: ${userName}`,
    body: htmlBody,
  });
}

export async function notifyAdminNewPayment(userName: string, amount: number, programType: string) {
  const htmlBody = `
    <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #8B7355; border-bottom: 2px solid #D4A574; padding-bottom: 10px;">
        Nuevo Pago Recibido
      </h2>
      <div style="background: #FDF8F4; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 10px 0;"><strong>Usuario:</strong> ${userName}</p>
        <p style="margin: 10px 0;"><strong>Monto:</strong> $${amount} USD</p>
        <p style="margin: 10px 0;"><strong>Programa:</strong> ${programType}</p>
      </div>
      <p style="color: #666; font-size: 12px;">Fecha: ${new Date().toLocaleString('es-MX')}</p>
    </div>
  `;
  return sendEmail({
    notificationId: process.env.NOTIF_ID_NUEVO_PAGO_RECIBIDO || '',
    subject: `Nuevo pago: ${userName} - $${amount}`,
    body: htmlBody,
  });
}

export async function notifyAdminHealthFormCompleted(userName: string, userEmail: string) {
  const htmlBody = `
    <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #8B7355; border-bottom: 2px solid #D4A574; padding-bottom: 10px;">
        Formulario de Salud Completado
      </h2>
      <div style="background: #FDF8F4; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 10px 0;"><strong>Usuario:</strong> ${userName}</p>
        <p style="margin: 10px 0;"><strong>Email:</strong> ${userEmail}</p>
      </div>
      <p style="color: #666; font-size: 12px;">Revisa el panel de administración para ver los detalles.</p>
    </div>
  `;
  return sendEmail({
    notificationId: process.env.NOTIF_ID_FORMULARIO_DE_SALUD_COMPLETADO || '',
    subject: `Formulario completado: ${userName}`,
    body: htmlBody,
  });
}

export async function notifyUserPaymentConfirmation(userEmail: string, amount: number, programType: string) {
  const htmlBody = `
    <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #8B7355; border-bottom: 2px solid #D4A574; padding-bottom: 10px;">
        Confirmación de Pago
      </h2>
      <p style="color: #5D5348;">Gracias por tu confianza. Tu pago ha sido procesado exitosamente.</p>
      <div style="background: #FDF8F4; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 10px 0;"><strong>Programa:</strong> ${programType}</p>
        <p style="margin: 10px 0;"><strong>Monto:</strong> $${amount} USD</p>
      </div>
      <p style="color: #5D5348;">Ya puedes acceder a tu panel personal para comenzar tu proceso.</p>
      <p style="color: #666; font-size: 12px; margin-top: 30px;">Con cariño,<br>EquilibraNatura</p>
    </div>
  `;
  return sendEmail({
    notificationId: process.env.NOTIF_ID_CONFIRMACIN_DE_PAGO || '',
    subject: 'Confirmación de tu pago',
    body: htmlBody,
    recipientEmail: userEmail,
  });
}

export async function notifyUserPaymentReminder(userEmail: string, amount: number, dueDate: Date) {
  const htmlBody = `
    <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #8B7355; border-bottom: 2px solid #D4A574; padding-bottom: 10px;">
        Recordatorio de Cuota Pendiente
      </h2>
      <p style="color: #5D5348;">Te recordamos que tienes una cuota pendiente de pago.</p>
      <div style="background: #FDF8F4; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 10px 0;"><strong>Monto:</strong> $${amount} USD</p>
        <p style="margin: 10px 0;"><strong>Fecha límite:</strong> ${dueDate.toLocaleDateString('es-MX')}</p>
      </div>
      <p style="color: #5D5348;">Ingresa a tu panel para completar el pago.</p>
      <p style="color: #666; font-size: 12px; margin-top: 30px;">Con cariño,<br>EquilibraNatura</p>
    </div>
  `;
  return sendEmail({
    notificationId: process.env.NOTIF_ID_RECORDATORIO_DE_CUOTA_PENDIENTE || '',
    subject: 'Recordatorio: Cuota pendiente',
    body: htmlBody,
    recipientEmail: userEmail,
  });
}

export async function notifyUserContactConfirmation(userEmail: string, userName: string) {
  const htmlBody = `
    <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #8B7355; border-bottom: 2px solid #D4A574; padding-bottom: 10px;">
        Hemos recibido tu mensaje
      </h2>
      <p style="color: #5D5348;">Hola ${userName},</p>
      <p style="color: #5D5348;">Gracias por escribirnos. Hemos recibido tu mensaje y te responderemos lo antes posible.</p>
      <div style="background: #FDF8F4; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 10px 0; color: #5D5348;">
          Si tienes alguna pregunta urgente, puedes escribirnos directamente a:<br>
          <a href="mailto:${ADMIN_EMAIL}" style="color: #C4785A;">${ADMIN_EMAIL}</a>
        </p>
      </div>
      <p style="color: #666; font-size: 12px; margin-top: 30px;">Con cariño,<br>EquilibraNatura</p>
    </div>
  `;
  return sendEmail({
    notificationId: process.env.NOTIF_ID_CONFIRMACIN_DE_MENSAJE_DE_CONTACTO || '',
    subject: 'Hemos recibido tu mensaje - EquilibraNatura',
    body: htmlBody,
    recipientEmail: userEmail,
  });
}

export async function notifyAdminContactForm(userName: string, userEmail: string, subject: string, message: string) {
  const htmlBody = `
    <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #8B7355; border-bottom: 2px solid #D4A574; padding-bottom: 10px;">
        Nuevo Mensaje de Contacto
      </h2>
      <div style="background: #FDF8F4; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 10px 0;"><strong>Nombre:</strong> ${userName}</p>
        <p style="margin: 10px 0;"><strong>Email:</strong> <a href="mailto:${userEmail}">${userEmail}</a></p>
        <p style="margin: 10px 0;"><strong>Asunto:</strong> ${subject}</p>
      </div>
      <div style="background: #fff; padding: 20px; border: 1px solid #D4A574; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 0; color: #5D5348; white-space: pre-wrap;">${message}</p>
      </div>
      <p style="color: #666; font-size: 12px;">Recibido: ${new Date().toLocaleString('es-MX')}</p>
    </div>
  `;
  return sendEmail({
    notificationId: process.env.NOTIF_ID_NUEVO_MENSAJE_DE_CONTACTO || '',
    subject: `Contacto: ${subject}`,
    body: htmlBody,
  });
}
