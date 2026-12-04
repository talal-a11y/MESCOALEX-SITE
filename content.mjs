// MESCO client content — wording as received from MESCO (latest documents, 4 Dec 2026). Do not edit wording without Talal's sign-off.
export const NAV = [['Home', '/'], ['Services', '/services/'], ['News', '/news/'], ['Our Team', '/team/'], ['About', '/about/'], ['Contact Us', '/contact/']];

// Homepage "Our Expertise" — order and wording from "Homepage Structure12" (Dec). Marine Consultancy is a fixed item with no page of its own.
export const SERVICES = [
  { slug: 'claims', icon: 'anchor', name: 'Claims', overview: '24/7 local representation and emergency response for P&I Clubs, shipowners and marine insurers, including casualty attendance and claims handling' },
  { slug: 'crew-medical-repatriation', icon: 'medical', name: 'Crew', overview: 'Comprehensive crew assistance, medical coordination, repatriation and welfare services' },
  { slug: 'legal', icon: 'scales', name: 'Legal', overview: 'Maritime legal support, litigation and dispute resolution' },
  { slug: 'surveys', icon: 'clipboard', name: 'Surveys', overview: 'Independent marine and cargo surveys, inspections and factual reporting' },
  { slug: 'marine-insurance-brokerage', icon: 'shield', name: 'Marine Insurance Brokerage', overview: 'Access to comprehensive marine insurance brokerage solutions covering vessels, marine cargo equipment, warehouses, and marine facilities' },
  { slug: 'marine-consultancy', icon: 'compass', name: 'Marine Consultancy', fixed: true, overview: 'Up-to-date free technical and operational advice with tailored recommendations across all Egyptian ports' },
];

export const HOME = {
  eyebrow: 'Egypt’s Trusted Maritime Partner Since 1960',
  slogan: 'Your Maritime Interests. Our Expertise. One Trusted Partner.',
  intro: 'For more than 65 years, MESCO has supported P&I Clubs, shipowners, and marine insurers across Egypt, combining in-depth knowledge of the Egyptian shipping industry with independent expertise, responsive local representation, and integrated maritime services backed by 24/7 assistance.',
  numbers: [['65+ Years', 'Maritime Excellence'], ['24/7', 'Emergency Response'], ['All Egyptian Ports', 'Nationwide Coverage'], ['One Integrated Partner', 'Surveys • Claims • Legal • Consultancy • Crew Support']],
  helpTitle: 'Need Immediate Assistance?',
  helpSub: 'Available 24 Hours a Day. 365 Days a Year.',
  help: ['Whether you’re responding to a marine casualty, cargo incident, crew emergency, pollution event, or urgent legal matter, MESCO is ready to assist—24 hours a day, 365 days a year, across every Egyptian port.', 'Our experienced professionals coordinate rapid local attendance, surveys, legal support, claims handling, and emergency response from the first notification through to final resolution.'],
  seoTitle: 'Integrated Maritime Services in Egypt | P&I Correspondence • Marine Surveys • Claims & Legal Services • Marine Consultancy',
  seoDesc: 'MESCO is Egypt’s trusted maritime partner since 1960, providing integrated P&I correspondence, marine surveys, claims handling, maritime legal services, marine consultancy, crew, medical & repatriation services, and Suez Canal support across all Egyptian ports with 24/7 emergency response.',
  trustedTitle: 'Trusted by Leading P&I Clubs Worldwide',
  // Logos only on the site: [name, file, extension]. Files sit in the media store under clubs/. No extension = logo not collected yet (name shown).
  appointments: [
    ['UK Club', 'uk-club'], ['West of England', 'west-of-england', 'svg'], ['Japan P&I Club', 'japan-pi', 'svg'], ['NorthStandard', 'northstandard', 'svg'], ['Steamship Mutual', 'steamship-mutual', 'png'],
    ['The Shipowners’ Club', 'shipowners-club', 'svg'], ['The London P&I Club', 'london-pi', 'svg'], ['American Club', 'american-club', 'png'], ['British Marine', 'british-marine', 'svg'],
    ['Al-Bahriah Insurance & Reinsurance', 'al-bahriah'], ['Hydor P&I', 'hydor', 'svg'], ['Turk P&I Club', 'turk-pi'], ['China P&I Club', 'china-pi', 'svg'], ['TT Club', 'tt-club'],
    ['ITIC', 'itic'], ['MSIG Specialty Marine NV', 'msig', 'svg'], ['PICC', 'picc', 'svg'], ['Richards Hogg Lindley (RHL)', 'rhl', 'svg'],
  ],
  teamTitle: 'Meet Our Team',
  team: ['Behind every assignment is a multidisciplinary team of maritime lawyers, claims specialists, consultants, and crew assistance professionals committed to delivering timely, practical, and commercially focused solutions.', 'Meet the experienced professionals behind MESCO’s trusted reputation, delivering practical maritime solutions across every Egyptian port.'],
};

// Block types: p, h2, ul (list, one item per line), dl ("Title – description" list), ticks, cta [label, href?]
export const PAGES = {
  claims: {
    kicker: 'Services', title: 'Claims Services', tagline: '',
    blocks: [
      ['p', 'MESCO handles a wide range of marine claims arising from vessel operations, cargo handling, maritime incidents, and third-party liabilities. Our work focuses on establishing the circumstances of each incident, determining the extent of damage, evaluating potential liabilities, and coordinating the appropriate course of action.'],
      ['h2', 'Our Services Include:'],
      ['dl', [
        'Cargo – Handling claims involving cargo loss, damage, shortage, and contamination.',
        'Hull & Machinery – Coordination of vessel damage assessments, repairs, and related claims.',
        'Additional Incidents – Investigation of vessel collisions and contact with port facilities or other property.',
        'Stevedore Damage – Investigation of damage occurring during loading, discharging, and cargo handling operations.',
        'Pollution Claims – Handling pollution incidents and coordination with relevant local authorities and specialists.',
        'Fixed & Floating Objects (FFO) – Assessment of damage to quays, berths, cranes, and other port infrastructure.',
        'Salvage & General Average – Assistance with salvage matters and general average claims.',
        'Loss Assessment & Negotiation – Evaluation of losses, supporting documentation, and negotiations with relevant parties.',
      ]],
      ['p', 'MESCO’s claims handling approach is centered on establishing the facts, assessing exposure, and pursuing appropriate solutions in each case.'],
      ['h2', 'Need Claims Assistance?'],
      ['p', 'Whether handling cargo damage, vessel incidents, third-party liabilities, or complex maritime claims, MESCO provides independent assessment, effective claims coordination, and professional support to establish the facts, assess exposure, and protect your interests.'],
      ['cta', 'Contact Our Claims Team – Available 24/7'],
    ],
  },
  'crew-medical-repatriation': {
    kicker: 'Services', title: 'Crew & Medical Assistance', tagline: 'Professional Care. Reliable Support.',
    blocks: [
      ['p', 'MESCO provides prompt assistance in cases involving illness, injury, fatalities, medical emergencies, repatriation, and stowaway or irregular migration incidents, ensuring effective coordination from the initial response through to final resolution.'],
      ['p', 'Supported by our in-house medical consultants and an established network of hospitals, specialist physicians, and healthcare providers across Egypt, MESCO coordinates timely medical treatment, case management, transparent reporting, and continuous communication on behalf of P&I Clubs, shipowners, and marine insurers.'],
      ['p', 'Our in-house medical consultants review medical treatment and associated expenses to assess their reasonableness and accuracy. Working closely with treating physicians, hospitals, local agents, and P&I Clubs, we facilitate efficient case management, prompt resolution of crew claims, and the mitigation of potential risks.'],
      ['p', 'Where required, MESCO also coordinates medical escorts, repatriation, travel, and accommodation arrangements, ensuring that each case is handled professionally and efficiently, with crew welfare as the highest priority.'],
      ['p', 'Our approach is supported by factual reporting, clear communication, and realistic expectations.'],
      ['h2', 'Our Services Include:'],
      ['ul', ['24/7 response team trained to address the requirements and enquiries of overseas P&I Clubs', 'A team prepared to assess and manage both anticipated and unforeseen circumstances arising from each incident', 'Assistance with physical and mental illnesses and all types of injuries', 'Pre- and post-treatment care, including related logistical arrangements', 'Medical Treatment Coordination', 'Medical Cost Review & Verification', 'Fatality & Repatriation Support', 'Medical Escorts by Qualified Doctors or Nurses', 'Stowaway & Irregular Migration Assistance', 'Travel & Accommodation Arrangements', 'Close Follow-Up & Regular Reporting', 'Free Medical Consultation', 'Remote Medical Rescue', 'Access to a Network of Medical Care Providers Across Egypt', 'Onboard Medical Assistance & Services', 'Compensation Assessment for Injuries and Other Unfortunate Events']],
      ['h2', 'Need Crew or Medical Assistance?'],
      ['p', 'Whether dealing with a medical emergency, crew injury, illness, fatality, or repatriation, MESCO provides prompt coordination and professional support to ensure effective case management and protect crew welfare.'],
      ['cta', 'Contact Our Crew & Medical Assistance Team – Available 24/7'],
    ],
  },
  legal: {
    kicker: 'Services', title: 'Maritime Legal Services', tagline: 'Protecting Your Interests from Incident to Resolution',
    blocks: [
      ['p', 'When maritime incidents occur, rapid response, thorough investigations, and practical legal support are essential to protecting your interests. Acting on behalf of P&I Clubs, shipowners, insurers, and marine underwriters, MESCO provides integrated claims handling, investigations, and maritime legal services across Egypt.'],
      ['p', 'From the initial notification through to final resolution, our multidisciplinary team coordinates maritime lawyers, surveyors, claims handlers, technical experts, and relevant authorities to deliver efficient, practical, and commercially focused solutions.'],
      ['p', 'MESCO provides practical legal support across a wide range of shipping, insurance, and admiralty matters.'],
      ['h2', 'Our services include:'],
      ['ul', ['Maritime Claims Management', 'Legal Advice & Risk Assessment', 'Recovery Actions', 'Settlement Negotiations', 'Court Proceedings & Litigation', 'Regulatory & Compliance Advice', 'Admiralty Matters', 'Cargo Claims', 'Collision Claims']],
      ['h2', 'Need Immediate Claims or Legal Assistance?'],
      ['p', 'Whether responding to a routine claim or a complex maritime casualty, MESCO provides the expertise, practical support, and rapid response needed to protect your interests and achieve the best possible outcome.'],
      ['cta', 'Contact Our Claims & Legal Team – Available 24/7'],
    ],
  },
  surveys: {
    kicker: 'Services', title: 'Marine Surveys', tagline: 'Accurate Surveys. Reliable Evidence. Informed Decisions.',
    blocks: [
      ['p', 'Every marine survey conducted by MESCO has one clear objective: to establish the facts, preserve critical evidence, minimize risk, and provide reliable technical findings that support informed decisions and effective claims resolution.'],
      ['p', 'When maritime incidents occur, rapid attendance, thorough inspections, and accurate factual reporting are essential to protecting our clients’ interests. Taking the appropriate action at the earliest stage can significantly reduce exposure, strengthen the evidential position, and facilitate the successful resolution of claims and disputes.'],
      ['p', 'For more than 65 years, MESCO has provided independent marine surveying services throughout Egyptian ports. Combining extensive local knowledge with internationally recognised surveying standards, we appoint suitable surveyors and specialist surveying firms according to the nature, location, urgency, and technical requirements of each assignment. This tailored approach enables us to coordinate prompt attendance, objective assessments, practical recommendations, and comprehensive survey reports trusted by P&I Clubs, shipowners, marine insurers, charterers, cargo interests, and maritime lawyers worldwide.'],
      ['h2', 'Our Services Include:'],
      ['dl', [
        'Cargo Condition Surveys – Independent assessment of cargo condition before, during, and after loading or discharge operations.',
        'Pre-Loading & Pre-Discharging Cargo Surveys – Verification of cargo condition and suitability before loading, and assessment of cargo condition immediately prior to discharge, particularly for sensitive cargoes such as steel products, project cargo, and bagged commodities.',
        'Draft Surveys – Accurate determination of bulk cargo quantities loaded or discharged.',
        'Container Surveys – Professional on-hire, off-hire, damage, repair, and in-service container inspections conducted by qualified surveyors.',
        'On-Hire & Off-Hire Bunker Surveys – Comprehensive condition assessments to protect owners’ and charterers’ interests.',
        'Hatch & Hold Cleanliness Surveys – Verification that cargo spaces are clean, dry, and suitable for loading.',
        'Underwater Hull Inspections – Efficient underwater examinations while minimizing unnecessary operational delays.',
        'Cargo Lashing & Securing Surveys – Inspection of stowage and securing arrangements to reduce cargo and transit risks.',
        'Cargo Hold Sealing & Unsealing Supervision – Independent witnessing and verification of cargo hold sealing and unsealing operations, including seal integrity checks, seal number verification, and comprehensive documentation to preserve the chain of custody, protect cargo interests, and support potential claims.',
        'Sampling & Laboratory Analysis – Professional cargo sampling, preparation, and independent analysis.',
        'Container Inspections by IICL-Qualified Surveyors – Professional inspections performed by qualified personnel where applicable.',
        'P&I Condition Surveys – Comprehensive assessment of vessel condition and operational practices to identify deficiencies and potential P&I risks, with practical recommendations to protect Owners’ and Clubs’ interests.',
        'Hull & Machinery Surveys – Comprehensive inspection of the vessel’s hull, machinery, equipment, and related systems to assess condition, identify damage or defects, and provide practical recommendations.',
      ]],
      ['h2', 'Why Choose MESCO for Marine Surveys?'],
      ['ticks', ['65+ Years of Maritime Experience', 'Coverage Across All Egyptian Ports', 'Qualified Third-Party Surveyors', 'Careful Surveyor Selection and Appointment', 'Prompt Attendance and Coordination', 'Independent and Objective Assessments', 'Comprehensive and Reliable Survey Reports', 'Practical Technical Recommendations', '24/7 Emergency Response']],
      ['h2', 'Need a Marine Survey?'],
      ['p', 'Whether responding to an emergency, conducting a routine inspection, or supporting a complex maritime case, MESCO coordinates the appropriate surveying expertise and prompt attendance required to protect your interests and support effective case resolution.'],
      ['cta', 'Contact Our Claims Team – Available 24/7'],
    ],
  },
  'marine-insurance-brokerage': {
    kicker: 'Services', title: 'Marine Insurance Brokerage', tagline: 'The Right Coverage. The Right Partners. Your Interests Protected.',
    blocks: [
      ['p', 'As a licensed insurance broker, MESCO provides tailored insurance brokerage services, helping clients secure suitable coverage for their individual needs, assets, and risk exposures.'],
      ['p', 'With a strong understanding of the maritime industry and established relationships with leading local and international insurers, MESCO assesses insurance requirements, compares available options, and negotiates competitive terms to secure appropriate insurance solutions.'],
      ['h2', 'Insurance Coverage Includes:'],
      ['ul', ['Liability Insurance (P&I)', 'Hull & Machinery (H&M) Insurance', 'Cargo Insurance', 'Marine Cargo Equipment, Warehouses & Marine Facilities Insurance']],
      ['p', 'MESCO provides integrated marine insurance solutions designed to protect clients’ assets, cargo, liabilities, and operations throughout the maritime transport chain.'],
      ['p', 'Its services extend beyond policy placement to include insurance negotiations, policy renewals, and claims management, supporting clients throughout the process, from initial notification until claims are settled and compensation is paid.'],
      ['h2', 'Looking for Marine Insurance Solutions?'],
      ['p', 'MESCO enables clients to access a range of marine insurance brokerage services designed to address the diverse insurance needs of the maritime and commercial sectors.'],
      ['cta', 'Explore MESCO', '/about/'],
    ],
  },
};

export const ABOUT = {
  title: 'About MESCO', tagline: 'Your Maritime Interests. Our Expertise. Your Trusted Partner Across Egypt.',
  paras: [
    'Established in 1960 by Mr. Hamdy El Sabbagh, former Undersecretary of State at the Ministry of Maritime Transport and the Ministry of Finance, Middle East Survey & Control Office (MESCO) has built over 65 years of maritime expertise and professional trust. Under the leadership of Mr. Ashraf El Sabbagh, we continue to serve P&I Clubs, shipowners, marine insurers, and the international shipping community.',
    'MESCO provides P&I correspondence services for most International Group P&I Clubs, including both mutual and fixed-premium insurers.',
    'Combining independent marine surveying, claims handling, technical consultancy, medical assistance and in-house maritime legal expertise, MESCO helps clients assess liabilities, preserve evidence, manage claims exposure, and protect their commercial and legal interests.',
    'Our extensive network of experienced surveyors covers all Egyptian ports, ensuring prompt attendance, professional on-site representation, accurate reporting, and actionable recommendations for effective claims handling and informed decision-making.',
  ],
  mission: 'To deliver responsive, reliable maritime services that protect our clients’ interests through practical, professional solutions.',
  vision: 'To remain Egypt’s leading maritime service provider and the trusted partner of choice for P&I Clubs, shipowners, insurers, and the global maritime community.',
  closing: ['MESCO — Local Expertise. Your Interests Protected.', 'Complete Maritime Solutions Under One Roof'],
};

// Our Team page — grouped by department as in MESCO's "Team" document. The first group has no heading in their document.
export const TEAM_PAGE = {
  title: 'Our Team', tagline: 'Experienced Professionals. Trusted Maritime Expertise.',
  intro: ['For more than 65 years, MESCO has been supporting the international maritime industry through a multidisciplinary team of experienced professionals specializing in P&I Correspondence, Marine Surveys, Claims Handling, Maritime Legal Services, and Marine Consultancy.', 'Our commercial, technical, surveying, and legal specialists work together to deliver practical solutions, rapid response, and local expertise across all Egyptian ports.'],
};
export const TEAM = [
  { dept: '', people: [
    ['Ashraf El Sabbagh', 'Chairman', 'ashraf.sabbagh@mescoalex.com', '+20 122 213 0799'],
    ['Alaa El Sabbagh', 'Senior Claims Handler', 'alaa.sabbagh@mescoalex.com', '+20 122 234 7905'],
    ['Seif El Sabbagh', 'General Manager / Senior Claims Handler', 'seif.sabbagh@mescoalex.com', '+20 100 144 6006'],
  ] },
  { dept: 'Claims', people: [
    ['Rehab Farouk', 'Head of Crew Department', 'rehab.farouk@mescoalex.com', '+20 100 091 6071'],
    ['Sandy Aly', 'Senior Crew & People Claims Handler', 'Sandy.Aly@mescoalex.com', '+20 1111 124 271'],
    ['Nesreen Hussein', 'Senior Crew & People Claims Handler', 'Nesreene.Hussein@mescoalex.com', '+20 1559111291'],
    ['Eman Ezzo', 'Insurance Consultant / Broker', 'eman.ezzo@mescoalex.com', '+20 100 530 5009'],
  ] },
  { dept: 'Maritime Legal Department', people: [
    ['Tarek Mady', 'Head of Legal Department', 'tarekmady@mescoalex.com', '+20 100 149 3480'],
    ['Amr Ali Megahed Mahmoud', 'Senior Maritime Legal Consultant', 'amr.megahed@mescoalex.com', '+20 100 601 5660'],
    ['Moustafa Younes', 'Senior Maritime Lawyer', 'moustafa.younes@mescoalex.com', '+20 100 415 2923'],
    ['Galal Ashraf', 'Senior Maritime Lawyer', 'galal.ashraf@mescoalex.com', '+20 127 765 4404'],
    ['Mostafa Kamel', 'Maritime Lawyer', 'mostafa.kamel@mescoalex.com', '+20 101 614 8255'],
    ['Ahmed Adel Morsi', 'Senior Maritime Legal Consultant', 'ahmed.adel@mescoalex.com', '+20 1117555888'],
  ] },
  { dept: 'Port Said Branch', people: [
    ['Magdy Takla', 'General Manager', 'magdy.takla@mescoalex.com', '+20 100 919 8827'],
    ['Michael Magdy', 'Claims Executive', 'michael.magdy@mescoalex.com', '+20 120 447 8392'],
  ] },
];

// Contact Us + Send Us an Enquiry documents
export const CONTACT = {
  title: 'Contact Us', tagline: '24/7 Maritime Assistance Across Egypt',
  intro: ['Whether you require P&I correspondence, marine surveys, claims handling, crew and medical assistance, maritime legal services, or marine consultancy, MESCO provides a direct point of contact for maritime support throughout Egypt.', 'Our team is available around the clock to respond to enquiries, coordinate services, and assist with urgent maritime matters.'],
  enquiryTitle: 'Send Us an Enquiry',
  enquiry: 'For service enquiries, or general assistance, complete the form below and our team will direct your enquiry to the appropriate department.',
  offices: [
    { name: 'Alexandria Head Office', org: 'Middle East Survey & Control Office (MESCO)', address: '7 Saad Zaghloul Square, Alexandria, Egypt.', map: '7 Saad Zaghloul Square, Alexandria, Egypt', phones: ['+20 3 4868530', '+20 3 4861445', '+20 3 4854001', '+20 3 4854002'], emails: ['mesco@mescoalex.com', 'mesco@mescoegypt.com'] },
    { name: 'Port Said Branch', org: '', address: '7 El Gomhoraya Street, Sarhan Tower – First Floor, Port Said, Egypt.', map: 'Sarhan Tower, El Gomhoreya Street, Port Said, Egypt', phones: ['+20 66 3201340'], emails: ['mescopsd@mescoalex.com'] },
  ],
  emergencyTitle: 'Need Immediate Assistance?',
  emergencyLead: 'Our emergency response team is available 24/7 to assist with:',
  emergency: ['Marine Casualties & Vessel Incidents', 'Cargo & Third-Party Liability Claims', 'Marine Surveys & Investigations', 'Crew & Medical Emergencies', 'Stowaway & Irregular Migration Incidents', 'Pollution Incidents', 'Maritime Legal Assistance'],
  emergencyCta: 'Contact Our Emergency Team – Available 24/7',
  contactsTitle: '24/7 Emergency Contacts',
  contactsLead: 'For urgent assistance, contact our team directly:',
  contacts: [['Ashraf El Sabbagh', ['+20 122 213 0799']], ['Alaa El Sabbagh', ['+20 122 234 7905']], ['Seif El Sabbagh', ['+20 100 144 6006']], ['Rehab Farouk', ['+20 100 091 6071']], ['Eman Ezzo', ['+20 100 530 5009']], ['Tarek Mady', ['+20 100 149 3480']], ['Magdy Takla', ['+20 100 919 8827', '+20 122 331 3140']]],
};
