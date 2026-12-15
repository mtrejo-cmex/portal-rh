export function getIconoExtension(ext = "") {
  const extension = (ext || "").toUpperCase().replace(".", "");
  if (extension === "PDF") {
    return { icon: "bi-file-earmark-pdf-fill", color: "text-danger" };
  }
  if (["DOC", "DOCX"].includes(extension)) {
    return { icon: "bi-file-earmark-word-fill", color: "text-primary" };
  }
  if (["XLS", "XLSX", "CSV"].includes(extension)) {
    return { icon: "bi-file-earmark-excel-fill", color: "text-success" };
  }
  if (["PPT", "PPTX"].includes(extension)) {
    return { icon: "bi-file-earmark-ppt-fill", color: "text-warning" };
  }
  if (["ZIP", "RAR"].includes(extension)) {
    return { icon: "bi-file-earmark-zip-fill", color: "text-secondary" };
  }
  return { icon: "bi-file-earmark-arrow-down-fill", color: "text-info" };
}

export function formatBytes(bytes) {
  if (!bytes || bytes === 0) return null;
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}
