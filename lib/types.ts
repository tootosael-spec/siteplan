export type SiteType = "store" | "company" | "restaurant" | "personal";
export type SiteFeature = "image" | "text" | "video" | "whatsapp" | "form" | "map" | "store" | "note";
export type SitePage = { id: string; title: string; x: number; y: number; features: SiteFeature[]; note?: string };
export type SiteConnection = { id: string; from: string; to: string };
export type SitemapData = { pages: SitePage[]; connections: SiteConnection[] };
export type SitePlan = { id: string; client_name: string; project_name: string; site_type: SiteType; sitemap_data: SitemapData; image_url?: string | null; reviewed: boolean; created_at: string };