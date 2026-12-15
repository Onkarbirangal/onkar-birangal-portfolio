function updateDocumentSeo(params) {
  if (typeof document === "undefined") return;
  if (params.title) {
    document.title = params.title;
  }
  const upsertMeta = (attr, key, content) => {
    if (!content) return;
    let tag = document.querySelector(`meta[${attr}="${key}"]`);
    if (!tag) {
      tag = document.createElement("meta");
      tag.setAttribute(attr, key);
      document.head.appendChild(tag);
    }
    tag.setAttribute("content", content);
  };
  upsertMeta("name", "description", params.description);
  upsertMeta("property", "og:title", params.title);
  upsertMeta("property", "og:description", params.description);
  upsertMeta("name", "twitter:title", params.title);
  upsertMeta("name", "twitter:description", params.description);
  if (typeof window !== "undefined") {
    const pathValue = params.canonicalPath || window.location.pathname || "/";
    const canonicalUrl = `${window.location.origin}${pathValue}`;
    let link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      document.head.appendChild(link);
    }
    link.setAttribute("href", canonicalUrl);
    upsertMeta("property", "og:url", canonicalUrl);
  }
}
export {
  updateDocumentSeo
};
