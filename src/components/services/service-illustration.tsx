import type { ReactNode } from "react";

const drawings: Record<string, ReactNode> = {
  "SVC-001": <><rect x="86" y="92" width="112" height="72" rx="10"/><rect x="244" y="42" width="112" height="72" rx="10"/><rect x="402" y="92" width="112" height="72" rx="10"/><path d="M198 128h46M356 78h24v50h22"/><circle cx="126" cy="128" r="8"/><circle cx="284" cy="78" r="8"/><circle cx="442" cy="128" r="8"/></>,
  "SVC-002": <><rect x="98" y="45" width="306" height="170" rx="14"/><path d="M98 82h306M122 64h3m18 0h3m18 0h3"/><rect x="434" y="105" width="68" height="110" rx="12"/><path d="M450 124h36m-36 14h36m-36 14h24M454 197h28"/></>,
  "SVC-003": <><rect x="208" y="28" width="142" height="205" rx="22"/><path d="M224 54h110v145H224zM255 216h48"/><circle cx="279" cy="210" r="4"/><path d="M350 86h38v80h-38" opacity=".6"/></>,
  "SVC-004": <><circle cx="300" cy="128" r="35"/><circle cx="164" cy="70" r="13"/><circle cx="426" cy="70" r="13"/><circle cx="164" cy="184" r="13"/><circle cx="426" cy="184" r="13"/><path d="m267 113-91-38m157 38 81-38m-147 68-91 34m124-34 81 34M300 93v-45m0 115v48"/><circle cx="300" cy="32" r="8"/><circle cx="300" cy="222" r="8"/></>,
  "SVC-005": <><circle cx="300" cy="128" r="30"/><circle cx="150" cy="58" r="19"/><circle cx="450" cy="58" r="19"/><circle cx="150" cy="198" r="19"/><circle cx="450" cy="198" r="19"/><path d="m273 114-105-48m159 48 105-48M273 142l-105 48m159-48 105 48M169 58h262M150 77v102m300-102v102"/></>,
  "SVC-006": <><path d="M300 34 414 78v61c0 47-45 78-114 103-69-25-114-56-114-103V78z"/><path d="m248 130 36 35 70-75"/><circle cx="300" cy="128" r="82" opacity=".35"/></>,
  "SVC-007": <><path d="M180 170h234a48 48 0 0 0 0-96 73 73 0 0 0-138-16 55 55 0 0 0-96 36 38 38 0 0 0 0 76Z"/><path d="M244 120h108m-28-28 28 28-28 28M356 168H248m28-28-28 28 28 28"/></>,
  "SVC-008": <><rect x="74" y="45" width="452" height="170" rx="12"/><path d="M74 82h452M112 45v170"/><rect x="138" y="105" width="94" height="82" rx="7"/><path d="M252 108h220m-220 28h174m-174 28h204"/><circle cx="91" cy="63" r="4"/><circle cx="105" cy="63" r="4"/></>,
  "SVC-009": <><ellipse cx="300" cy="62" rx="94" ry="28"/><path d="M206 62v128c0 16 42 29 94 29s94-13 94-29V62M206 106c0 16 42 29 94 29s94-13 94-29m-188 42c0 16 42 29 94 29s94-13 94-29"/><circle cx="446" cy="85" r="12"/><circle cx="480" cy="128" r="8"/><path d="m406 76 30 7m-30 43 38 5"/></>,
  "SVC-010": <><path d="M114 180h88v-50h88V80h88V42h108"/><circle cx="114" cy="180" r="13"/><circle cx="202" cy="130" r="13"/><circle cx="290" cy="80" r="13"/><circle cx="378" cy="42" r="13"/><path d="m446 22 26 20-26 20"/><rect x="114" y="204" width="356" height="24" rx="12" opacity=".35"/></>,
  "SVC-011": <><path d="M82 132h82l35-52 48 101 45-85 42 65 40-29h144"/><path d="M110 52v-18m80 18V24m88 28V34m88 18V20m88 32V32" opacity=".45"/><circle cx="292" cy="96" r="11"/></>,
  "SVC-012": <><path d="M130 50h150a26 26 0 0 1 26 26v138H156a26 26 0 0 1-26-26zM470 50H320a26 26 0 0 0-26 26v138h150a26 26 0 0 0 26-26z"/><path d="M166 92h104m-104 30h104m-104 30h80m64-60h104m-104 30h104m-104 30h80"/><circle cx="488" cy="72" r="8"/></>,
};

export function ServiceIllustration({ serviceId, className = "" }: { serviceId: string; icon?: string; className?: string }) {
  return <figure className={`service-illustration ${className}`} aria-hidden="true">
    <svg viewBox="0 0 600 260" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">
      <defs><pattern id={`grid-${serviceId}`} width="24" height="24" patternUnits="userSpaceOnUse">
        <path d="M24 0H0V24" fill="none" stroke="currentColor" strokeOpacity=".07" strokeWidth="1"/>
      </pattern></defs>
      <rect className="service-illustration-surface" x="1" y="1" width="598" height="258" rx="18"/>
      <rect x="1" y="1" width="598" height="258" rx="18" fill={`url(#grid-${serviceId})`}/>
      <g className="service-illustration-lines" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {drawings[serviceId] ?? drawings["SVC-001"]}
      </g>
      <path d="M44 226h512" stroke="currentColor" strokeOpacity=".18" strokeWidth="1"/>
      <circle cx="48" cy="226" r="3" fill="currentColor"/><circle cx="552" cy="226" r="3" fill="currentColor"/>
    </svg>
  </figure>;
}
