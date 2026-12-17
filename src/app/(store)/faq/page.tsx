import type { Metadata } from 'next';
import InfoPage from '@/features/layout/components/InfoPage';

export const metadata: Metadata = {
  title: 'Preguntas Frecuentes • Origen Mates',
  description: 'Respuestas sobre compras, pagos, envíos, cupones y cuidado de nuestros mates artesanales.',
};

export default function FaqPage() {
  return (
    <InfoPage
      eyebrow="Ayuda"
      title="Preguntas Frecuentes"
      intro="Reunimos las dudas más habituales sobre compras, pagos y cuidado de las piezas. Si no encontrás tu respuesta, escribinos por WhatsApp."
    >
      <h2>¿Cómo compro en la tienda?</h2>
      <p>
        Sumá productos al carrito, ingresá a <em>Ir al checkout</em> y completá tus datos de contacto y
        entrega. Al finalizar se registra el pedido como pendiente de confirmación y se abre WhatsApp con
        el resumen para que nos envíes el mensaje y coordinemos el pago y el envío.
      </p>

      <h2>¿Qué formas de pago aceptan?</h2>
      <ul>
        <li>
          <strong>Transferencia bancaria:</strong> tiene un 15% de descuento adicional sobre el total.
        </li>
        <li>
          <strong>Efectivo:</strong> coordinamos el pago al recibir el pedido o en el retiro en local.
        </li>
      </ul>
      <p>Te pasamos los datos bancarios por WhatsApp cuando confirmamos tu pedido.</p>

      <h2>¿Cómo funcionan los cupones?</h2>
      <p>
        Si tenés un código de descuento, ingresalo en el checkout antes de finalizar. El descuento se aplica
        sobre el subtotal del carrito y se muestra en el desglose antes de confirmar.
      </p>

      <h2>¿Cuánto tarda el envío?</h2>
      <p>
        Preparamos los pedidos dentro de las 48 horas hábiles y el plazo final depende del destino y del
        operador logístico. Podés ver el costo, la bonificación por compra y las opciones en{' '}
        <a href="/envios-y-entregas">Envíos y entregas</a>.
      </p>

      <h2>¿Los productos son artesanales?</h2>
      <p>
        Sí. Cada pieza se trabaja en nuestro taller con calabazas seleccionadas, maderas nativas, cuero y
        alpaca. Por eso pueden existir variaciones mínimas de tono, veta o terminación entre una unidad y
        otra: son parte del carácter de lo hecho a mano.
      </p>

      <h2>¿Cómo cuido mi mate?</h2>
      <p>
        La primera vez, curá la calabaza con yerba usada y agua caliente siguiendo la guía que te enviamos.
        No lo laves con detergente ni lo dejes en remojo; después de cada uso, escurrí y secá la pieza en un
        lugar ventilado. Para el cuero, evitá el contacto prolongado con agua y aplicá una crema neutra
        cada tanto.
      </p>

      <h2>¿Puedo cambiar o devolver un producto?</h2>
      <p>
        Sí, siempre que esté en las condiciones indicadas en nuestra política de{' '}
        <a href="/cambios-y-devoluciones">cambios y devoluciones</a>. También podés leer los{' '}
        <a href="/terminos">términos y condiciones</a>.
      </p>
    </InfoPage>
  );
}
