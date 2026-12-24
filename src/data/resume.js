export const resume = {
  summary:
    'Information Technology undergraduate (CGPA 9.56/10, 2nd rank in department) with hands-on experience building full-stack web applications using Python/Flask, React and PHP/SQL, and a computer vision app for wire bond inspection built with TIFR. Experienced in taking systems from backend APIs and databases through to user-facing interfaces, and containerising them with Docker.',
  education: [
    {
      degree: 'B.Tech in Information Technology',
      institution: 'Fr. C. Rodrigues Institute of Technology, Vashi',
      year: 'Aug 2023 — June 2027 (expected)',
      cgpa: '9.56 / 10',
      details:
        'Focus on Software Engineering, Full-Stack Web Development, Databases, and Data Structures & Algorithms.',
    },
    {
      degree: 'Class XII (HSC)',
      institution: 'Arya Gurukul International College, Airoli',
      year: 'May 2023',
      score: '75.83%',
    },
    {
      degree: 'Class X (ICSE)',
      institution: 'Hiranandani Foundation School, Thane',
      year: 'July 2021',
      score: '97%',
    },
  ],
  experience: [
    {
      title: 'Project Intern',
      company: 'Tata Institute of Fundamental Research (TIFR)',
      duration: 'June 2026 — Present',
      current: true,
      description:
        'Built Stephole Inspector in a team of four: an app that inspects wire bonds on CMS detector boards using computer vision.',
      responsibilities: [
        'Built an inspection pipeline that aligns a board scan, locates all 92 stepholes and checks the wires in each one',
        'Trained a YOLOv8 detector that found 783 of 790 wire sets on boards it had not seen; detecting rarer defects still needs more data',
        'Delivered it as a FastAPI web app with review tools and printable reports, packaged with Docker to run offline',
      ],
    },
    {
      title: 'Software Engineer Intern',
      company: 'InfinityPool Finnotech',
      duration: 'June 2025 — April 2026',
      distinction: 'Completed with distinction',
      distinctionNote: 'Offered an extension at the end of the internship',
      description:
        'Full-stack developer on the firm’s trading tools, working across Python/Flask APIs, React frontends and Docker.',
      responsibilities: [
        'Built a backtesting framework that lets users define an equity trading strategy and evaluate it against historical market data',
        'Built an Options Strategy Engine that automatically generates, optimises and backtests options strategies',
        'Developed React interfaces for configuring strategies and viewing the results returned by the Flask APIs',
        'Containerised both applications with Docker for a consistent environment from development to deployment',
      ],
    },
    {
      title: 'Web Development Intern (In-house)',
      company: 'Fr. CRIT, Vashi',
      duration: 'Dec 2024 — July 2025',
      description:
        'Built internal platforms used by college faculty and students for data management and fest coordination.',
      responsibilities: [
        'Built the Information Management System (IMS) for faculty and students using PHP and SQL, centralising data management and streamlining workflow between departments',
        'Designed and implemented secure web interfaces for data upload and multi-level approval workflows',
        'Developed an Event Management & Club Recruitment platform to streamline fest coordination and recruitment; later migrated part of the stack to React',
      ],
    },
  ],
  /** Campus leadership — rendered as its own block in the Resume section. */
  activities: [
    {
      role: 'Secretary, Institute Innovation Council (IIC)',
      organisation: 'Fr. CRIT',
      duration: 'June 2025 — June 2026',
      description:
        'Supported campus innovation and entrepreneurship through idea competitions, mentorship sessions and hackathons.',
    },
    {
      role: 'Member, E-Cell (Entrepreneurship Cell)',
      organisation: 'Fr. CRIT',
      duration: 'Aug 2024 — June 2026',
      description: 'Organised project competitions, outreach programmes and innovation workshops.',
    },
  ],
  achievements: [
    {
      title: '2nd rank — Information Technology Department',
      detail: 'Felicitated for the Third Year (2025–26) result',
    },
    {
      title: '3rd place — TechSparks, national level competition',
      detail: 'For the Event Management and Club Recruitment System',
    },
    {
      title: 'Smart India Hackathon',
      detail: 'Participant in the 2024 and 2025 editions',
    },
  ],
  certifications: [],
};

export default resume;
