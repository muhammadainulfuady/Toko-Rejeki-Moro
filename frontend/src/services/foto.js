export function fotoUrl(foto) {
  if (!foto) return null;
  if (foto.startsWith("http") || foto.startsWith("/")) return foto;
  if (foto.startsWith("uploads/")) return `/${foto}`;
  return `/uploads/barang/${foto}`;
}