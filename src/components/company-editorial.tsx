import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { localized, type Locale } from "@/i18n/paths";
import { stockPhoto } from "@/lib/content/visual-assets";
import { VisualFigure } from "./visual-media";
import { MotionReveal } from "./immersive/motion";

const content={
 en:{
  companyHeading:"Good engineering begins with the way your business operates.",
  companyIntro:"A digital solution is more than a website or database. It should help people complete work, give leaders reliable information and remain manageable after the first release. P-TENQ’s focus is connecting these needs to practical software and IT decisions.",
  companyPoints:[["Understand the organization","Trace how information moves, where work gets delayed and what a better outcome would mean."],["Design around the people","Consider daily users, managers, administrators and the teams responsible for maintaining the system."],["Make delivery accountable","Agree the scope, acceptance criteria, review process and responsibilities before implementation."]],
  explore:"Engineering Philosophy",labLink:"Discover the Labs",
  philosophyHeading:"Architecture is a series of deliberate decisions.",
  philosophyIntro:"The right solution depends on the organization's constraints, not on whichever framework is most fashionable. We consider the trade-offs before recommending a system.",
  philosophyRows:[["A growing retail business","Separate product, stock and order records so staff can find consistent information.","Inventory reconciliation, duplicate-order handling and permission tests."],["A team coordinating projects across sites","Keep essential workflows usable on smaller screens and unreliable connections; preserve clear status and audit history.","Test interrupted submissions, access roles and recovery from failed operations."],["An organization replacing spreadsheets","Map existing business rules, agree which records are authoritative and migrate in stages.","Validate sample records, compare totals and define rollback criteria."]],
  scenario:"Illustrative business context",decision:"Engineering decision",check:"How to verify it",
  standardHeading:"A release is more than a successful build.",
  standardIntro:"Quality is a set of criteria agreed for the actual project. The following are review questions—not claims of certified compliance or guaranteed uptime.",
  standards:[["Usability","Can a customer complete the important task on a keyboard, phone or desktop?"],["Integrity","Do records remain consistent when requests are repeated or interrupted?"],["Security","Are permissions checked at the trusted boundary and sensitive inputs protected?"],["Reliability","Is failure visible, and can operators recover with a tested procedure?"],["Maintainability","Can another engineer reproduce the build and understand operational ownership?"]],
  labHeading:"Explore. Change an input. See what happens.",labIntro:"The workbench turns engineering decisions into tangible experiments. Compare algorithms, inspect response codes and permissions, model queue capacity, calculate data-quality effects, and explore inventory thresholds.",
  labThemes:[["Software foundations","Algorithms, response handling and authorization."],["Performance and operations","Capacity estimates, backlogs and operational planning."],["Data and business workflows","Duplicate records and replenishment decisions."]],
  labMethod:"How to use the workbench",labSteps:[["Choose a question","Select an experiment based on a problem you want to understand."],["Change one assumption","Adjust an input or choose a scenario; note the displayed conditions."],["Interpret the result","Compare the result with your expectation. Think about which real-world constraints the model omits."]],
  labNote:"All exercises are demonstrations, not live client systems, production benchmarks or operational advice. The workbench uses fictional inputs entirely in the browser.",
 },
 fr:{
  companyHeading:"L’ingénierie commence par le fonctionnement de votre entreprise.",
  companyIntro:"Une solution numérique doit faciliter le travail, fournir des informations fiables et rester maintenable. P-TENQ relie ces besoins à des choix logiciels et techniques concrets.",
  companyPoints:[["Comprendre l’organisation","Repérer les flux d’information, les blocages et les objectifs."],["Concevoir pour les utilisateurs","Tenir compte des équipes, des gestionnaires et des responsables de maintenance."],["Clarifier la livraison","Convenir du périmètre, des critères et des responsabilités."]],
  explore:"Philosophie d’ingénierie",labLink:"Découvrir les Labs",
  philosophyHeading:"L’architecture repose sur des décisions réfléchies.",philosophyIntro:"La solution doit répondre aux contraintes de l’organisation. Les choix techniques nécessitent des compromis explicites.",
  philosophyRows:[["Commerce en croissance","Séparer les produits, stocks et commandes.","Vérifier les stocks, les doublons et les permissions."],["Équipe sur plusieurs sites","Prévoir les petits écrans et les connexions instables.","Tester les interruptions, l’accès et la récupération."],["Remplacement de tableurs","Cartographier les règles et migrer progressivement.","Valider les données, les totaux et le retour arrière."]],
  scenario:"Contexte illustratif",decision:"Choix technique",check:"Vérification",
  standardHeading:"Une livraison ne se limite pas à une compilation.",standardIntro:"Ces questions guident la revue d’un projet ; elles ne constituent pas une certification ou une garantie.",
  standards:[["Utilisabilité","Le parcours fonctionne-t-il sur mobile et au clavier ?"],["Intégrité","Les données restent-elles cohérentes après une interruption ?"],["Sécurité","Les permissions sont-elles vérifiées côté serveur ?"],["Fiabilité","Les incidents sont-ils visibles et récupérables ?"],["Maintenance","Un autre développeur peut-il reproduire le système ?"]],
  labHeading:"Explorer, modifier, comprendre.",labIntro:"Comparez les algorithmes, les API, les permissions, la capacité, la qualité des données et les stocks.",
  labThemes:[["Bases logicielles","Algorithmes, réponses et autorisation."],["Performance et exploitation","Capacité, files d’attente et planification."],["Données et processus","Doublons et réapprovisionnement."]],
  labMethod:"Utiliser l’atelier",labSteps:[["Choisir une question","Sélectionnez une expérience."],["Modifier une hypothèse","Changez une entrée ou un scénario."],["Interpréter","Comparez les résultats et identifiez les limites."]],
  labNote:"Démonstrations fictives dans le navigateur, sans systèmes clients, mesure de production ni conseil opérationnel."
 },
 de:{
  companyHeading:"Gute Entwicklung beginnt mit den Abläufen im Unternehmen.",
  companyIntro:"Digitale Lösungen sollen Arbeit erleichtern, verlässliche Informationen liefern und wartbar bleiben. P-TENQ verbindet diese Anforderungen mit praktischen Software- und IT-Entscheidungen.",
  companyPoints:[["Organisation verstehen","Informationsflüsse, Engpässe und Ziele erkennen."],["Für Menschen entwickeln","Nutzende, Leitung und Wartungsteams berücksichtigen."],["Lieferung klären","Umfang, Abnahmekriterien und Verantwortung vereinbaren."]],
  explore:"Entwicklungsgrundsätze",labLink:"Labs entdecken",
  philosophyHeading:"Architektur besteht aus bewussten Entscheidungen.",philosophyIntro:"Die passende Lösung hängt von den Anforderungen und Einschränkungen ab. Technische Kompromisse werden bewusst abgewogen.",
  philosophyRows:[["Wachsender Einzelhandel","Produkte, Lager und Bestellungen trennen.","Bestände, Duplikate und Berechtigungen prüfen."],["Verteiltes Projektteam","Kleine Bildschirme und instabile Verbindungen berücksichtigen.","Unterbrechungen, Zugriffe und Wiederherstellung prüfen."],["Tabellen ersetzen","Regeln erfassen und Daten schrittweise migrieren.","Datensätze, Summen und Rückfallplan prüfen."]],
  scenario:"Beispielkontext",decision:"Technische Entscheidung",check:"Überprüfung",
  standardHeading:"Eine Auslieferung ist mehr als ein erfolgreicher Build.",standardIntro:"Diese Fragen unterstützen die Projektprüfung; sie sind keine Zertifizierung oder Garantie.",
  standards:[["Benutzbarkeit","Funktioniert der Ablauf mobil und per Tastatur?"],["Integrität","Bleiben Daten nach Unterbrechungen konsistent?"],["Sicherheit","Werden Berechtigungen serverseitig geprüft?"],["Zuverlässigkeit","Sind Fehler sichtbar und behebbar?"],["Wartbarkeit","Kann eine andere Fachkraft den Build reproduzieren?"]],
  labHeading:"Ausprobieren, verändern, verstehen.",labIntro:"Vergleiche Algorithmen, APIs, Berechtigungen, Kapazität, Datenqualität und Bestände.",
  labThemes:[["Softwaregrundlagen","Algorithmen, Antworten und Autorisierung."],["Leistung und Betrieb","Kapazität, Warteschlangen und Planung."],["Daten und Geschäftsabläufe","Duplikate und Nachbestellung."]],
  labMethod:"Die Werkstatt nutzen",labSteps:[["Frage auswählen","Wähle ein Experiment."],["Annahme ändern","Ändere eine Eingabe oder ein Szenario."],["Ergebnis auswerten","Vergleiche das Ergebnis und beachte die Grenzen."]],
  labNote:"Fiktive Browser-Demonstrationen, keine Kundensysteme, Produktionsmessungen oder Betriebsberatung."
 }
};

export function CompanyPerspective({locale}:{locale:Locale}){
 const t=content[locale];
 return <section className="company-perspective" aria-labelledby="company-perspective-title">
   <div className="company-perspective-copy"><h2 id="company-perspective-title">{t.companyHeading}</h2><p>{t.companyIntro}</p>
     <div className="business-actions"><Link className="business-button business-primary" href={localized(locale,"/company/philosophy")}>{t.explore}<ArrowUpRight size={18} aria-hidden="true"/></Link><Link className="business-button business-secondary" href={localized(locale,"/labs")}>{t.labLink}</Link></div></div>
   <div className="company-editorial-list">{t.companyPoints.map(([heading,body])=><MotionReveal key={heading}><article><h3>{heading}</h3><p>{body}</p></article></MotionReveal>)}</div>
 </section>;
}
export function PhilosophyDeepDive({locale}:{locale:Locale}){
 const t=content[locale];
 return <>
 <section className="company-editorial-section philosophy-decisions" aria-labelledby="philosophy-decisions-title">
  <div className="company-editorial-intro"><h2 id="philosophy-decisions-title">{t.philosophyHeading}</h2><p>{t.philosophyIntro}</p></div>
  <MotionReveal><VisualFigure asset={stockPhoto("solution-workplace")} locale={locale} className="company-decision-photo"/></MotionReveal>
  <div className="philosophy-tradeoffs">{t.philosophyRows.map(([scenario,decision,check])=><article key={scenario}>
    <div><p className="company-field-label">{t.scenario}</p><h3>{scenario}</h3></div><div><p className="company-field-label">{t.decision}</p><p>{decision}</p></div><div><p className="company-field-label">{t.check}</p><p>{check}</p></div>
  </article>)}</div>
 </section>
 <section className="company-standard-banner" aria-labelledby="company-standard-title">
  <MotionReveal><VisualFigure asset={stockPhoto("service-network")} locale={locale}/></MotionReveal>
  <div><h2 id="company-standard-title">{t.standardHeading}</h2><p>{t.standardIntro}</p><dl>{t.standards.map(([heading,body])=><div key={heading}><dt>{heading}</dt><dd>{body}</dd></div>)}</dl></div>
 </section>
 </>;
}
export function LabsIntroduction({locale}:{locale:Locale}){
 const t=content[locale];
 return <section className="company-perspective lab-introduction" aria-labelledby="labs-intro-title">
  <div className="company-perspective-copy"><h2 id="labs-intro-title">{t.labHeading}</h2><p>{t.labIntro}</p></div>
  <div className="company-editorial-list">{t.labThemes.map(([heading,body])=><article key={heading}><h3>{heading}</h3><p>{body}</p></article>)}</div>
 </section>;
}
export function LabsMethod({locale}:{locale:Locale}){
 const t=content[locale];
 return <section className="company-editorial-section labs-method" aria-labelledby="labs-method-title">
  <h2 id="labs-method-title">{t.labMethod}</h2>
  <ol>{t.labSteps.map(([title,body])=><li key={title}><h3>{title}</h3><p>{body}</p></li>)}</ol><p className="labs-method-note">{t.labNote}</p>
 </section>;
}
