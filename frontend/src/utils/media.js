export function resolveUploadUrl(url, { cacheBust = false } = {}) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;

  const cleanName = url.includes("/")
    ? url.split("/").pop().split("?")[0]
    : url;

  const base = `/uploads/${cleanName}`;
  return cacheBust ? `${base}?t=${Date.now()}` : base;
}
