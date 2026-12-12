import Image from "next/image";

const assets={
  bold:{src:"/brand/p-tenq-bold.png",width:1316,height:1195},
  monogram:{src:"/brand/p-tenq-monogram.png",width:1254,height:1254}
} as const;

export const brandIcons={icon:{url:"/brand/favicon.png",type:"image/png",sizes:"64x64"},apple:assets.monogram.src};

export function BrandMark({variant="bold",size=36}:{variant?:keyof typeof assets;size?:number}){
  const asset=assets[variant];
  return <span className={`brand-mark brand-mark-${variant}`} style={{width:size,height:size}} aria-hidden="true">
    <Image src={asset.src} alt="" width={asset.width} height={asset.height} sizes={Math.ceil(size*1.3)+"px"}/>
  </span>;
}

export function BrandLockup({variant="bold"}:{variant?:keyof typeof assets}){
  return <span className="wordmark brand-lockup"><BrandMark variant={variant} size={variant==="bold"?34:42}/>
    <span className="brand-name">P-TENQ<span>.</span></span></span>;
}
