import { Banknote, CreditCard, Package } from 'lucide-react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="w-full bg-brand-brown text-cream border-t border-brand-brown" id="footer">
      <div className="max-w-[1380px] mx-auto px-margin md:px-margin-desktop py-space-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-desktop">
          {/* Columna 1: Logo & Redes */}
          <div className="space-y-4">
            <span className="font-serif text-xl uppercase text-cream block">
              ORIGEN MATES
            </span>
            <p className="font-sans text-[13px] text-cream/70 leading-relaxed">
              Mates y accesorios, tradicion en el dia a dia.
            </p>
            <div className="flex items-center gap-4 pt-2 text-on-surface-variant">
            </div>
          </div>

          {/* Columna 2: Navegación & FAQ */}
          <div className="space-y-3">
            <h3 className="font-label-uppercase text-label-uppercase text-primary uppercase tracking-widest font-semibold mb-2">
              Navegación &amp; FAQ
            </h3>
            <ul className="space-y-2">
              <li>
                <Link href="/envios-y-entregas" className="font-body-sm text-on-surface-variant hover:text-primary transition-colors">
                  Envíos y Entregas
                </Link>
              </li>
              <li>
                <Link href="/faq" className="font-body-sm text-on-surface-variant hover:text-primary transition-colors">
                  Preguntas Frecuentes
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna 3: Legales */}
          <div className="space-y-3">
            <h3 className="font-label-uppercase text-label-uppercase text-primary uppercase tracking-widest font-semibold mb-2">
              Legales &amp; Transparencia
            </h3>
            <ul className="space-y-2">
              <li>
                <Link href="/terminos" className="font-body-sm text-on-surface-variant hover:text-primary transition-colors">
                  Términos &amp; Condiciones
                </Link>
              </li>
              <li>
                <Link href="/privacidad" className="font-body-sm text-on-surface-variant hover:text-primary transition-colors">
                  Políticas de Privacidad
                </Link>
              </li>
              <li>
                <Link href="/cambios-y-devoluciones" className="font-body-sm text-on-surface-variant hover:text-primary transition-colors">
                  Cambios y Devoluciones
                </Link>
              </li>
              <li>
                <a
                  href="https://www.argentina.gob.ar/produccion/defensadelconsumidor/formulario"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-body-sm text-on-surface-variant hover:text-primary transition-colors"
                >
                  Defensa del Consumidor
                </a>
              </li>
              <li>
                <a
                  href="https://www.argentina.gob.ar/produccion/defensadelconsumidor/boton-de-arrepentimiento"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-body-sm text-on-surface-variant hover:text-primary transition-colors"
                >
                  Botón de arrepentimiento
                </a>
              </li>
            </ul>
          </div>

          {/* Columna 4: Contacto & Showroom */}
          <div className="space-y-3">
            <h3 className="font-label-uppercase text-label-uppercase text-primary uppercase tracking-widest font-semibold mb-2">
              Contacto &amp; Showroom
            </h3>
            <p className="font-body-sm text-on-surface-variant">
              Posadas<br />
              Misiones, Argentina
            </p>
            <p className="font-body-sm text-on-surface-variant">
              Miércoles a Sábados: 11:00 a 19:00 hs
            </p>
            <div className="pt-2 space-y-1 font-body-sm">
              <p>
                <a href="tel:+5493765402968" className="text-primary hover:underline">
                  +54 9 376 540-2968
                </a>
              </p>
              <p>
                <a href="mailto:hola@origenmates.com" className="text-primary hover:underline">
                  hola@origenmates.com
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Barra inferior de copyright y sellos */}
        <div className="mt-12 pt-6 border-t border-outline-variant flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-body-sm text-[12px] text-outline text-center md:text-left">
            © 2026 Origen Mates. Todos los derechos reservados.
          </p>
          <div className="flex items-center gap-6">
            <span className="font-label-uppercase text-[10px] text-outline tracking-wider uppercase">
              Pago Seguro SSL
            </span>
            <div className="flex items-center gap-3 text-outline">
              <span className="text-xl" title="Tarjetas de crédito y débito">
                <CreditCard/>
              </span>
              <span className="text-xl" title="Pagos bancarios">
                <Banknote/>
              </span>
              <span className="text-xl" title="Embalaje seguro y sustentable">
                <Package/>
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}