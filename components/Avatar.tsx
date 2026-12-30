import Image from "next/image";

type Props = { name: string; /** Without one, the first letter of the name shows */ src?: string; /** Size of the circle and of the letter */ className: string };

/** A person's photo in a circle. The name is always written next to it, so it says nothing to screen readers. */
export function Avatar({ name, src, className }: Props) {
  return (
    <span aria-hidden className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gold-dark font-bold text-white ${className}`}>
      {[...name.trim()][0]?.toUpperCase()}
      {/* Private, so it goes straight to the browser and not through the image service. */}
      {src && <Image src={src} alt="" fill unoptimized className="object-cover" />}
    </span>
  );
}
