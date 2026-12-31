/* ==========================================================================
   Tout ce qui est personnel se modifie ici, sans toucher au reste du code.
   ========================================================================== */
window.CONTENU = {
  // Coordonnées affichées dans la section Contact. Une valeur vide n'est pas affichée.
  email: 'tchomne@gmail.com',
  liens: { LinkedIn: 'https://www.linkedin.com/in/ghislain-tchomne-88962a1a8', GitHub: '' },

  // [nom affiché, clé de l'icône dans js/icones.js, précision facultative]
  competences: {
    'Science des données': [['Python', 'python'], ['R', 'r'], ['Hadoop', 'hadoop'], ['Databricks', 'databricks'], ['Bases de données', 'bdd'], ['Apprentissage machine', 'cerveau']],
    'Cybersécurité': [['Forensique et réponse aux incidents', 'loupe'], ['Sauvegarde et reprise', 'bouclier'], ['Renseignement sur les menaces', 'radar', 'Cours en cours'], ['Sécurité de l\'Internet des objets', 'puce', 'Cours en cours']],
    'Systèmes et infonuage': [['Linux', 'linux'], ['Windows Server', 'windows'], ['Réseaux LAN, WAN, VPN', 'cisco'], ['AWS', 'aws'], ['Docker', 'docker'], ['Kubernetes', 'kubernetes']],
    'Développement': [['Java', 'java'], ['PHP', 'php'], ['Visual Basic .NET', 'dotnet']],
  },

  // dessin : 'reseau', 'reprise' ou 'formation' (js/app.js). Ou bien image : 'img/projet.webp'. lien est facultatif.
  projets: [
    { titre: 'Relier 28 centres', dates: '2006 à 2012', dessin: 'reseau', texte: 'Serveurs Windows et Linux, réseaux LAN/WAN et VPN : installation, configuration et administration pour 28 centres de production répartis sur le territoire.' },
    { titre: 'Garder les bases disponibles', dates: '2012 à 2025', dessin: 'reprise', texte: 'Bases de données et applications critiques : sauvegardes planifiées, plans de reprise et tests de simulation réguliers.' },
    { titre: 'Former les utilisateurs', dates: '2012 à 2025', dessin: 'formation', texte: 'Conception et animation de plusieurs projets de formation informatique, avec procédures et manuels rédigés pour des non-spécialistes.' },
  ],

  // Du plus récent au plus ancien.
  parcours: {
    'Expérience': [
      { dates: 'Avril à août 2026', titre: 'Préposé au recensement', lieu: 'Statistique Canada', texte: 'Assistance téléphonique aux répondants, puis traitement et validation des questionnaires selon les normes de qualité et de confidentialité.' },
      { dates: '2012 à 2025', titre: 'Analyste des données et administrateur de bases de données', lieu: 'High Tech Telesoft S.A.', texte: 'Disponibilité et sécurité des bases critiques, projets d\'infrastructure, direction d\'équipes techniques et coordination de 28 centres de ressources.' },
      { dates: '2006 à 2012', titre: 'Administrateur systèmes et réseaux', lieu: 'High Tech Telesoft S.A.', texte: 'Serveurs, réseaux, mesures de sécurité, sauvegarde et restauration. Participation au projet d\'appui aux NTIC du ministère des Transports.' },
    ],
    'Formation': [
      { dates: 'Depuis septembre 2025', titre: 'Maîtrise en informatique', lieu: 'Université du Québec en Outaouais (UQO)', texte: 'Profil professionnel avec stage. Fouille de données, statistiques, apprentissage machine, mégadonnées, cybermenaces et forensique numérique.' },
      { dates: '2015 à 2017', titre: 'MBA', texte: 'Option technique de gestion des PME/PMI' },
      { dates: '2008 à 2010', titre: 'Master II', texte: 'Gestion des projets informatiques' },
      { dates: '2004 à 2006', titre: 'Licence de technologie', lieu: 'IUT, Douala', texte: 'Génie informatique' },
      { dates: '2000 à 2003', titre: 'Brevet de technicien supérieur', texte: 'Informatique de gestion' },
    ],
  },
  perfectionnement: [['CCNA, Cisco', '2004'], ['Préparation LPI, Linux', '2007'], ['Formation ITIL', '2012'], ['Formation PMP', '2015'], ['Préparation AWS Solutions Architect', '2025']],
};
