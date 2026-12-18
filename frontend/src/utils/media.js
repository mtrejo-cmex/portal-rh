export function resolveUploadUrl(url, { cacheBust = false } = {}) {
  if (!url) return "";

  const isExternal = url.startsWith("http://") || url.startsWith("https://");
  const isUploadPath = url.includes("/uploads/");

  if (isExternal && !isUploadPath) {
    return url;
  }

  const cleanName = url.includes("/")
    ? url.split("/").pop().split("?")[0]
    : url;

  const base = `/uploads/${cleanName}`;
  return cacheBust ? `${base}?t=${Date.now()}` : base;
}
