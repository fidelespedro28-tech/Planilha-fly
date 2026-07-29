import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'http://localhost:3000';

  return [
    { url: `${baseUrl}/`, lastModified: new Date() },
    { url: `${baseUrl}/notas`, lastModified: new Date() },
    { url: `${baseUrl}/agenda`, lastModified: new Date() },
    { url: `${baseUrl}/financeiro`, lastModified: new Date() },
    { url: `${baseUrl}/reunioes`, lastModified: new Date() },
    { url: `${baseUrl}/rotinas`, lastModified: new Date() },
    { url: `${baseUrl}/trash`, lastModified: new Date() }
  ];
}
