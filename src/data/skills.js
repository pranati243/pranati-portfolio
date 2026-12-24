/**
 * Skills grouped by category, mirroring the resume's Technical Skills section.
 * Order of the keys is the render order.
 */
export const skills = {
  Languages: {
    blurb: 'Day to day, plus coursework',
    items: [
      'Python',
      'JavaScript',
      'PHP',
      'SQL',
      'C',
      'C++',
      'Java',
    ],
  },
  Frontend: {
    blurb: 'What visitors actually touch',
    items: ['React', 'HTML5', 'CSS3', 'Tailwind CSS'],
  },
  Backend: {
    blurb: 'The machinery under the surface',
    items: ['Flask', 'FastAPI', 'REST APIs', 'PHP'],
  },
  Databases: {
    blurb: 'Where everything is kept',
    items: ['MySQL', 'MongoDB'],
  },
  'Machine Learning': {
    blurb: 'Put to work in my TIFR project',
    items: ['Computer vision', 'Object detection (YOLO)', 'OpenCV'],
  },
  'DevOps & Tools': {
    blurb: 'Daily drivers',
    items: ['Docker', 'Git', 'GitHub', 'GitHub Actions (basics)', 'VS Code'],
  },
  Cloud: {
    blurb: 'Where things get deployed',
    items: ['AWS (basics)', 'GCP (basics)', 'Firebase Hosting'],
  },
};

export const skillCategories = Object.keys(skills);

/** Flat list — handy for Coral's context and for quick searching. */
export const allSkills = skillCategories.flatMap((c) => skills[c].items);

export default skills;
