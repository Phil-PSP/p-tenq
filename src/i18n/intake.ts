import type { Locale } from "./paths";

type Translation = readonly [string,string,string];
const fields = {
  full_name:["Full name","Nom complet","Vollständiger Name"], organization:["Company name","Entreprise","Unternehmen"],
  email:["Email","Adresse e-mail","E-Mail"], phone:["Phone number","Téléphone","Telefonnummer"], country:["Country","Pays","Land"],
  project:["Project name","Nom du projet","Projektname"], service:["Service category","Catégorie de service","Leistungsbereich"],
  industry:["Industry","Secteur","Branche"], problem:["Business problem or project summary","Problème métier ou résumé du projet","Geschäftliches Problem oder Projektübersicht"],
  objectives:["Project objectives","Objectifs du projet","Projektziele"], features:["Expected features","Fonctionnalités attendues","Erwartete Funktionen"],
  budget:["Preferred budget range","Budget souhaité","Budgetrahmen"], currency:["Currency","Devise","Währung"],
  timeline:["Expected delivery timeline","Délai souhaité","Gewünschter Zeitrahmen"], existing:["Existing system","Système existant","Bestehendes System"],
  requirements:["Additional requirements","Exigences complémentaires","Weitere Anforderungen"],
  date:["Preferred date","Date souhaitée","Wunschtermin"], time:["Preferred time","Heure souhaitée","Gewünschte Uhrzeit"],
  timezone:["Timezone","Fuseau horaire","Zeitzone"], meeting:["Meeting preference","Mode de rendez-vous","Gesprächsform"],
  attachment:["Supporting PDF (optional, up to 512 KB)","PDF justificatif (facultatif, 512 Ko maximum)","Ergänzendes PDF (optional, bis 512 KB)"],
  complexity:["Project complexity","Complexité du projet","Projektkomplexität"], scope:["Features to include","Fonctionnalités à inclure","Gewünschte Funktionen"],
  integrations:["Integrations","Intégrations","Integrationen"], hosting:["Hosting","Hébergement","Hosting"], maintenance:["Maintenance","Maintenance","Wartung"],
} as const satisfies Record<string,Translation>;
export type IntakeField=keyof typeof fields;

const interfaceCopy = {
  contact:["Customer information","Coordonnées","Kontaktdaten"], project:["Project information","Votre projet","Projektinformationen"],
  budget:["Budget and timeline","Budget et délais","Budget und Zeitrahmen"], review:["Review and submit","Vérifier et envoyer","Prüfen und absenden"],
  appointment:["Consultation details","Informations sur la consultation","Beratungsdetails"],
  next:["Continue","Continuer","Weiter"], back:["Back","Retour","Zurück"], submit:["Send request","Envoyer la demande","Anfrage senden"],
  waiting:["Sending…","Envoi…","Wird gesendet…"], received:["Request received","Demande reçue","Anfrage eingegangen"],
  reference:["Your reference","Votre référence","Ihre Referenz"],
  pending:["Your request will be reviewed before availability, scope or costs are confirmed.","Votre demande sera étudiée avant confirmation de la disponibilité, du périmètre ou du prix.","Ihre Anfrage wird geprüft, bevor Verfügbarkeit, Umfang oder Kosten bestätigt werden."],
  unavailable:["Online submissions are currently unavailable.","Les demandes en ligne sont actuellement indisponibles.","Online-Anfragen sind derzeit nicht verfügbar."],
  failed:["The request could not be sent. Please try again.","La demande n’a pas pu être envoyée. Réessayez.","Die Anfrage konnte nicht gesendet werden. Versuchen Sie es erneut."],
  rate:["Too many requests. Please wait before trying again.","Trop de demandes. Patientez avant de réessayer.","Zu viele Anfragen. Bitte warten Sie vor einem neuen Versuch."],
  invalid:["Check the highlighted field or date and try again.","Vérifiez le champ ou la date et réessayez.","Prüfen Sie das markierte Feld oder das Datum und versuchen Sie es erneut."],
  pdf:["Choose a valid PDF up to 512 KB.","Choisissez un PDF valide de 512 Ko maximum.","Wählen Sie ein gültiges PDF mit höchstens 512 KB."],
  consent:["I agree to P-Tenq using these details to respond to my request.","J’accepte que P-Tenq utilise ces informations pour répondre à ma demande.","Ich bin damit einverstanden, dass P-Tenq diese Angaben zur Bearbeitung meiner Anfrage nutzt."],
  privacy:["Privacy information","Informations sur la confidentialité","Datenschutzhinweise"],
  choose:["Choose an option","Choisir une option","Option auswählen"], video:["Video call","Visioconférence","Videoanruf"], telephone:["Phone call","Appel téléphonique","Telefonanruf"],
  other:["Other or unsure","Autre ou à définir","Sonstiges oder noch offen"],
  prepare:["Generate scope summary","Générer le résumé du périmètre","Projektumfang zusammenfassen"],
  manual:["Submit for manual quotation","Envoyer pour un devis personnalisé","Zur Angebotsprüfung einreichen"],
  simple:["Focused","Ciblée","Klar begrenzt"], medium:["Several workflows","Plusieurs processus","Mehrere Abläufe"], hard:["Complex","Complexe","Komplex"],
  yes:["Required","Nécessaire","Erforderlich"], undecided:["To be discussed","À définir","Zu klären"],
  formMissing:["Check the missing or invalid fields before sending.","Vérifiez les champs manquants ou invalides.","Prüfen Sie fehlende oder ungültige Felder vor dem Absenden."],
} as const satisfies Record<string,Translation>;

export function intakeCopy(locale:Locale) {
  const index=({en:0,fr:1,de:2} as const)[locale];
  return {
    field:(key:IntakeField)=>fields[key][index],
    text:(key:keyof typeof interfaceCopy)=>interfaceCopy[key][index],
  };
}
