import { getCollection } from 'astro:content';
export async function GET() {
  const groups = [
    { name: 'projects', prefix: '/projects/' },
    { name: 'research', prefix: '/research/' },
    { name: 'experience', prefix: '/experience/' },
    { name: 'sections', prefix: '/' },
  ] as const;
  const results = await Promise.all(groups.map(async (group) => {
    const entries = await getCollection(group.name);
    return entries.map((entry) => ({ title: entry.data.title, description: entry.data.description, tags: entry.data.tags, url: `${group.prefix}${entry.id}/`, text: (entry.body || '').replace(/[`#*_[\]()>]/g, ' ').replace(/\s+/g, ' ').slice(0, 12000) }));
  }));
  return new Response(JSON.stringify(results.flat()), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
