import type { Metadata } from 'next';
import InfoPage from '@/features/layout/components/InfoPage';

export const metadata: Metadata = {
  title: 'Términos y Condiciones • Origen Mates',
  description: 'Condiciones generales para comprar productos en la tienda online de Origen Mates.',
};

export default function TerminosPage() {
  return (
    <InfoPage
      eyebrow="Legales"
      title="Términos y Condiciones"
      intro="Estos términos regulan el uso de la tienda online de Origen Mates y la compra de nuestros productos. Al finalizar un pedido, aceptás las condiciones descritas a continuación."
      updatedAt="diciembre de 2026"
    >
      <h2>Identidad del vendedor</h2>
      <p>
        <strong>Origen Mates</strong> opera esta tienda online desde Posadas, Misiones, Argentina. Para
        consultas podés escribir a <a href="mailto:hola@origenmates.com">hola@origenmates.com</a> o
        comunicarte por WhatsApp al número publicado en el sitio.
      </p>

      <h2>Productos y precios</h2>
      <ul>
        <li>Todos los precios están expresados en pesos argentinos (ARS) e incluyen impuestos.</li>
        <li>
          Las piezas son artesanales y pueden presentar variaciones mínimas de tono, veta o terminación
          respecto de las fotografías de referencia.
        </li>
        <li>
          Los pedidos quedan registrados como <strong>pendientes de confirmación</strong> hasta que se
          acuerde el pago por WhatsApp. Solo se consideran confirmados y cobrados los pedidos que hayamos
          verificados como pagados.
        </li>
        <li>
          El stock se reserva de forma temporal por 24 horas mientras se confirma el pedido. Si la reserva
          vence sin confirmación, el pedido se cancela automáticamente.
        </li>
      </ul>

      <h2>Proceso de compra y pago</h2>
      <p>
        El cliente arma su carrito, completa el formulario de checkout y al finalizar se abre WhatsApp con
        el resumen del pedido. La operación se perfecciona cuando ambas partes confirman por ese canal el
        stock, el costo de envío y el medio de pago acordado (transferencia bancaria o efectivo).
      </p>
      <p>
        Los descuentos vigentes (15% por transferencia bancaria, cupones promocionales y envío bonificado) se
        calculan automáticamente y se muestran en el desglose del checkout antes de confirmar.
      </p>

      <h2>Responsabilidad del cliente</h2>
      <ul>
        <li>Brindar datos de contacto y dirección de entrega correctos y actualizados.</li>
        <li>Revisar el resumen del pedido enviado por WhatsApp antes de efectuar el pago.</li>
        <li>Informar a la brevedad cualquier error o cambio en su pedido.</li>
      </ul>

      <h2>Propiedad intelectual</h2>
      <p>
        Los textos, fotografías, marcas y elementos gráficos de este sitio pertenecen a Origen Mates o se
        utilizan con autorización. No está permitido reproducirlos sin consentimiento previo.
      </p>

      <h2>Modificaciones y legislación aplicable</h2>
      <p>
        Podemos actualizar estos términos para reflejar cambios operativos o normativos; la versión vigente
        será siempre la publicada en esta página. Las relaciones se rigen por la legislación argentina,
        incluida la Ley N° 24.240 de Defensa del Consumidor y normas concordantes.
      </p>
      <p>
        Para reclamos o consultas sobre consumo podés ingresar al sitio de{' '}
        <a
          href="https://www.argentina.gob.ar/produccion/defensadelconsumidor/formulario"
          target="_blank"
          rel="noopener noreferrer"
        >
          Defensa del Consumidor
        </a>
        . También tenés disponible el{' '}
        <a
          href="https://www.argentina.gob.ar/produccion/defensadelconsumidor/boton-de-arrepentimiento"
          target="_blank"
          rel="noopener noreferrer"
        >
          Botón de arrepentimiento
        </a>
        .
      </p>

      <h2>Datos personales</h2>
      <p>
        El tratamiento de tu información se describe en nuestra <a href="/privacidad">política de privacidad</a>.
      </p>
    </InfoPage>
  );
}
