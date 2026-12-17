import 'dotenv/config';
import { createDrizzleExpireReservationsRepository } from '@/features/checkout/services/drizzleExpireReservationsRepository';
import { expireReservations } from '@/features/checkout/services/expireReservations';

async function main() {
  const result = await expireReservations(createDrizzleExpireReservationsRepository());
  console.log(`Reservas vencidas: ${result.expired} pedidos cancelados.`);
  if (result.orderIds.length > 0) {
    console.log(`Pedidos: ${result.orderIds.join(', ')}`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
