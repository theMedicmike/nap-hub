import type { MetadataRoute } from "next";
import { supabaseAdmin } from "@/lib/supabase";
import { DOCS, isDraft } from "@/lib/canon";
import { CHAPTERS } from "@/lib/traditions";
import { NAV_GROUPS, LEGAL } from "@/lib/site-map";

export const dynamic = "force-dynamic"; // always built from the live database

const BASE = "https://napstandard.org";

// Listed: the public pages, the founding documents (not drafts under revision), the traditions,
// and every database record that carries graded evidence. The ~15,000 traditional-record-only
// stubs stay reachable by people but are not listed, so search engines judge the site on its
// graded work rather than on thin pages.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const fixed = ["/", "/shape", "/ask", "/report", "/traditions", "/framework", "/glossary"]
    .concat(NAV_GROUPS.flatMap((g) => g.items.map((i) => i.href).filter((h): h is string => Boolean(h))))
    .concat(LEGAL.map((i) => i.href).filter((h): h is string => Boolean(h)));
  const pages = Array.from(new Set(fixed)).filter((h) => !h.includes("#") && h !== "/glossary");
  const out: MetadataRoute.Sitemap = pages.map((p) => ({ url: BASE + p, lastModified: now }));
  for (const d of DOCS) if (!isDraft(d)) out.push({ url: `${BASE}/framework/${d.slug}`, lastModified: now });
  for (const c of CHAPTERS) out.push({ url: `${BASE}/traditions/${c.slug}`, lastModified: now });

  const sb = supabaseAdmin();
  if (sb) {
    const { data: links } = await sb.from("atlas_links").select("from_entity,to_entity").not("scientific_tier", "is", null);
    const ids = Array.from(new Set((links ?? []).flatMap((l) => [l.from_entity, l.to_entity])));
    for (let i = 0; i < ids.length; i += 200) {
      const { data: ents } = await sb.from("atlas_entities").select("slug").in("id", ids.slice(i, i + 200));
      for (const e of ents ?? []) if (e.slug) out.push({ url: `${BASE}/ingredient/${e.slug}`, lastModified: now });
    }
  }
  return out;
}
