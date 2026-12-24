/**
 * Static project data — bundled at build time, no database, no fetch.
 * Shape mirrors the old Mongo `Project` schema so nothing downstream changed.
 *
 * `motivation` may be a plain string or a structured object
 * ({ problem, challenge, keyLearning }); ProjectModal renders both.
 */
export const projects = [
  {
    id: 'wirebond',
    name: 'Stephole Inspector: Wire Bond Inspection using Machine Learning',
    description:
      'An app built with TIFR, in a team of four, that inspects wire bonds on CMS detector boards. Upload a scan and it locates all 92 stepholes, checks the wires in each with YOLOv8, and produces a graded report in under two minutes on an ordinary CPU.',
    techStack: ['Python', 'YOLOv8', 'OpenCV', 'PyTorch', 'FastAPI', 'Docker'],
    motivation: {
      problem:
        'Wire bonds are the fine wire connections on a CMS Live Module, and checking them for defects by eye is slow and varies from person to person. The app grades every board the same way, and a reviewer can still check or correct any result.',
      challenge:
        'Real defects are rare, so there was very little to train on. On boards it had never seen, the detector found 783 of 790 wire sets, but it still misses many smaller defects like bent wires, dust and scratches. More labelled defect data is the next step.',
      keyLearning:
        'Our original plan compared each board with a perfect “golden” image, but that flagged every region of normal boards too. Testing it on real scans early is what led us to a better method.',
    },
    order: 1,
    featured: true,
  },
  {
    id: 'options-engine',
    name: 'Equity Backtesting Framework & Options Strategy Engine',
    description:
      'Two connected trading tools on one full-stack architecture: a framework that tests equity strategies against historical market data, and an engine that automatically generates, optimises and backtests options strategies. Flask REST APIs, React interfaces, packaged with Docker.',
    techStack: ['Python', 'Flask', 'REST APIs', 'React', 'Docker'],
    githubUrl: 'https://github.com/pranati243/backtesting',
    demoUrl: 'https://options-backtest.shankh.tech/',
    motivation:
      'Built during my internship at InfinityPool Finnotech. I wanted to understand derivatives, payoff structures and risk–reward dynamics properly, so I built the thing that generates, optimises and backtests the strategies rather than just reading about them.',
    order: 2,
    featured: true,
  },
   {
    id: 'eras',
    name: 'Event Management & Club Recruitment System',
    description:
      'An internal web platform that streamlines fest coordination and club recruitment, with user authentication, live updates and an admin workflow for managing applicants. Originally built in PHP and MySQL; part of it was later rebuilt with a React frontend.',
    techStack: ['PHP', 'MySQL', 'React'],
    githubUrl: 'https://github.com/pranati243/ERAS',
    motivation:
      'This was my first full-stack project, built to replace the scattered spreadsheets and forms our clubs were using for fest coordination and recruitment. It went on to place 3rd at TechSparks, a national level competition.',
    award: '3rd place · TechSparks',
    order: 3,
    featured: true,
  },
  {
    id: 'ims',
    name: 'Information Management System (IMS) for Fr. CRIT',
    description:
      'A centralised system for managing faculty and student data, with secure interfaces for uploading information and multi-level approval workflows, improving efficiency across departments.',
    techStack: ['PHP', 'MySQL'],
    githubUrl: 'https://github.com/pranati243/IMS_25',
    demoUrl: 'https://ims-25-omega.vercel.app/',
    motivation:
      'I built this system to streamline how faculty and students manage and access college-related data, replacing fragmented manual processes with a structured, reliable, and easy-to-use digital solution. It also meant designing secure interfaces for data upload and multi-level approval workflows between departments.',
    order: 4,
    featured: true,
  },
  {
    id: 'lablink',
    name: 'LabLink: Laboratory Component Management System',
    description:
      'A Flutter and Firebase-based system that lets students check real-time availability and manage borrowing of laboratory components, solving the common problem of not knowing whether required equipment is available.',
    techStack: ['Flutter', 'Firebase', 'Dart', 'Cloud Firestore', 'Firebase Authentication'],
    githubUrl: 'https://github.com/pranati243/LabLink',
    motivation:
      'I built this to solve a real problem we faced as students — often we didn’t know whether a required lab component was available until we physically went to the lab. This system makes availability transparent, saves time during lab hours, and improves how shared resources are managed.',
    order: 5,
    featured: true,
  },
 
  
];

export default projects;
