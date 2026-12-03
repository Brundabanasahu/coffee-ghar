import Image from "next/image";

export function ProductImage({ src, alt, priority = false, sizes }: { src: string; alt: string; priority?: boolean; sizes?: string }) {
  return (
    <Image
      src={src}
      alt={alt}
      width={800}
      height={800}
      unoptimized
      priority={priority}
      sizes={sizes}
      className="aspect-square h-auto w-full object-cover"
    />
  );
}
