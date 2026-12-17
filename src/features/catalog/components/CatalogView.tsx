'use client';

import { useMemo, useState } from 'react';
import ProductCard, { type Product } from '@/features/catalog/components/ProductCard';
import { CATALOG_PRODUCTS } from '@/features/catalog/data/catalog';
import { SlidersHorizontal, ChevronLeft, ChevronRight, X, Search } from 'lucide-react';

export interface CatalogViewProduct extends Product {
  numericPrice: number;
  slug?: string;
  stock?: number;
}

export interface CatalogCategoryOption {
  slug: string;
  name: string;
}

interface CatalogViewProps {
  products?: CatalogViewProduct[];
  categories?: CatalogCategoryOption[];
  initialQuery?: string;
  initialCategory?: string;
}

const ITEMS_PER_PAGE = 4;

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function defaultProducts(): CatalogViewProduct[] {
  return CATALOG_PRODUCTS.map((product) => ({
    ...product,
    slug: slugify(product.title),
    stock: 10,
  }));
}

function defaultCategories(products: CatalogViewProduct[]): CatalogCategoryOption[] {
  const seen = new Set<string>();
  const options: CatalogCategoryOption[] = [{ slug: 'todas', name: 'Todas' }];
  for (const product of products) {
    const slug = slugify(product.category);
    if (!seen.has(slug)) {
      seen.add(slug);
      options.push({ slug, name: product.category });
    }
  }
  return options;
}

export default function CatalogView({
  products: productsProp,
  categories: categoriesProp,
  initialQuery = '',
  initialCategory = 'todas',
}: CatalogViewProps) {
  const products = useMemo(() => productsProp ?? defaultProducts(), [productsProp]);
  const categoryOptions = useMemo(() => {
    const raw = categoriesProp
      ? [{ slug: 'todas', name: 'Todas' }, ...categoriesProp]
      : defaultCategories(products);
    const unique = new Map(raw.map((option) => [option.slug, option]));
    return [...unique.values()];
  }, [categoriesProp, products]);

  const maxAvailablePrice = useMemo(
    () => Math.max(1000, ...products.map((product) => product.numericPrice)),
    [products],
  );

  const initialCategorySlug = categoryOptions.some((option) => option.slug === initialCategory)
    ? initialCategory
    : 'todas';

  const [selectedCategory, setSelectedCategory] = useState(initialCategorySlug);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sortOrder, setSortOrder] = useState<'featured' | 'asc' | 'desc'>('featured');
  const [maxPrice, setMaxPrice] = useState(maxAvailablePrice);
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const activeCategory = categoryOptions.find((option) => option.slug === selectedCategory);

    const result = products.filter((product) => {
      const matchCategory =
        selectedCategory === 'todas' ||
        (activeCategory ? product.category === activeCategory.name : true) ||
        slugify(product.category) === selectedCategory;
      const matchPrice = product.numericPrice <= maxPrice;
      const matchQuery =
        query.length === 0 ||
        `${product.title} ${product.description} ${product.category}`
          .toLowerCase()
          .includes(query);
      return matchCategory && matchPrice && matchQuery;
    });

    if (sortOrder === 'asc') {
      result.sort((a, b) => a.numericPrice - b.numericPrice);
    } else if (sortOrder === 'desc') {
      result.sort((a, b) => b.numericPrice - a.numericPrice);
    }

    return result;
  }, [products, categoryOptions, selectedCategory, maxPrice, searchQuery, sortOrder]);

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE) || 1;
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE,
  );

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
    setCurrentPage(1);
  };

  const handlePriceChange = (value: number) => {
    setMaxPrice(value);
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setSelectedCategory('todas');
    setSearchQuery('');
    setMaxPrice(maxAvailablePrice);
    setSortOrder('featured');
    setCurrentPage(1);
  };

  const isFiltered =
    selectedCategory !== 'todas' ||
    searchQuery.trim().length > 0 ||
    maxPrice < maxAvailablePrice;

  return (
    <div className="w-full max-w-[1380px] mx-auto px-margin md:px-margin-desktop py-space-xl mb-20">
      <div className="border-b border-outline-variant pb-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="font-label-uppercase text-secondary tracking-[0.2em] uppercase block mb-2">
            Catálogo
          </span>
          <h1 className="font-serif text-3xl md:text-5xl text-primary">
            Colección de Piezas
          </h1>
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          <button
            onClick={() => setIsMobileFiltersOpen(true)}
            className="lg:hidden flex items-center gap-2 px-4 py-2 border border-outline-variant text-on-surface font-label-uppercase text-xs uppercase"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filtros
          </button>

          <div className="flex items-center gap-2">
            <span className="font-label-uppercase text-on-surface-variant text-[11px] uppercase tracking-wider hidden sm:inline">
              Ordenar:
            </span>
            <select
              value={sortOrder}
              onChange={(e) => {
                setSortOrder(e.target.value as 'featured' | 'asc' | 'desc');
                setCurrentPage(1);
              }}
              className="bg-surface border border-outline-variant px-3 py-2 text-body-sm text-on-surface font-body-sm focus:outline-none focus:border-primary"
            >
              <option value="featured">Destacados</option>
              <option value="asc">Precio: Menor a Mayor</option>
              <option value="desc">Precio: Mayor a Menor</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-desktop items-start">
        <aside className="hidden lg:block lg:col-span-3 border border-outline-variant bg-surface p-6 space-y-8 sticky top-28">
          <div>
            <label htmlFor="catalog-search" className="font-label-uppercase text-primary text-xs uppercase tracking-widest font-semibold pb-3 border-b border-outline-variant mb-4 flex items-center gap-2">
              <Search className="w-3.5 h-3.5" /> Buscar
            </label>
            <input
              id="catalog-search"
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Ej: mate imperial"
              className="w-full bg-bg-warm border border-border-warm px-3 py-2 font-sans text-sm text-brand-brown focus:border-brand-olive focus:outline-none"
            />
          </div>

          <div>
            <h3 className="font-label-uppercase text-primary text-xs uppercase tracking-widest font-semibold pb-3 border-b border-outline-variant mb-4">
              Categorías
            </h3>
            <ul className="space-y-2">
              {categoryOptions.map((cat) => (
                <li key={cat.slug}>
                  <button
                    onClick={() => handleCategoryChange(cat.slug)}
                    className={`w-full text-left font-body-sm transition-colors py-1 cursor-pointer ${
                      selectedCategory === cat.slug
                        ? 'text-primary font-semibold'
                        : 'text-on-surface-variant hover:text-primary'
                    }`}
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-label-uppercase text-primary text-xs uppercase tracking-widest font-semibold pb-3 border-b border-outline-variant mb-4">
              Precio Máximo
            </h3>
            <input
              type="range"
              min={0}
              max={maxAvailablePrice}
              step={500}
              value={maxPrice}
              onChange={(e) => handlePriceChange(Number(e.target.value))}
              className="w-full accent-primary cursor-pointer"
            />
            <div className="flex justify-between items-center text-body-sm text-on-surface-variant mt-2 font-medium">
              <span>$0</span>
              <span className="text-primary font-semibold">${maxPrice.toLocaleString('es-AR')}</span>
            </div>
          </div>

          {isFiltered && (
            <button
              onClick={resetFilters}
              className="w-full px-4 py-2 border border-outline-variant text-body-sm text-on-surface-variant hover:border-primary hover:text-primary transition-colors"
            >
              Limpiar filtros
            </button>
          )}
        </aside>

        {isMobileFiltersOpen && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex justify-end lg:hidden">
            <div className="w-[85%] max-w-xs bg-surface h-full p-6 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-outline-variant">
                  <h3 className="font-label-uppercase text-primary text-xs uppercase tracking-widest font-semibold">
                    Filtros
                  </h3>
                  <button
                    onClick={() => setIsMobileFiltersOpen(false)}
                    aria-label="Cerrar filtros"
                    className="p-1 text-on-surface-variant"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div>
                  <label htmlFor="catalog-search-mobile" className="font-label-uppercase text-on-surface-variant text-[11px] uppercase tracking-wider mb-2 block">
                    Buscar
                  </label>
                  <input
                    id="catalog-search-mobile"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    placeholder="Ej: mate imperial"
                    className="w-full bg-bg-warm border border-border-warm px-3 py-2 font-sans text-sm text-brand-brown focus:border-brand-olive focus:outline-none"
                  />
                </div>

                <div>
                  <h4 className="font-label-uppercase text-on-surface-variant text-[11px] uppercase tracking-wider mb-3">
                    Categorías
                  </h4>
                  <div className="flex flex-col gap-2">
                    {categoryOptions.map((cat) => (
                      <button
                        key={cat.slug}
                        onClick={() => {
                          handleCategoryChange(cat.slug);
                          setIsMobileFiltersOpen(false);
                        }}
                        className={`text-left text-body-sm py-1.5 ${
                          selectedCategory === cat.slug
                            ? 'text-primary font-semibold'
                            : 'text-on-surface-variant'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-label-uppercase text-on-surface-variant text-[11px] uppercase tracking-wider mb-2">
                    Precio Máximo: ${maxPrice.toLocaleString('es-AR')}
                  </h4>
                  <input
                    type="range"
                    min={0}
                    max={maxAvailablePrice}
                    step={500}
                    value={maxPrice}
                    onChange={(e) => handlePriceChange(Number(e.target.value))}
                    className="w-full accent-primary"
                  />
                </div>
              </div>

              <button
                onClick={() => setIsMobileFiltersOpen(false)}
                className="w-full py-3 bg-primary text-on-primary font-label-uppercase text-xs tracking-widest uppercase mt-6"
              >
                Ver {filteredProducts.length} resultados
              </button>
            </div>
          </div>
        )}

        <section className="lg:col-span-9 flex flex-col justify-between min-h-[600px]">
          {paginatedProducts.length > 0 ? (
            <div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 xl:grid-cols-4 gap-gutter">
                {paginatedProducts.map((prod) => (
                  <ProductCard key={prod.id} product={prod} />
                ))}
              </div>

              <div className="mt-12 pt-6 border-t border-outline-variant flex items-center justify-between">
                <button
                  onClick={() => setCurrentPage(Math.max(safePage - 1, 1))}
                  disabled={safePage === 1}
                  className="flex items-center gap-1.5 px-3 py-2 border border-outline-variant text-body-sm text-on-surface disabled:opacity-30 disabled:cursor-not-allowed hover:border-primary transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span className="hidden sm:inline font-label-uppercase text-[11px] uppercase">Anterior</span>
                </button>

                <div className="flex items-center gap-1.5 font-label-uppercase text-xs text-on-surface-variant">
                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const pageNum = idx + 1;
                    const isActive = pageNum === safePage;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-8 h-8 flex items-center justify-center border transition-all ${
                          isActive
                            ? 'bg-primary text-on-primary border-primary font-semibold'
                            : 'border-outline-variant text-on-surface-variant hover:border-outline'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => setCurrentPage(Math.min(safePage + 1, totalPages))}
                  disabled={safePage === totalPages}
                  className="flex items-center gap-1.5 px-3 py-2 border border-outline-variant text-body-sm text-on-surface disabled:opacity-30 disabled:cursor-not-allowed hover:border-primary transition-colors"
                >
                  <span className="hidden sm:inline font-label-uppercase text-[11px] uppercase">Siguiente</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center border border-dashed border-outline-variant bg-surface-container-low my-auto">
              <p className="font-title-editorial text-body-lg text-primary mb-2">
                No encontramos piezas con los filtros aplicados.
              </p>
              <button
                onClick={resetFilters}
                className="mt-4 px-6 py-2.5 bg-primary text-on-primary font-label-uppercase text-xs uppercase tracking-wider"
              >
                Limpiar Filtros
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
