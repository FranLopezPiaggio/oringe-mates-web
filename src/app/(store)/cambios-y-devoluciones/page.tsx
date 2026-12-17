import type { Metadata } from 'next';
import InfoPage from '@/features/layout/components/InfoPage';

export const metadata: Metadata = {
  title: 'Cambios y Devoluciones • Origen Mates',
  description: 'Condiciones y proceso para cambios, devoluciones y botón de arrepentimiento en Origen Mates.',
};

export default function CambiosYDevolucionesPage() {
  return (
    <InfoPage
      eyebrow="Legales"
      title="Cambios y Devoluciones"
      intro="Queremos que disfrutes tu pieza. Si algo no salió como esperabas, te explicamos cómo gestionar un cambio, una devolución o ejercer tu derecho de arrepentimiento."
      updatedAt="diciembre de 2026"
    >
      <h2>Plazo para solicitar un cambio</h2>
      <p>
        Podés solicitar un cambio dentro de los <strong>10 días corridos</strong> posteriores a la recepción
        del pedido, siempre que el producto se encuentre sin uso, limpio, completo y en su embalaje original.
      </p>

      <h2>Botón de arrepentimiento</h2>
      <p>
        Conforme a la Ley N° 24.240, tenés derecho a revocar la compra dentro de los <strong>10 días
        corridos</strong> desde la recepción del producto, sin costo alguno ni justificación. Podés ejercerlo
        escribiéndonos por WhatsApp o a <a href="mailto:hola@origenmates.com">hola@origenmates.com</a> con tu
        número de pedido, o mediante el{' '}
        <a
          href="https://www.argentina.gob.ar/produccion/defensadelconsumidor/boton-de-arrepentimiento"
          target="_blank"
          rel="noopener noreferrer"
        >
          Botón de arrepentimiento
        </a>{' '}
        oficial. En ese caso te reintegramos el importe abonado por el mismo medio de pago dentro de los
        plazos legales.
      </p>

      <h2>Productos con defecto o error de preparación</h2>
      <p>
        Si tu pedido llegó dañado o no coincide con lo solicitado, avisanos dentro de las 48 horas de
        recibido con fotos del producto y del embalaje. Lo reponemos o te devolvemos el importe completo,
        incluidos los costos de envío, sin cargo para vos.
      </p>

      <h2>Cómo iniciar el proceso</h2>
      <ol className="list-decimal pl-5 space-y-1">
        <li>Escribinos por WhatsApp o a hola@origenmates.com con tu número de pedido.</li>
        <li>Contanos el motivo del cambio o devolución y, si corresponde, adjuntá fotos.</li>
        <li>Te indicamos la dirección y forma de envío del producto.</li>
        <li>
          Revisamos el producto al recibirlo y coordinamos el envío del reemplazo o el reintegro.
        </li>
      </ol>

      <h2>Costos de envío en cambios</h2>
      <p>
        En cambios por preferencia personal, el costo del envío por devolución queda a cargo del cliente; el
        envío del nuevo producto lo bonificamos nosotros. Si el motivo es un error o defecto nuestro, ambos
        envíos corren por nuestra cuenta.
      </p>

      <h2>Exclusiones razonables</h2>
      <p>
        Por razones de higiene, no aceptamos devoluciones de productos usados o de yerbas y productos
        alimenticios abiertos, salvo que presenten un defecto de origen. Las piezas personalizadas o con
        grabado a pedido no tienen cambio por preferencia, aunque sí mantienen la garantía por defectos.
      </p>

      <h2>Más información</h2>
      <p>
        También podés consultar los <a href="/terminos">términos y condiciones</a>, la{' '}
        <a href="/privacidad">política de privacidad</a> o ingresar al portal de{' '}
        <a
          href="https://www.argentina.gob.ar/produccion/defensadelconsumidor/formulario"
          target="_blank"
          rel="noopener noreferrer"
        >
          Defensa del Consumidor
        </a>
        .
      </p>
    </InfoPage>
  );
}
