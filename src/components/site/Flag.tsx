import Image from "next/image";

// The site loads flags from the flag-icons set on jsDelivr; same here.
export function Flag({ code, shape = "4x3", size = 18 }: { code: string; shape?: "4x3" | "1x1"; size?: number }) {
  const height = shape === "1x1" ? size : Math.round((size * 3) / 4);
  return (
    <Image
      src={`https://cdn.jsdelivr.net/npm/flag-icons@7.2.3/flags/${shape}/${code}.svg`}
      alt=""
      width={size}
      height={height}
      unoptimized
      className={shape === "1x1" ? "rounded-full object-cover ring-[1.5px] ring-white/70" : "rounded-[2px]"}
    />
  );
}
