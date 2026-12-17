import type { Metadata } from 'next';
import InfoPage from '@/features/layout/components/InfoPage';

export const metadata: Metadata = {
  title: 'Política de Privacidad • Origen Mates',
  description: 'Qué datos personales recopilamos en Origen Mates, para qué los usamos y cómo los protegemos.',
};

export default function PrivacidadPage() {
  return (
    <InfoPage
      eyebrow="Legales"
      title="Política de Privacidad"
      intro="Cuidamos tus datos personales y los usamos únicamente para gestionar tu pedido, la atención posventa y las comunicaciones que hayas aceptado recibir."
      updatedAt="diciembre de 2026"
    >
      <h2>Qué datos recopilamos</h2>
      <ul>
        <li>
          <strong>Datos de compra:</strong> nombre, teléfono, dirección de entrega y, si lo ingresás,
          correo electrónico y notas del pedido.
        </li>
        <li>
          <strong>Datos del pedido:</strong> productos seleccionados, cantidades, modalidad de entrega,
          medio de pago elegido, cupón aplicado y totales.
        </li>
        <li>
          <strong>Newsletter:</strong> el correo electrónico que nos proporcionás al suscribirte.
        </li>
        <li>
          <strong>Datos técnicos mínimos</strong> necesarios para operar y resguardar el sitio (por
          ejemplo, registros de seguridad).
        </li>
      </ul>
      <p>No solicitamos ni almacenamos datos de tarjetas de crédito: los medios de pago se coordinan por WhatsApp.</p>

      <h2>Para qué los usamos</h2>
      <ul>
        <li>Registrar, confirmar, preparar y despachar tu pedido.</li>
        <li>Contactarte por WhatsApp sobre el estado de la orden y la coordinación de entrega y pago.</li>
        <li>Atender consultas, cambios, devoluciones o reclamos.</li>
        <li>Enviar novedades y promociones si te suscribiste al newsletter (podés solicitar la baja en cualquier momento).</li>
        <li>Cumplir obligaciones legales, contables y fiscales.</li>
      </ul>

      <h2>Con quién compartimos los datos</h2>
      <p>
        Solo compartimos la información estrictamente necesaria con proveedores que nos ayudan a operar:
        alojamiento del sitio y base de datos, servicios de mensajería y el operador logístico encargado de
        la entrega. No vendemos tus datos personales a terceros.
      </p>
      <p>
        La tienda utiliza, por ejemplo, servicios de infraestructura de bases de datos y almacenamiento
        en la nube, y el canal de WhatsApp cuando elegís finalizar tu pedido por ese medio.
      </p>

      <h2>Cuánto tiempo conservamos los datos</h2>
      <p>
        Conservamos la información de pedidos durante el tiempo necesario para cumplir con obligaciones
        comerciales, legales y fiscales. Los datos del newsletter se mantienen hasta que solicites la baja.
      </p>

      <h2>Seguridad</h2>
      <p>
        Aplicamos medidas técnicas y organizativas razonables para proteger tu información, incluyendo
        acceso restringido a la base de datos y políticas de seguridad a nivel de fila. Ningún sistema es
        infalible, por lo que también te recomendamos no compartir datos sensibles por canales públicos.
      </p>

      <h2>Tus derechos</h2>
      <p>
        De acuerdo con la Ley N° 25.326 de Protección de los Datos Personales, podés solicitar el acceso,
        rectificación, actualización o supresión de tus datos escribiendo a{' '}
        <a href="mailto:hola@origenmates.com">hola@origenmates.com</a>. También podés presentar una
        denuncia ante la Agencia de Acceso a la Información Pública.
      </p>

      <h2>Cambios en esta política</h2>
      <p>
        Podemos actualizar esta política para reflejar mejoras operativas o cambios normativos. Publicaremos
        siempre la versión vigente en esta página con su fecha de actualización.
      </p>
    </InfoPage>
  );
}
