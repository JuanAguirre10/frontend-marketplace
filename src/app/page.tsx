import Link from 'next/link';
import { Product, Category, ApiResponse } from '@/types/product';
import { cookies } from 'next/headers';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

async function getProducts(token: string): Promise<Product[]> {
  try {
    const res = await fetch(`${API_URL}/products`, {
      cache: 'no-store',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return [];
    const data: ApiResponse<Product[]> = await res.json();
    return data.success ? data.data : [];
  } catch (error) {
    return [];
  }
}

async function getCategories(token: string): Promise<Category[]> {
  try {
    const res = await fetch(`${API_URL}/categories`, {
      cache: 'no-store',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return [];
    const data: ApiResponse<Category[]> = await res.json();
    return data.success ? data.data : [];
  } catch (error) {
    return [];
  }
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: { categoria?: string };
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value || '';

  const [products, categories] = await Promise.all([
    getProducts(token),
    getCategories(token),
  ]);

  const categoriaId = searchParams.categoria
    ? parseInt(searchParams.categoria)
    : null;

  const filteredProducts = categoriaId
    ? products.filter((p) => p.CategoryId === categoriaId)
    : products;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Productos</h1>

      {/* Filtro por categorías */}
      <div className="flex gap-2 mb-8 flex-wrap">
        <Link
          href="/"
          className={`px-4 py-2 rounded-full text-sm border transition-colors ${
            !categoriaId
              ? 'bg-gray-900 text-white border-gray-900'
              : 'bg-white text-gray-600 border-gray-300 hover:border-gray-900'
          }`}
        >
          Todos
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/?categoria=${cat.id}`}
            className={`px-4 py-2 rounded-full text-sm border transition-colors ${
              categoriaId === cat.id
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-600 border-gray-300 hover:border-gray-900'
            }`}
          >
            {cat.nombre}
          </Link>
        ))}
      </div>

      {filteredProducts.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-500">No hay productos disponibles</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <Link
              key={product.id}
              href={`/products/${product.id}`}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow"
            >
              {product.imageUrl && (
                <img
                  src={product.imageUrl}
                  alt={product.nombre}
                  className="w-full h-48 object-cover rounded-md mb-4"
                />
              )}
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                {product.nombre}
              </h2>
              <p className="text-2xl font-bold text-gray-900 mb-3">
                S/ {product.precio}
              </p>
              {product.descripcion && (
                <p className="text-gray-600 text-sm line-clamp-2">
                  {product.descripcion}
                </p>
              )}
              {product.Category && (
                <span className="inline-block mt-3 px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                  {product.Category.nombre}
                </span>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}