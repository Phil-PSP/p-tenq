import Image from "next/image";

const draftMarks={
  bold:{src:"/api/draft-brand/p-tenq-bold.png",width:1316,height:1195},
  monogram:{src:"/api/draft-brand/p-tenq-monogram.png",width:1254,height:1254}
} as const;

const publicMarks={
  bold:{src:"/images/brand/p-tenq-mark.webp",width:256,height:232},
  monogram:{src:"/images/brand/p-tenq-monogram.png",width:180,height:180}
} as const;

export const brandIcons={icon:{url:"/api/draft-brand/favicon.png",type:"image/png",sizes:"64x64"},apple:draftMarks.monogram.src};
export const publicBrandIcons={icon:{url:"/images/brand/p-tenq-favicon.png",type:"image/png",sizes:"64x64"},apple:publicMarks.monogram.src};

export function BrandMark({variant="bold",size=36,draftArtwork=false,approvedArtwork}:{variant?:keyof typeof publicMarks;size?:number;draftArtwork?:boolean;approvedArtwork?:string}){
  const asset=approvedArtwork?{src:approvedArtwork,width:size,height:size}:(draftArtwork?draftMarks:publicMarks)[variant];
  return <span className={`brand-mark brand-mark-${variant}`} style={{width:size,height:size}} aria-hidden="true">
    <Image src={asset.src} alt="" width={asset.width} height={asset.height} unoptimized/>
  </span>;
}

export function BrandLockup({variant="bold",draftArtwork=false,approvedArtwork}:{variant?:keyof typeof publicMarks;draftArtwork?:boolean;approvedArtwork?:string}){
  return <span className="wordmark brand-lockup"><BrandMark variant={variant} draftArtwork={draftArtwork} approvedArtwork={approvedArtwork} size={variant==="bold"?34:42}/>
    <span className="brand-name">P-TENQ<span>.</span></span></span>;
}
