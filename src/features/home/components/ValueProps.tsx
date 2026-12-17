import { Truck, CreditCard, Gift, Leaf } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface ValueProp {
  icon: LucideIcon;
  title: string;
  text: string;
}

const DEFAULT_PROPS: ValueProp[] = [
  { icon: Leaf, title: 'Piezas artesanales', text: 'Calidad de taller en cada detalle' },
  { icon: Truck, title: 'Envíos a todo el país', text: 'Despacho seguro y rastreable' },
  { icon: CreditCard, title: 'Pagos seguros', text: 'Múltiples medios de pago' },
  { icon: Gift, title: 'Ideal para regalar', text: 'Presentación lista para obsequio' },
];

export default function ValueProps({ items = DEFAULT_PROPS }: { items?: ValueProp[] }) {
  return (
    <section className="w-full bg-bg-warm border-b border-border-warm">
      <div className="max-w-[1380px] mx-auto px-4 md:px-16 py-10 grid grid-cols-2 lg:grid-cols-4 gap-8">
        {items.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-start gap-3">
            <Icon className="w-6 h-6 shrink-0 text-brand-olive" />
            <div>
              <p className="font-sans text-xs font-semibold uppercase tracking-widest text-brand-brown">{title}</p>
              <p className="font-sans text-[13px] leading-5 text-brand-brown/70">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
