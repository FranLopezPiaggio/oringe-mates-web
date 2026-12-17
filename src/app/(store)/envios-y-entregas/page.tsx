import type { Metadata } from 'next';
import InfoPage from '@/features/layout/components/InfoPage';

export const metadata: Metadata = {
  title: 'Envíos y Entregas • Origen Mates',
  description: 'Cómo enviamos tus mates y accesorios a todo el país, y retiro en local en Posadas.',
};

export default function EnviosYEntregasPage() {
  return (
    <InfoPage
      eyebrow="Información útil"
      title="Envíos y Entregas"
      intro="Cada pedido se coordina de forma personalizada por WhatsApp para confirmar stock, dirección y fecha de entrega."
      updatedAt="diciembre de 2026"
    >
      <h2>Opciones de entrega</h2>
      <ul>
        <li>
          <strong>Envío a domicilio:</strong> despachamos a todo el país por correo o transporte con seguimiento.
        </li>
        <li>
          <strong>Retiro en local:</strong> sin costo, en Posadas, Misiones. Coordinamos día y horario por
          WhatsApp al confirmar el pedido.
        </li>
      </ul>

      <h2>Costos de envío</h2>
      <p>
        El envío tiene un costo fijo de <strong>$5.000</strong>. Las compras cuyo neto (subtotal menos
        descuentos) alcance o supere los <strong>$80.000</strong> tienen <strong>envío gratis</strong>. El
        retiro en local es siempre sin cargo.
      </p>
      <p>
        Si un pedido con envío gratis incluye un cupón de descuento y el neto resultante queda por debajo
        del umbral, el costo de envío se recalcula automáticamente y se muestra antes de confirmar el
        pedido.
      </p>

      <h2>Plazos y seguimiento</h2>
      <p>
        Preparamos tu pedido dentro de las 48 horas hábiles posteriores a la confirmación del pago. Los
        plazos de entrega dependen del destino y del operador logístico; te compartimos el número de
        seguimiento por WhatsApp cuando el paquete sale de nuestro taller.
      </p>

      <h2>Stock y reserva</h2>
      <p>
        Cuando finalizás tu pedido, registramos una reserva temporal del stock por 24 horas mientras
        confirmás el pago y los datos de envío por WhatsApp. Si la reserva vence sin confirmación, el
        pedido se cancela automáticamente y las unidades vuelven a quedar disponibles.
      </p>

      <h2>¿Consultas sobre tu envío?</h2>
      <p>
        Escribinos por WhatsApp con tu número de pedido y te respondemos con el estado actualizado. También
        podés revisar las <a href="/faq">preguntas frecuentes</a> o leer nuestra política de{' '}
        <a href="/cambios-y-devoluciones">cambios y devoluciones</a>.
      </p>
    </InfoPage>
  );
}
