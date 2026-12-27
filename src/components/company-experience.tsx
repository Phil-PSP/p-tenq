import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { localized, type Locale } from "@/i18n/paths";
import { marketingCopy } from "@/i18n/marketing";
import { businessCopy } from "@/i18n/business";
import { stockPhoto } from "@/lib/content/visual-assets";
import { VisualFigure } from "./visual-media";
import { CompanyLab } from "./company-lab";
import { PhilosophyDeepDive, LabsIntroduction, LabsMethod } from "./company-editorial";
import { CompanyDelivery } from "./business-marketing";

export const companyExperience={
  en:{
    philosophy:"Engineering Philosophy", philosophyIntro:"Build for people. Design for change. Engineer for the realities of running a business.",
    principleHeading:"The decisions behind dependable software", principleIntro:"A good system should be useful on day one, understandable to the next engineer and maintainable as the business evolves.",
    principles:[
      ["Start with the problem, not the technology","Map the real workflow, interview its users and agree on what a successful outcome looks like before choosing tools.","A stock system should help a shop prevent shortages—not merely display a dashboard."],
      ["Make the simplest architecture that can grow","Use clear module boundaries, documented interfaces and a data model that matches the business. Add complexity only when it solves a measured need.","Begin with a modular application; separate services when scaling or deployment needs justify it."],
      ["Build security and privacy into the design","Identify who needs access, limit permissions, validate inputs and protect sensitive data. Test access rules on the server.","A finance report must remain restricted even if someone knows its URL."],
      ["Design for failure and recovery","Handle slow connections, invalid input, service interruptions and retries. Plan backups and recovery, then test those plans.","An interrupted order should have a clear status rather than silently disappearing."],
      ["Measure quality before shipping","Use acceptance criteria, automated checks, accessibility reviews, and repeatable deployments. Make trade-offs explicit.","Verify the critical customer journey and agreed performance requirements before release."],
      ["Leave the system understandable","Document important decisions, operational procedures and how to change the system. Plan maintenance and support as part of delivery.","The next maintainer should know how to diagnose a problem without guessing."]
    ],
    proof:"What good delivery looks like", proofIntro:"Before recommending a release, agree on evidence that the solution works for its intended users.",
    evidence:["Requirements and acceptance criteria tied to the workflow","A demonstrable, tested implementation with documented limitations","A controlled release plan, monitoring and a recovery procedure","A clear handover with ownership and maintenance responsibilities"],
    labs:"P-TENQ Labs", labsIntro:"Explore how software works through hands-on engineering experiments. Test an idea, change an input and understand the result.",
    workbench:"Open the engineering workbench", workbenchIntro:"Six interactive exercises use sample data only. They run entirely in your browser; they do not connect to production systems or measure real clients. Exercises are currently in English.",
    more:"More experiments and resources", learn:"Free courses", next:"Turn understanding into practical skills", nextIntro:"Explore a learning pathway, then return to the lab to test what you have learned.",
    seeLabs:"Explore P-TENQ Labs", seeCourses:"Explore free courses", demos:"Business workflow demonstrations", readPhilosophy:"Read the engineering philosophy", deliver:"Our delivery approach"
  },
  fr:{
    philosophy:"Philosophie d’ingénierie",philosophyIntro:"Construire pour les utilisateurs, anticiper le changement et tenir compte des réalités des entreprises.",
    principleHeading:"Les décisions qui rendent le logiciel fiable",principleIntro:"Un système doit être utile dès le départ, compréhensible et maintenable.",
    principles:[
      ["Partir du problème","Comprendre le processus et les utilisateurs avant de choisir les outils.","Un système de stock doit éviter les ruptures, pas seulement afficher des chiffres."],
      ["Privilégier la simplicité","Définir des modules et interfaces clairs, puis faire évoluer l’architecture selon les besoins.","Séparer les services seulement quand le besoin le justifie."],
      ["Intégrer la sécurité","Limiter les permissions, valider les entrées et protéger les données.","Un rapport financier reste protégé même si son URL est connue."],
      ["Prévoir les incidents","Gérer les erreurs, les interruptions et la récupération.","Une commande interrompue conserve un état explicite."],
      ["Vérifier la qualité","Définir des critères d’acceptation, des tests et une revue d’accessibilité.","Vérifier le parcours client avant la mise en service."],
      ["Préparer la maintenance","Documenter les décisions et les procédures.","Le prochain mainteneur doit pouvoir diagnostiquer les problèmes."]
    ],
    proof:"Les preuves d’une bonne livraison",proofIntro:"Convenir des éléments qui démontrent que le système répond aux besoins réels.",
    evidence:["Exigences et critères d’acceptation","Implémentation testée et limites documentées","Plan de mise en service et de récupération","Responsabilités de maintenance et documentation"],
    labs:"P-TENQ Labs",labsIntro:"Découvrez le fonctionnement des logiciels à travers des expériences interactives et pratiques.",
    workbench:"Atelier d’ingénierie",workbenchIntro:"Six exercices utilisent uniquement des données fictives dans votre navigateur, sans accès aux systèmes de production. Les exercices sont actuellement en anglais.",
    more:"Autres expériences et ressources",learn:"Cours gratuits",next:"Mettre en pratique ses connaissances",nextIntro:"Choisissez un parcours d’apprentissage, puis testez vos connaissances dans le laboratoire.",
    seeLabs:"Explorer P-TENQ Labs",seeCourses:"Explorer les cours gratuits",demos:"Démonstrations de processus métier",readPhilosophy:"Lire la philosophie d’ingénierie",deliver:"Notre méthode de réalisation"
  },
  de:{
    philosophy:"Entwicklungsgrundsätze",philosophyIntro:"Für Menschen entwickeln, Veränderungen einplanen und die betrieblichen Anforderungen berücksichtigen.",
    principleHeading:"Entscheidungen für zuverlässige Software",principleIntro:"Ein System soll von Anfang an nützlich, verständlich und wartbar sein.",
    principles:[
      ["Mit dem Problem beginnen","Abläufe und Nutzer verstehen, bevor Werkzeuge gewählt werden.","Ein Lagerverwaltungssystem soll Fehlbestände vermeiden, nicht nur Zahlen anzeigen."],
      ["Einfache Architektur bevorzugen","Klare Module und Schnittstellen schaffen und bei Bedarf erweitern.","Dienste erst trennen, wenn ein konkreter Bedarf besteht."],
      ["Sicherheit einplanen","Berechtigungen begrenzen, Eingaben prüfen und Daten schützen.","Ein Finanzbericht bleibt auch bei bekannter URL geschützt."],
      ["Fehler und Wiederherstellung planen","Unterbrechungen, ungültige Eingaben und Wiederherstellung berücksichtigen.","Eine unterbrochene Bestellung behält einen klaren Status."],
      ["Qualität überprüfen","Abnahmekriterien, automatisierte Tests und Barrierefreiheit prüfen.","Den Kundenablauf vor der Freigabe überprüfen."],
      ["Wartbarkeit sichern","Entscheidungen und Betriebsabläufe dokumentieren.","Die nächste Fachkraft soll Probleme ohne Rätselraten erkennen können."]
    ],
    proof:"Nachweise für eine gute Auslieferung",proofIntro:"Vor der Freigabe vereinbaren, welche Nachweise die Eignung des Systems belegen.",
    evidence:["Anforderungen und Abnahmekriterien","Getestete Umsetzung und dokumentierte Grenzen","Einführungs- und Wiederherstellungsplan","Wartungsverantwortung und Dokumentation"],
    labs:"P-TENQ Labs",labsIntro:"Erkunde anhand interaktiver Experimente, wie Software funktioniert. Ändere Eingaben und beobachte die Ergebnisse.",
    workbench:"Engineering-Werkstatt",workbenchIntro:"Sechs Übungen verwenden ausschließlich Beispieldaten im Browser, ohne Zugriff auf Produktivsysteme. Die Übungen sind derzeit auf Englisch.",
    more:"Weitere Experimente und Ressourcen",learn:"Kostenlose Kurse",next:"Wissen praktisch anwenden",nextIntro:"Wähle einen Lernpfad und erprobe dein Wissen anschließend im Labor.",
    seeLabs:"P-TENQ Labs erkunden",seeCourses:"Kostenlose Kurse erkunden",demos:"Geschäftsprozess-Demonstrationen",readPhilosophy:"Entwicklungsgrundsätze lesen",deliver:"Unser Vorgehen"
  }
};

export function CompanySectionNav({locale}:{locale:Locale}){
  const t=marketingCopy[locale], c=businessCopy(locale), x=companyExperience[locale];
  return <nav className="company-section-nav" aria-label={c.labels.company}>
    <a href="#company-story">{{en:"Our story",fr:"Notre histoire",de:"Unsere Geschichte"}[locale]}</a><a href="#company-principles">{t.principlesTitle}</a><a href="#company-delivery">{c.processHeading}</a>
    <Link href={localized(locale,"/company/philosophy")}>{x.philosophy}</Link><Link href={localized(locale,"/labs")}>{x.labs}</Link><Link href={localized(locale,"/courses")}>{x.learn}</Link>
  </nav>;
}

export function EngineeringPhilosophy({locale}:{locale:Locale}){
  const t=companyExperience[locale];
  return <>
    <section id="engineering-principles" className="company-editorial-section">
      <div className="company-editorial-intro"><h2>{t.principleHeading}</h2><p>{t.principleIntro}</p></div>
      <div className="engineering-principles">{t.principles.map(([title,description,example])=><article key={title}>
        <h3>{title}</h3><p>{description}</p><p className="engineering-example">{example}</p>
      </article>)}</div>
    </section>
    <section className="company-evidence">
      <VisualFigure asset={stockPhoto("home-workflow")} locale={locale}/>
      <div><h2>{t.proof}</h2><p>{t.proofIntro}</p><ul>{t.evidence.map(item=><li key={item}>{item}</li>)}</ul></div>
    </section>
    <PhilosophyDeepDive locale={locale}/>
    <CompanyDelivery locale={locale}/>
    <section className="company-learning-band"><h2>{t.next}</h2><p>{t.nextIntro}</p>
      <div className="business-actions"><Link className="business-button business-primary" href={localized(locale,"/labs")}>{t.seeLabs}<ArrowUpRight size={18} aria-hidden="true"/></Link>
      <Link className="business-button business-secondary" href={localized(locale,"/courses")}>{t.seeCourses}</Link></div>
    </section>
  </>;
}

export function LabsExperience({locale}:{locale:Locale}){
  const t=companyExperience[locale];
  return <>
    <LabsIntroduction locale={locale}/>
    <section id="engineering-workbench" className="company-editorial-section">
      <div className="company-editorial-intro"><h2>{t.workbench}</h2><p>{t.workbenchIntro}</p></div><CompanyLab/>
    </section>
    <LabsMethod locale={locale}/>
    <section className="company-evidence"><VisualFigure asset={stockPhoto("industry-education")} locale={locale}/>
      <div><h2>{t.next}</h2><p>{t.nextIntro}</p><div className="business-actions"><Link className="business-button business-primary" href={localized(locale,"/courses")}>{t.seeCourses}</Link>
        <Link className="business-button business-secondary" href={localized(locale,"/company/philosophy")}>{t.readPhilosophy}</Link></div></div>
    </section>
    <section className="company-editorial-section"><h2>{t.more}</h2><Link className="text-link" href={localized(locale,"/solutions")+"#business-lab"}>{t.demos}<ArrowUpRight size={18} aria-hidden="true"/></Link></section>
  </>;
}
