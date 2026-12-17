import type { Metadata } from 'next';
import InfoPage from '@/features/layout/components/InfoPage';

export const metadata: Metadata = {
  title: 'Nuestra historia • Origen Mates',
  description: 'Conocé el origen de Origen Mates: oficio artesanal, materia noble y el ritual de compartir.',
};

export default function NosotrosPage() {
  return (
    <InfoPage
      eyebrow="Nuestra esencia"
      title="Creemos en la pausa y en la materia noble"
      intro="Origen Mates nació entre la tierra colorada y el rumor del taller, rescatando técnicas tradicionales de maderas nativas, calabazas cuidadas y el trabajo artesanal del cuero y el metal."
    >
      <p>
        Cada pieza celebra la imperfección orgánica y busca ser un puente entre la naturaleza del Litoral
        y tus momentos cotidianos. No producimos en serie: seleccionamos cada calabaza, torneamos cada
        madera y terminamos a mano cada virola para que el mate sea un compañero que mejora con el uso.
      </p>

      <h2>Materia noble</h2>
      <p>
        Trabajamos con calabazas de pared gruesa, maderas macizas curadas, alpaca y cuero vacuno legítimo.
        Respetamos los tiempos del material: el secado, el estacionamiento y el curado no se apuran, porque
        de ellos depende el sabor y la duración de cada pieza.
      </p>

      <h2>Oficio lento</h2>
      <p>
        Nuestro taller funciona a escala humana. Preferimos producir menos y cuidar cada terminación antes
        que multiplicar piezas sin identidad. Por eso cada mate puede presentar mínimas variaciones de
        veta, tono o talla: son la huella de lo hecho a mano.
      </p>

      <h2>El círculo que se comparte</h2>
      <p>
        El mate es, ante todo, un ritual compartido. Nos gusta pensar que cada pieza que sale del taller
        acompaña reuniones, viajes, mates de trabajo y sobremesas largas. Ese es nuestro origen y el motivo
        por el que seguimos haciendo lo que hacemos.
      </p>

      <p>
        <a href="/catalogo">Explorar nuestras piezas →</a>
      </p>
    </InfoPage>
  );
}
