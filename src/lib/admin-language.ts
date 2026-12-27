import type { I18nOptions } from "@payloadcms/translations";
import { id } from "@payloadcms/translations/languages/id";

// Indonesian-only admin UI. English browser preferences fall back to `id`
// because it is the only supported language.
export const adminI18n = {
  supportedLanguages: { id },
  fallbackLanguage: "id" as const,
  translations: {
    id: {
      ...id.translations,
      general: {
        ...id.translations.general,
        edit: "Ubah",
        editAll: "Ubah semua",
        editLabel: "Ubah {{label}}",
      },
      fields: {
        ...id.translations.fields,
        editLabelData: "Ubah data {{label}}",
        editLink: "Ubah Tautan",
        editRelationship: "Ubah Hubungan",
      },
      error: {
        ...id.translations.error,
        deletingFile: "Terjadi kesalahan saat menghapus berkas.",
        invalidFileType: "Jenis berkas tidak valid",
        invalidFileTypeValue: "Jenis berkas tidak valid: {{value}}",
        noFilesUploaded: "Tidak ada berkas yang diunggah.",
        problemUploadingFile: "Terjadi masalah saat mengunggah berkas.",
      },
      upload: {
        ...id.translations.upload,
        addFile: "Tambah berkas",
        addFiles: "Tambah berkas",
        dragAndDrop: "Seret dan lepas berkas",
        dragAndDropHere: "atau seret dan lepas berkas di sini",
        editImage: "Ubah Gambar",
        fileName: "Nama berkas",
        fileSize: "Ukuran berkas",
        filesToUpload: "Berkas untuk diunggah",
        fileToUpload: "Berkas untuk diunggah",
        noFile: "Tidak ada berkas",
        selectFile: "Pilih berkas",
      },
      dashboard: {
        ...id.translations.dashboard,
        discardMessage:
          "Anda memiliki perubahan yang belum disimpan pada tata letak Dasbor. Apakah Anda yakin ingin membuangnya?",
        editingDashboard: "Menyunting Dasbor",
        noItems:
          'Tidak ada widget di dasbor Anda. Anda dapat menambahkannya dari menu "Dasbor" yang terletak di bar atas.',
      },
    },
  },
} satisfies I18nOptions;
