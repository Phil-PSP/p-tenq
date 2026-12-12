"use client";
export default function ErrorPage({reset}:{reset:()=>void}){return <div className="site-width page"><header className="page-head"><h1>Content unavailable</h1><p>Something went wrong while loading this page.</p></header><button onClick={reset} type="button" className="button button-primary">Try again</button></div>;}
