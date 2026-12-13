import { MetadataRoute } from 'next';
import { createClient } from '@/lib/supabase/server';

interface ProductSitemapRow {
  id: string | number;
  category?: string | null;
  updated_at?: string | null;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://srinivasa-computers.com';
  const supabase = await createClient();
  
  // Base static routes
  const routes = [
    '',
    '/about',
    '/contact',
    '/services',
    '/gaming',
    '/products',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  // Fetch all active products
  const { data: products } = await supabase
    .from('products')
    .select('id, category, updated_at');
    // Using simple select since 'status' might not exist in this db schema or might be unpopulated

  const productRoutes = ((products || []) as ProductSitemapRow[]).map((product) => {
    return {
      url: `${baseUrl}/products/${product.id}`,
      lastModified: new Date(product.updated_at || new Date()),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    };
  });

  return [...routes, ...productRoutes];
}