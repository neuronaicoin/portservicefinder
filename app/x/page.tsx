import type { Metadata } from 'next';
import { XApp } from './XApp';
import { buildFeed, THEME_JS } from './feed';

// The app's inner views (/x?v=…) are not indexed; the indexable home page is "/".
export const metadata: Metadata = { title: { absolute: 'PortServiceFinder' }, robots: { index: false, follow: false } };
export const revalidate = 600;

export default async function XPreview() {
  const f = await buildFeed();
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: THEME_JS }} />
      <XApp items={f.items} providers={f.providers} trending={f.trending} listed={f.listed} joined={f.joined} />
    </>
  );
}
