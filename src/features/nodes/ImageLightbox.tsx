import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useT } from "@/features/i18n/useT";

interface ImageLightboxProps {
  src: string;
  alt: string;
  onClose: () => void;
}

/** Visualização ampliada de uma imagem, sem sair do quadro. */
export function ImageLightbox({ src, alt, onClose }: ImageLightboxProps) {
  const t = useT();
  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/85 p-6"
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      onPointerDown={(event) => {
        event.stopPropagation();
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <button
        type="button"
        aria-label={t("nodes.imageLightbox.close")}
        onClick={onClose}
        className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
      >
        <X className="h-5 w-5" />
      </button>
      <img
        src={src}
        alt={alt}
        className="max-h-full max-w-full rounded-lg object-contain shadow-2xl"
        draggable={false}
      />
    </div>,
    document.body,
  );
}
