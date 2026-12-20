// Illustrative scenarios, not client case studies or guarantees of delivered results.
export type ExampleIcon = "Bell" | "CalendarDays" | "ChartNoAxesCombined" | "CheckCircle2" | "ClipboardList" | "Clock" | "Cloud" | "CreditCard" | "FileText" | "Globe" | "HardHat" | "Laptop" | "MapPin" | "MessageSquare" | "Network" | "Package" | "Radio" | "Search" | "Server" | "ShieldCheck" | "ShoppingCart" | "Smartphone" | "Truck" | "Users" | "Wrench";
export type ExampleStep = { icon: ExampleIcon; title: string; detail: string };
export type BusinessExample = { scenario: string; steps: readonly [ExampleStep, ExampleStep, ExampleStep]; outcome: string };

export const solutionExamples: Record<string, BusinessExample> = {
  "enterprise-resource-planning": {
    scenario: "A growing company wants departments to stop updating separate spreadsheets.",
    steps: [
      { icon: "ShoppingCart", title: "Sales records an order", detail: "The order enters one shared system." },
      { icon: "Package", title: "Stores checks availability", detail: "Stock and purchasing teams work from the same record." },
      { icon: "ChartNoAxesCombined", title: "Management sees progress", detail: "Managers review orders, costs and outstanding tasks." },
    ],
    outcome: "Less duplicate entry and a clearer view of day-to-day operations.",
  },
  "business-process-automation": {
    scenario: "An office wants to stop chasing paper forms and approval messages.",
    steps: [
      { icon: "FileText", title: "An employee submits a request", detail: "A digital form collects the information the manager needs." },
      { icon: "CheckCircle2", title: "The manager reviews it", detail: "The request is routed to the right approver." },
      { icon: "Bell", title: "The team receives an update", detail: "The decision and status are recorded and communicated." },
    ],
    outcome: "Fewer missed requests, with a traceable approval history.",
  },
  "project-site-management": {
    scenario: "A construction business needs to know what is happening at several sites without constant phone calls.",
    steps: [
      { icon: "HardHat", title: "Site supervisor records progress", detail: "Tasks, completed work and photos are submitted from the site." },
      { icon: "CalendarDays", title: "Project manager reviews the plan", detail: "The manager checks deadlines, resources and reported issues." },
      { icon: "ChartNoAxesCombined", title: "Leadership sees the status", detail: "A shared report highlights delays and decisions needed." },
    ],
    outcome: "Better visibility of work in progress, responsibilities and potential delays.",
  },
  "procurement-supply-chain": {
    scenario: "A company wants to buy materials without losing track of requests, suppliers or deliveries.",
    steps: [
      { icon: "ClipboardList", title: "Staff request materials", detail: "The quantity, reason and project are captured." },
      { icon: "CheckCircle2", title: "Purchasing and finance review", detail: "Authorized staff compare supplier offers and approve the order." },
      { icon: "Truck", title: "Stores records delivery", detail: "Received goods are matched against the approved order." },
    ],
    outcome: "Purchases are easier to follow from request to delivery.",
  },
  "ai-business-assistants": {
    scenario: "An employee needs fast answers from approved company information.",
    steps: [
      { icon: "MessageSquare", title: "Staff ask a question", detail: "For example, they ask about a leave policy or internal process." },
      { icon: "Search", title: "The assistant looks up approved records", detail: "It retrieves permitted information and presents relevant context." },
      { icon: "Users", title: "A person reviews important decisions", detail: "Sensitive, unclear or consequential requests can be escalated." },
    ],
    outcome: "Less time spent searching documents, without replacing human judgment.",
  },
  "business-intelligence-analytics": {
    scenario: "A shop owner wants to know what sells well and where money is going.",
    steps: [
      { icon: "FileText", title: "Sales and cost records are collected", detail: "Approved data from sales and expense systems is prepared." },
      { icon: "ChartNoAxesCombined", title: "Reports show performance", detail: "The owner compares trends by product, location or period." },
      { icon: "Search", title: "Management investigates changes", detail: "The team checks the underlying records before acting." },
    ],
    outcome: "Faster access to useful business information and more informed decisions.",
  },
  "document-intelligence": {
    scenario: "An office receives invoices, receipts and forms from many different sources.",
    steps: [
      { icon: "FileText", title: "Staff upload a document", detail: "A permitted file is added to the document system." },
      { icon: "Search", title: "Relevant details are extracted", detail: "The system identifies fields such as amounts, dates and references for review." },
      { icon: "CheckCircle2", title: "A person confirms the information", detail: "Verified details are stored so the team can find them later." },
    ],
    outcome: "Less repetitive typing and easier retrieval of document records.",
  },
  "predictive-analytics": {
    scenario: "A retailer wants to prepare for busy periods without relying entirely on guesswork.",
    steps: [
      { icon: "CalendarDays", title: "Gather historical sales records", detail: "Past sales and relevant seasonal information are reviewed." },
      { icon: "ChartNoAxesCombined", title: "Estimate future demand", detail: "A model produces an estimate with uncertainty and limitations." },
      { icon: "Package", title: "The manager plans stock", detail: "The forecast informs purchasing alongside current supplier and store conditions." },
    ],
    outcome: "A stronger basis for planning, not a guarantee of future results.",
  },
  "digital-commerce-payments": {
    scenario: "A customer wants to order items from a business without visiting the store first.",
    steps: [
      { icon: "Smartphone", title: "Browse and place an order", detail: "Customers select available products and delivery or pickup options." },
      { icon: "CreditCard", title: "Pay through a supported provider", detail: "Payment status is confirmed using the provider's verified response." },
      { icon: "Package", title: "Staff prepare the order", detail: "The business checks payment and stock, then fulfills the order." },
    ],
    outcome: "A more convenient buying experience and fewer manual order updates.",
  },
  "customer-relationship-management": {
    scenario: "A small sales team wants to remember every customer conversation and follow-up.",
    steps: [
      { icon: "Users", title: "Log a customer enquiry", detail: "Staff record contact details and what the customer requested." },
      { icon: "CalendarDays", title: "Assign a follow-up", detail: "The responsible person receives a reminder and records the conversation." },
      { icon: "ChartNoAxesCombined", title: "Review sales opportunities", detail: "Managers see open enquiries, next steps and completed sales." },
    ],
    outcome: "Fewer forgotten leads and more consistent customer communication.",
  },
  "omnichannel-customer-support": {
    scenario: "A business receives customer questions through several communication channels.",
    steps: [
      { icon: "MessageSquare", title: "A customer sends a question", detail: "Messages arrive from supported, connected channels." },
      { icon: "Users", title: "A staff member handles the case", detail: "The team sees the conversation and records who is responsible." },
      { icon: "CheckCircle2", title: "The customer receives a response", detail: "The answer and case status are saved for future reference." },
    ],
    outcome: "Less duplicated work and a clearer view of unresolved customer requests.",
  },
  "booking-reservation-systems": {
    scenario: "A salon, clinic or hotel wants to manage bookings without overbooking.",
    steps: [
      { icon: "CalendarDays", title: "A customer chooses a time", detail: "The customer views available slots and submits a request." },
      { icon: "CheckCircle2", title: "The system checks availability", detail: "The booking is confirmed according to your scheduling rules." },
      { icon: "Bell", title: "The team and customer are notified", detail: "Staff can see the schedule and send approved reminders." },
    ],
    outcome: "A clearer calendar and fewer conflicting reservations.",
  },
  "human-resource-management": {
    scenario: "An HR team wants employee records and leave requests in one organized place.",
    steps: [
      { icon: "Users", title: "HR maintains employee records", detail: "Authorized staff update employment and contact information." },
      { icon: "CalendarDays", title: "An employee requests leave", detail: "The request goes to the appropriate reviewer." },
      { icon: "CheckCircle2", title: "HR sees the decision", detail: "Approved leave updates the appropriate records under company policy." },
    ],
    outcome: "Easier employee administration and a clearer history of HR decisions.",
  },
  "smart-attendance-workforce": {
    scenario: "A manager wants accurate shifts and attendance records without sorting paper sheets.",
    steps: [
      { icon: "CalendarDays", title: "Staff see their assigned shifts", detail: "The schedule is shared with employees through approved access." },
      { icon: "Clock", title: "Workers record attendance", detail: "Check-in and check-out use the agreed attendance method." },
      { icon: "ClipboardList", title: "A supervisor checks timesheets", detail: "Exceptions are reviewed before payroll or reporting." },
    ],
    outcome: "More organized attendance records with a human review of exceptions.",
  },
  "field-service-management": {
    scenario: "A maintenance company needs to coordinate technicians visiting multiple customer sites.",
    steps: [
      { icon: "ClipboardList", title: "Dispatch assigns a job", detail: "The technician receives a work order and the necessary details." },
      { icon: "Wrench", title: "Technician records the visit", detail: "The worker logs tasks, notes and permitted evidence on a mobile device." },
      { icon: "CheckCircle2", title: "The office reviews completion", detail: "Staff confirm the work and schedule any required follow-up." },
    ],
    outcome: "Less confusion about job assignments and completed work.",
  },
  "digital-workplace-collaboration": {
    scenario: "Teams in different offices struggle to find the latest document or decision.",
    steps: [
      { icon: "Users", title: "Create a shared team workspace", detail: "Employees get access based on their role." },
      { icon: "FileText", title: "Collaborate on documents and tasks", detail: "The team uses shared files, comments and task records." },
      { icon: "CheckCircle2", title: "Everyone sees agreed updates", detail: "Staff can review the latest approved version and ownership." },
    ],
    outcome: "Fewer scattered files and clearer collaboration between teams.",
  },
  "fleet-dispatch-management": {
    scenario: "A transport business wants to coordinate drivers and know which vehicles are available.",
    steps: [
      { icon: "Truck", title: "Dispatch selects a vehicle", detail: "Staff check vehicle availability, driver assignments and trip details." },
      { icon: "MapPin", title: "Record trip progress", detail: "Drivers or approved tracking sources provide status updates." },
      { icon: "ClipboardList", title: "Review completed trips", detail: "Managers review journey records, service needs and exceptions." },
    ],
    outcome: "Better visibility of vehicle use and delivery responsibilities.",
  },
  "smart-inventory-management": {
    scenario: "A store owner wants to know which products are available and when to reorder.",
    steps: [
      { icon: "Package", title: "Record incoming goods", detail: "Staff enter or scan stock when it arrives." },
      { icon: "ShoppingCart", title: "Update stock after sales", detail: "Sales and other stock movements update the recorded quantity." },
      { icon: "Bell", title: "Review low-stock products", detail: "Authorized staff use reorder information to plan purchases." },
    ],
    outcome: "Fewer stock-record discrepancies and more informed replenishment.",
  },
  "asset-equipment-tracking": {
    scenario: "A construction or rental company wants to know who has each piece of equipment.",
    steps: [
      { icon: "Wrench", title: "Register equipment", detail: "Staff record identification, location and condition." },
      { icon: "Users", title: "Assign or transfer equipment", detail: "The responsible person confirms a handover." },
      { icon: "CalendarDays", title: "Plan maintenance", detail: "Service dates and reported issues help managers schedule checks." },
    ],
    outcome: "A clearer record of equipment location, responsibility and maintenance.",
  },
  "iot-remote-monitoring": {
    scenario: "A facility needs to notice changes in equipment conditions without constant manual checks.",
    steps: [
      { icon: "Radio", title: "Connect compatible sensors", detail: "Approved devices measure relevant conditions, such as temperature." },
      { icon: "ChartNoAxesCombined", title: "View incoming readings", detail: "The monitoring screen shows readings from connected devices." },
      { icon: "Bell", title: "Investigate an alert", detail: "When a configured limit is reached, staff check the equipment and respond." },
    ],
    outcome: "Earlier awareness of unusual conditions when devices and connectivity work.",
  },
  "connected-it-infrastructure": {
    scenario: "Imagine a growing office where staff use different computers, struggle to share files and regularly call for IT help.",
    steps: [
      { icon: "Laptop", title: "Employees connect and sign in", detail: "Staff use approved accounts and a reliable office network to reach the tools they need." },
      { icon: "Network", title: "Computers and shared resources work together", detail: "Files, printers and business applications can be accessed by permitted users." },
      { icon: "ShieldCheck", title: "IT manages the setup", detail: "An authorized administrator reviews accounts, connected equipment and access or network issues." },
    ],
    outcome: "A workplace where staff can find what they need, share resources and get support more easily.",
  },
  "cloud-digital-modernization": {
    scenario: "A business wants to move away from an old application that only works on one office computer.",
    steps: [
      { icon: "Server", title: "Review the current system", detail: "Identify what data, applications and access must be preserved." },
      { icon: "Cloud", title: "Move the appropriate services", detail: "Plan, test and migrate the agreed components to a suitable cloud environment." },
      { icon: "CheckCircle2", title: "Staff use the updated application", detail: "Confirm access, functionality, backups and operational support." },
    ],
    outcome: "A more manageable system that can support approved users in different locations.",
  },
  "cybersecurity-access-control": {
    scenario: "A company needs to ensure only the right people can open sensitive business records.",
    steps: [
      { icon: "Users", title: "Define staff roles", detail: "Decide which information employees, managers and administrators need." },
      { icon: "ShieldCheck", title: "Apply appropriate safeguards", detail: "Configure access permissions, stronger sign-in and relevant security checks." },
      { icon: "ClipboardList", title: "Review and maintain access", detail: "Authorized staff review changes, suspicious events and departing employees." },
    ],
    outcome: "Better control over who accesses company information, with security measures tailored to risk.",
  },
  "business-continuity-recovery": {
    scenario: "A business wants to be prepared if a computer fails or important files become unavailable.",
    steps: [
      { icon: "FileText", title: "Identify important records", detail: "Agree which information and functions the business depends on." },
      { icon: "Cloud", title: "Create and test backups", detail: "Keep appropriate protected copies and check that restoration works." },
      { icon: "CheckCircle2", title: "Follow a recovery plan", detail: "If there is an interruption, authorized staff restore agreed systems and verify them." },
    ],
    outcome: "A clearer recovery process and reduced dependence on a single device or copy.",
  },
};

export const serviceExamples: Record<string, BusinessExample> = {
  "SVC-001": {
    scenario: "A business has an important process that spreadsheets and off-the-shelf tools cannot handle well.",
    steps: [
      { icon: "ClipboardList", title: "Map the daily work", detail: "Identify who uses the process and what needs to happen." },
      { icon: "Laptop", title: "Build the right application", detail: "Develop screens, data records and rules that fit the agreed workflow." },
      { icon: "CheckCircle2", title: "Test with actual users", detail: "Check the application against real tasks before release." },
    ],
    outcome: "A tailored tool that helps the team carry out its day-to-day work.",
  },
  "SVC-002": {
    scenario: "A company wants customers to discover its services and make enquiries online.",
    steps: [
      { icon: "Globe", title: "Plan the website", detail: "Identify what visitors need to know and which actions they should take." },
      { icon: "Laptop", title: "Create the pages and forms", detail: "Build responsive pages, readable content and approved contact or enquiry routes." },
      { icon: "CheckCircle2", title: "Test and publish", detail: "Check phones, desktops and forms before going live." },
    ],
    outcome: "A professional online presence that helps customers understand and contact the business.",
  },
  "SVC-003": {
    scenario: "A field team needs to record work while away from the office.",
    steps: [
      { icon: "Smartphone", title: "Open the mobile app", detail: "Staff see their assigned tasks and required information." },
      { icon: "FileText", title: "Record updates", detail: "The team enters progress, notes or permitted photos." },
      { icon: "CheckCircle2", title: "Review records", detail: "Authorized office staff see submitted information when it is available." },
    ],
    outcome: "A more convenient way to complete work on mobile devices.",
  },
  "SVC-004": {
    scenario: "An office wants to reduce time spent answering repetitive questions or sorting data.",
    steps: [
      { icon: "MessageSquare", title: "Identify repetitive tasks", detail: "Agree where assistance or automation would be useful." },
      { icon: "Laptop", title: "Build a focused workflow", detail: "Connect permitted information and rules, with checks for uncertain results." },
      { icon: "Users", title: "Keep people in control", detail: "Staff review important outputs and exceptions." },
    ],
    outcome: "Less repetitive work, with safeguards around decisions and information.",
  },
  "SVC-005": {
    scenario: "Imagine a growing office where staff use different computers, struggle to share files and regularly call for IT help.",
    steps: [
      { icon: "Laptop", title: "Employees connect and sign in", detail: "Staff use approved accounts and a reliable office network to reach the tools they need." },
      { icon: "Network", title: "Computers and shared resources work together", detail: "Files, printers and business applications can be accessed by permitted users." },
      { icon: "ShieldCheck", title: "IT manages the setup", detail: "An authorized administrator reviews accounts, connected equipment and access or network issues." },
    ],
    outcome: "A workplace where staff can find what they need, share resources and get support more easily.",
  },
  "SVC-006": {
    scenario: "A company needs to ensure only the right people can open sensitive business records.",
    steps: [
      { icon: "Users", title: "Define staff roles", detail: "Decide which information employees, managers and administrators need." },
      { icon: "ShieldCheck", title: "Apply appropriate safeguards", detail: "Configure access permissions, stronger sign-in and relevant security checks." },
      { icon: "ClipboardList", title: "Review and maintain access", detail: "Authorized staff review changes, suspicious events and departing employees." },
    ],
    outcome: "Better control over who accesses company information, with security measures tailored to risk.",
  },
  "SVC-007": {
    scenario: "A business wants its application to run reliably beyond a developer's laptop.",
    steps: [
      { icon: "Server", title: "Review the application", detail: "Check its hosting, data, access and deployment requirements." },
      { icon: "Cloud", title: "Set up an appropriate environment", detail: "Configure the agreed hosting and deployment process." },
      { icon: "CheckCircle2", title: "Test each release", detail: "Verify the application, monitoring and recovery arrangements." },
    ],
    outcome: "A documented and more manageable deployment process.",
  },
  "SVC-008": {
    scenario: "A business has a website or app that customers find confusing.",
    steps: [
      { icon: "Users", title: "Understand the users", detail: "Identify the tasks people need to complete and where they struggle." },
      { icon: "Laptop", title: "Prototype a clearer interface", detail: "Design screens and navigation that make those tasks easier." },
      { icon: "CheckCircle2", title: "Test the design", detail: "Observe users completing tasks and refine the interface." },
    ],
    outcome: "A more understandable experience with fewer unnecessary steps.",
  },
  "SVC-009": {
    scenario: "A shop owner wants to know what sells well and where money is going.",
    steps: [
      { icon: "FileText", title: "Sales and cost records are collected", detail: "Approved data from sales and expense systems is prepared." },
      { icon: "ChartNoAxesCombined", title: "Reports show performance", detail: "The owner compares trends by product, location or period." },
      { icon: "Search", title: "Management investigates changes", detail: "The team checks the underlying records before acting." },
    ],
    outcome: "Faster access to useful business information and more informed decisions.",
  },
  "SVC-010": {
    scenario: "A business wants to choose technology without paying for tools it does not need.",
    steps: [
      { icon: "Users", title: "Discuss goals and challenges", detail: "Review existing tools, budget, staff needs and constraints." },
      { icon: "Search", title: "Compare practical options", detail: "Assess possible approaches and their trade-offs." },
      { icon: "ClipboardList", title: "Agree a roadmap", detail: "Prioritize realistic next steps, costs and responsibilities." },
    ],
    outcome: "A clearer plan for technology investments and implementation.",
  },
  "SVC-011": {
    scenario: "A company has software or computer equipment that needs ongoing care.",
    steps: [
      { icon: "MessageSquare", title: "Report an issue", detail: "Users describe the problem and its impact through an agreed channel." },
      { icon: "Wrench", title: "Investigate and address the problem", detail: "Support staff diagnose the issue and carry out authorized changes." },
      { icon: "CheckCircle2", title: "Verify the fix", detail: "Check the affected workflow and document the resolution." },
    ],
    outcome: "A more organized approach to keeping systems usable and supported.",
  },
  "SVC-012": {
    scenario: "A team wants to become more confident using software or building digital tools.",
    steps: [
      { icon: "Users", title: "Identify learning needs", detail: "Agree the audience, current skills and practical objectives." },
      { icon: "Laptop", title: "Practise with guided exercises", detail: "Participants work through relevant tasks and examples." },
      { icon: "CheckCircle2", title: "Review understanding", detail: "The instructor checks progress and identifies next steps." },
    ],
    outcome: "Practical learning that supports everyday technology skills.",
  },
};
