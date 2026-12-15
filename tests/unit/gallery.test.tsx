// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { Gallery } from "@/components/gallery";
import type { Entry } from "@/lib/content/model";

const capture = (slug:string,title:string):Entry=>({
  id:slug,kind:"gallery",slug,locale:"fr",title,summary:"",body:"",category:"test",stage:"",tags:[],
  featured:false,sort_order:0,verified:true,href:null,media_id:null,file_id:null,scheduled_at:null,
  status:"published",published_at:null,media_url:`/api/media/${slug}`,media_alt:title,
});

afterEach(cleanup);
it("opens a localized screenshot carousel and navigates with a keyboard or button",()=>{
  const gallery=render(<Gallery locale="fr" presentation="screens" items={[capture("first","Fenêtre principale"),capture("second","Vue détaillée")]}/>);
  const dialog=gallery.container.querySelector("dialog")!;
  Object.defineProperty(dialog,"showModal",{value:()=>{dialog.open=true;}});
  fireEvent.click(gallery.getByRole("button",{name:"Voir Fenêtre principale"}));
  fireEvent.keyDown(gallery.getByRole("dialog",{name:"Fenêtre principale"}),{key:"ArrowRight"});
  expect(gallery.getByRole("dialog",{name:"Vue détaillée"})).toBe(dialog);
  fireEvent.click(gallery.getByRole("button",{name:"Photo précédente"}));
  expect(gallery.getByRole("dialog",{name:"Fenêtre principale"})).toBe(dialog);
});
