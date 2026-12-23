
import { createClient } from "@/lib/supabase/client";

export async function cleanupOldPhotos() {
  const supabase = createClient();

  // Foto yang tanggal checklist-nya lebih dari 1 hari
  const limitDate = new Date();
  limitDate.setDate(limitDate.getDate() - 5);

  const { data, error } = await supabase
    .from("security_check_details")
    .select(`
      id,
      foto_url,
      security_checks!inner(
        tanggal
      )
    `)
    .not("foto_url", "is", null);

  if (error) {
    throw error;
  }

  const expiredPhotos = (data || []).filter((item: any) => {
    const checkDate = new Date(item.security_checks.tanggal);

    return (
      checkDate < limitDate &&
      !!item.foto_url
    );
  });

  let deletedCount = 0;
  let failedCount = 0;

  for (const item of expiredPhotos) {
    try {
      // Ambil path file dari URL Storage
      const url = new URL(item.foto_url);
      const marker = "/security_photos/";
      const index = url.pathname.indexOf(marker);

      if (index === -1) {
        console.error(
          "URL foto tidak dikenali:",
          item.id,
          item.foto_url
        );
        failedCount++;
        continue;
      }

      const filePath = decodeURIComponent(
        url.pathname.substring(index + marker.length)
      );

      if (!filePath) {
        failedCount++;
        continue;
      }

      // Hapus foto dari Storage
      const { error: storageError } = await supabase.storage
        .from("security_photos")
        .remove([filePath]);

      if (storageError) {
        console.error(
          "Gagal menghapus foto Storage:",
          item.id,
          storageError
        );

        failedCount++;
        continue;
      }

      // Hanya kosongkan URL jika penghapusan Storage berhasil
      const { error: dbError } = await supabase
        .from("security_check_details")
        .update({ foto_url: null })
        .eq("id", item.id);

      if (dbError) {
        console.error(
          "Foto terhapus tetapi URL gagal diperbarui:",
          item.id,
          dbError
        );

        failedCount++;
        continue;
      }

      deletedCount++;

    } catch (err) {
      console.error(
        "Kesalahan cleanup foto:",
        item.id,
        err
      );

      failedCount++;
    }
  }

  console.log("Security Photo Cleanup:", {
    totalExpired: expiredPhotos.length,
    deleted: deletedCount,
    failed: failedCount,
  });
}
