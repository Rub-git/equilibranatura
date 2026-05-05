import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  // Buscar usuario
  const user = await prisma.user.findUnique({
    where: { email: 'rubiesfamily@gmail.com' }
  });
  
  if (!user) {
    console.log('Usuario no encontrado con ese email');
    return;
  }
  
  console.log('Usuario encontrado:', user.name, user.email);
  console.log('Estado actual: hasPaid=' + user.hasPaid + ', programType=' + user.programType);
  
  // Actualizar para dar acceso completo (Premium para ver todo)
  const updated = await prisma.user.update({
    where: { email: 'rubiesfamily@gmail.com' },
    data: {
      hasPaid: true,
      programType: 'PREMIUM',
      currentPhase: 'RESET',
      status: 'ACTIVE'
    }
  });
  
  console.log('\n✅ Usuario actualizado con acceso Premium:');
  console.log('- hasPaid:', updated.hasPaid);
  console.log('- programType:', updated.programType);
  console.log('- currentPhase:', updated.currentPhase);
  console.log('- status:', updated.status);
}

main().catch(console.error).finally(() => prisma.$disconnect());
