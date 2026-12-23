"use client";

import { useSyncExternalStore, useState } from "react";
import { courses, courseTopics, type CourseTopic } from "@/lib/courses";
import { learning } from "@/i18n/learning";
import type { Locale } from "@/i18n/paths";

const key="ptenq.learning-progress.v1";
const eventName="ptenq-learning-progress";
let sessionProgress="[]";
function snapshot(){try{return localStorage.getItem(key)??sessionProgress;}catch{return sessionProgress;}}
function subscribe(callback:()=>void){window.addEventListener("storage",callback);window.addEventListener(eventName,callback);return ()=>{window.removeEventListener("storage",callback);window.removeEventListener(eventName,callback);};}
function parse(value:string):string[]{try{const result:unknown=JSON.parse(value);return Array.isArray(result)?result.filter((item):item is string=>typeof item==="string"):[];}catch{return [];}}
function save(value:string[]){sessionProgress=JSON.stringify(value);try{localStorage.setItem(key,sessionProgress);}catch{/* This session can still track progress. */}window.dispatchEvent(new Event(eventName));}

const copy={
 en:{heading:"Your learning plan",select:"Choose a learning path",progress:"Resources marked complete",note:"Mark resources as you finish them. Progress is stored in this browser when storage is available; no account or certificate is issued.",project:"Practice project",complete:"Mark complete",reset:"Reset this path",open:"Open resource"},
 fr:{heading:"Votre plan d’apprentissage",select:"Choisir un parcours",progress:"Ressources terminées",note:"Cochez les ressources terminées. La progression est conservée dans ce navigateur si le stockage est disponible, sans compte ni certificat.",project:"Projet pratique",complete:"Marquer comme terminé",reset:"Réinitialiser ce parcours",open:"Ouvrir la ressource"},
 de:{heading:"Dein Lernplan",select:"Lernpfad auswählen",progress:"Abgeschlossene Ressourcen",note:"Markiere abgeschlossene Ressourcen. Der Fortschritt bleibt bei verfügbarem Speicher in diesem Browser; kein Konto oder Zertifikat.",project:"Praxisprojekt",complete:"Als abgeschlossen markieren",reset:"Diesen Pfad zurücksetzen",open:"Ressource öffnen"}
};
const projects:Record<Locale,Record<CourseTopic,string>>={
 en:{web:"Build a responsive website for a small business, with keyboard navigation, accessible forms and a documented deployment plan.",programming:"Write a command-line inventory tracker that validates input, stores records locally and has tests for invalid inputs.","data-ai":"Analyze a fictional shop's sales CSV, write SQL queries and explain the findings without using personal data.",tools:"Document a small Git workflow, create a pull request and run a sample app in a local container.","network-security":"Draw a small office network and document an access policy, device inventory and basic security checklist.","cloud-devops":"Draw a deployment plan for a sample web app and practise container updates locally before considering a cloud account."},
 fr:{web:"Créer un site responsive avec navigation clavier, formulaires accessibles et plan de déploiement.",programming:"Créer un outil de suivi de stock en ligne de commande, avec validation et tests.","data-ai":"Analyser un CSV de ventes fictives et écrire des requêtes SQL.",tools:"Documenter un workflow Git et lancer une application dans un conteneur local.","network-security":"Dessiner un réseau de bureau et documenter une politique d’accès et une liste de contrôle.","cloud-devops":"Dessiner un plan de déploiement et tester les mises à jour de conteneurs localement."},
 de:{web:"Eine responsive Website mit Tastaturbedienung, zugänglichen Formularen und Bereitstellungsplan erstellen.",programming:"Ein Inventarprogramm für die Kommandozeile mit Eingabeprüfung und Tests erstellen.","data-ai":"Fiktive Verkaufsdaten analysieren und SQL-Abfragen schreiben.",tools:"Einen Git-Ablauf dokumentieren und eine Beispiel-App in einem lokalen Container starten.","network-security":"Ein Büronetz planen und eine Zugriffsrichtlinie sowie Sicherheitscheckliste dokumentieren.","cloud-devops":"Einen Bereitstellungsplan entwerfen und Container-Updates lokal ausprobieren."}
};

export function LearningPathExplorer({locale,initialTopic}:{locale:Locale;initialTopic:CourseTopic}){
  const t=copy[locale];const [topic,setTopic]=useState(initialTopic);
  const ready=useSyncExternalStore(subscribe,()=>true,()=>false);
  const raw=useSyncExternalStore(subscribe,snapshot,()=>"[]");
  const completed=parse(raw);
  const list=courses.filter(course=>course.topic===topic);
  // Container fundamentals are a prerequisite resource for the cloud path.
  const track=topic==="cloud-devops"?[list[0],...courses.filter(item=>item.provider==="Docker Learn"),...list.slice(1)]:list;
  const count=track.filter(course=>completed.includes(course.url)).length;
  return <section className="learning-planner" aria-labelledby="learning-plan-heading">
    <div className="learning-planner-intro"><h2 id="learning-plan-heading">{t.heading}</h2><p>{t.note}</p>
      <label>{t.select}<select disabled={!ready} value={topic} onChange={e=>setTopic(e.target.value as CourseTopic)}>{courseTopics.map(value=><option key={value} value={value}>{learning[locale].topics[value][0]}</option>)}</select></label>
      <p aria-live="polite"><strong>{count} / {track.length}</strong> {t.progress}</p>
      <progress aria-label={t.progress} max={track.length} value={count}/>
      <button className="button button-secondary" type="button" disabled={!ready} onClick={()=>save(completed.filter(url=>!track.some(course=>course.url===url)))}>{t.reset}</button>
    </div><div><ol className="learning-milestones">{track.map(course=><li key={course.url}>
      <label><input type="checkbox" disabled={!ready} aria-label={t.complete+": "+course.title} checked={completed.includes(course.url)} onChange={e=>save(e.target.checked?[...new Set([...completed,course.url])]:completed.filter(url=>url!==course.url))}/><span>{t.complete}<span className="sr-only">: {course.title}</span></span></label>
      <div lang="en"><h3>{course.title}</h3><p>{course.provider} · {course.summary}</p></div>
      <a className="text-link" href={course.url} target="_blank" rel="noreferrer">{t.open}<span className="sr-only">: {course.title}</span></a>
    </li>)}</ol><div className="learning-project"><h3>{t.project}</h3><p>{projects[locale][topic]}</p></div></div>
  </section>;
}
