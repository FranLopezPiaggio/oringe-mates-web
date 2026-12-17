export default function AnnouncementBar() {
  return (
    <aside className="w-full bg-brand-olive text-cream">
      <p className="mx-auto max-w-[1380px] px-4 py-2 text-center text-[11px] font-sans font-semibold uppercase tracking-widest">
        <span>15% DE DESCUENTO ADICIONAL ABONANDO POR TRANSFERENCIA</span>
        <span aria-hidden="true" className="mx-3 opacity-40">
          |
        </span>
        <span className="hidden sm:inline">ENVÍOS A TODO EL PAÍS</span>
      </p>
    </aside>
  );
}
