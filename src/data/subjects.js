export function isVideoUnit(unit) {
  return unit.type === 'video' || unit.type === 'youtube' || Boolean(unit.videoUrl);
}

export function isStudyProgressUnit(unit) {
  const isQuestionPaper = /\b(?:question papers?|previous year papers?)\b/i.test(unit.name);
  return !isVideoUnit(unit) && unit.type !== 'external-links' && !isQuestionPaper;
}

export function supportsStudyProgress(category) {
  return !['calendar', 'syllabus', 'timetable', 'question-paper'].includes(category);
}

export const subjects = [
  {
    id: 'cp',
    code: 'CP',
    name: 'Competitive Programming',
    desc: '',
    category: 'theory',
    pdfDir: 'cp',
    color: '#4F8EF7',
    bg: 'rgba(79,142,247,0.15)',
    icon: '⚙️',
    units: [
      { id: 'unit1', name: 'Unit 1', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155889/unit1_tamj68' },
      { id: 'unit2', name: 'Unit 2', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155895/unit2_d6x59y' },
      { id: 'unit3', name: 'Unit 3', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155899/unit3_doj3zj' },
      { id: 'unit4', name: 'Unit 4', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155898/unit4_hxwwu0' },
      { id: 'unit5', name: 'Unit 5', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155894/unit5_mw0laj' },
      { id: 'q', name: 'Previous Year Papers', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155899/q_zrtcfr' }
    ],
  },
  {
    id: 'cc',
    code: 'CC',
    name: 'Cloud Computing',
    desc: '',
    category: 'theory',
    pdfDir: 'cc',
    color: '#7C3AED',
    bg: 'rgba(124,58,237,0.15)',
    icon: '☁️',
    units: [
      { id: 'unit1', name: 'Unit 1', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155870/unit1_ngcmy3' },
      { id: 'unit2', name: 'Unit 2', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155875/unit2_flm9nq' },
      { id: 'unit3', name: 'Unit 3', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155863/unit3_johcc3' },
      { id: 'unit4', name: 'Unit 4', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155863/unit4_x3xcnu' },
      { id: 'unit5', name: 'Unit 5', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155866/unit5_cfgle9' },
      { id: 'q', name: 'Previous Year Papers', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155883/q' }
    ],
  },
  {
    id: 'mwt',
    code: 'MWT',
    name: 'Middleware Technologies',
    desc: '',
    category: 'theory',
    pdfDir: 'mwt',
    color: '#10B981',
    bg: 'rgba(16,185,129,0.15)',
    icon: '📡',
    units: [
      { id: 'unit1', name: 'Unit 1', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155967/unit1_lsb5vq' },
      { id: 'unit2', name: 'Unit 2', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155969/unit2_icptrl' },
      { id: 'unit3', name: 'Unit 3', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155987/unit3_bkjo94' },
      { id: 'unit4', name: 'Unit 4', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155979/unit4_d6urae' },
      { id: 'unit5', name: 'Unit 5', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155990/unit5_xgbds1' },
      {
        id: 'codes',
        name: 'Codes',
        topic: 'Code Files',
        topics: 'Download Rabbitmq.zip, prometheus.zip and view Elasticsearch PDF',
        resources: [
          {
            id: 'rabbitmq',
            name: 'Rabbitmq',
            topic: 'Rabbitmq ZIP File',
            fileName: 'Rabbitmq.zip',
            fileUrl: 'https://res.cloudinary.com/vunycbnq/raw/upload/v1783155966/Rabbitmq_ge4szp.zip',
            canPreview: false,
          },
          {
            id: 'prometheus',
            name: 'Prometheus',
            topic: 'Prometheus ZIP File',
            fileName: 'prometheus.zip',
            fileUrl: 'https://res.cloudinary.com/vunycbnq/raw/upload/v1783155964/prometheus_de9srg.zip',
            canPreview: false,
          },
          {
            id: 'elasticsearch',
            name: 'Elasticsearch',
            topic: 'Elasticsearch PDF',
            fileName: 'elasticsearch.pdf',
            fileUrl: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155972/elasticsearch_aryous',
            canPreview: true,
          },
        ],
      },
    ],
  },
  {
    id: 'iot',
    code: 'IoT',
    name: 'Internet of Things',
    desc: '',
    category: 'theory',
    pdfDir: 'iot',
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.15)',
    icon: '🔌',
    units: [
      { id: 'unit1', name: 'Unit 1', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155938/unit1_zqkqmr' },
      { id: 'unit2', name: 'Unit 2', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155929/unit2_vxwloz' },
      { id: 'unit3', name: 'Unit 3', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155928/unit3_dsm4z2' },
      { id: 'unit4', name: 'Unit 4', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155940/unit4_umbq4q' },
      { id: 'unit5', name: 'Unit 5', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155935/unit5_p6ccvk' },
      { id: 'q', name: 'Previous Year Papers', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155948/q_mytz4j' }
    ],
  },
  {
    id: 'cs',
    code: 'CS',
    name: 'Cyber Security',
    desc: '',
    category: 'theory',
    pdfDir: 'cs',
    color: '#EF4444',
    bg: 'rgba(239,68,68,0.15)',
    icon: '🔒',
    units: [
      { id: 'unit1', name: 'Unit 1', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155920/unit1_csfvyf' },
      { id: 'unit2', name: 'Unit 2', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155905/unit2_dahdqm' },
      { id: 'unit3', name: 'Unit 3', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155906/unit3_itlq2j' },
      { id: 'unit4', name: 'Unit 4', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155907/unit4_kydktd' },
      { id: 'unit5', name: 'Unit 5', topic: '', topics: '', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155907/unit5_od6ny3' },
    ],
  }
];
export const subjectsThreeOne = [
  {
    id: 'se',
    code: 'SE',
    name: 'Software Engineering',
    desc: '',
    category: 'theory',
    pdfDir: 'se',
    color: '#2563EB',
    bg: 'rgba(37,99,235,0.15)',
    icon: '💻',
    units: [
      { id: 'unit1', name: 'Unit 1', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787899828/Unit_1_xgncqf.pdf' },
      { id: 'unit2', name: 'Unit 2', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787900359/Unit_2_gafu5d.pdf' },
      { id: 'unit3', name: 'Unit 3', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787900611/Unit_3_tzl7v3.pdf' },
      { id: 'unit4', name: 'Unit 4', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787899819/Unit_4_oytssq.pdf' },
      { id: 'unit5', name: 'Unit 5', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787899792/Unit_5_rrfyoz.pdf' },
    ],
  },
  {
    id: 'daa',
    code: 'DAA',
    name: 'Design and Analysis of Algorithms',
    desc: '',
    category: 'theory',
    pdfDir: 'daa',
    color: '#7C3AED',
    bg: 'rgba(124,58,237,0.15)',
    icon: '⚙️',
    units: [
      { id: 'unit1', name: 'Unit 1', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787899492/UNIT-1_DAA_Notes_zbuavt.pdf' },
      { id: 'unit2', name: 'Unit 2', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787899491/UNIT-2_DAA_Notes_hsa2gv.pdf' },
      { id: 'unit3', name: 'Unit 3', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787899497/UNIT-3_DAA_Notes_gozquq.pdf' },
      { id: 'unit4', name: 'Unit 4', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787899489/UNIT-4_DAA_Notes_glczjm.pdf' },
      { id: 'unit5', name: 'Unit 5', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787899489/UNIT-5_DAA_Notes_pth9ei.pdf' },
    ],
  },
  {
    id: 'cn',
    code: 'CN',
    name: 'Computer Networks',
    desc: '',
    category: 'theory',
    pdfDir: 'cn',
    color: '#059669',
    bg: 'rgba(5,150,105,0.15)',
    icon: '🌐',
    units: [
      { id: 'unit1', name: 'Unit 1', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787900817/Unit_1_Notes_oncezx.pdf' },
      { id: 'unit2', name: 'Unit 2', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787900805/Unit_2_Notes_u6qrby.pdf' },
      { id: 'unit3', name: 'Unit 3', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787900817/Unit_3_Notes_m4ymcc.pdf' },
      { id: 'unit4', name: 'Unit 4', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787900811/Unit_4_Notes_eq0sqx.pdf' },
      { id: 'unit5', name: 'Unit 5', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787900824/Unit_5_Notes_rohz3a.pdf' },
    ],
  },
  {
    id: 'wt',
    code: 'WT',
    name: 'Web Technologies',
    desc: '',
    category: 'theory',
    pdfDir: 'wt',
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.15)',
    icon: '🕸️',
    units: [
      { id: 'unit1', name: 'Unit 1', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787901127/Unit_1_dtooqy.pdf' },
      { id: 'unit2', name: 'Unit 2', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787901593/WT_Unit_2_op3j0o.pdf'},
      { id: 'unit3', name: 'Unit 3', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787901093/Unit_3_icqdbz.pdf' },
      { id: 'unit4', name: 'Unit 4', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787901131/Unit_4_zuhkqi.pdf' },
      { id: 'unit5', name: 'Unit 5', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787901124/Unit_5_fpp1io.pdf' },
    ],
  },
  {
    id: 'ai',
    code: 'AI',
    name: 'Artificial Intelligence',
    desc: '',
    category: 'theory',
    pdfDir: 'ai',
    color: '#DC2626',
    bg: 'rgba(220,38,38,0.15)',
    icon: '🤖',
    units: [
      { id: 'unit1', name: 'Unit 1', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787901791/AI_U1_Handouts_xrs6ut.pdf' },
      { id: 'unit2', name: 'Unit 2', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787901784/AI-UNIT2_s8uaxj.pdf'},
      { id: 'unit3', name: 'Unit 3', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787901924/AI-UNIT3_uwqv3v.pdf' },
      { id: 'unit4', name: 'Unit 4', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787902006/AI_U4_Handouts_rrlmdo.pdf' },
      { id: 'unit5', name: 'Unit 5', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787901996/AI_U5_Handouts_jsqbd9.pdf' },],
  },
];

export const syllabusSubjectsTwoTwo = [
  {
    id: 'all-subjects-syllabus-2-2',
    code: 'ALL SY',
    name: 'All Subjects Syllabus',
    desc: '',
    category: 'syllabus',
    pdfDir: 'sy-2-2',
    color: '#4F8EF7',
    bg: 'rgba(79,142,247,0.15)',
    icon: '📄',
    units: [
       {
        id: 'syllabus',
        name: 'Syllabus',
        topic: 'All Subjects Syllabus PDF',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787973346/KR23_CSE_II_YEAR_SYLLABUS_ubqsio.pdf',
      },
    ],
  },
];

export const syllabusSubjectsTwoOne = [
  {
    id: 'all-subjects-syllabus-2-1',
    code: 'ALL SY',
    name: 'All Subjects Syllabus',
    desc: '',
    category: 'syllabus',
    pdfDir: 'sy-2-1',
    color: '#4F8EF7',
    bg: 'rgba(79,142,247,0.15)',
    icon: '📄',
    units: [
      {
        id: 'syllabus',
        name: 'Syllabus',
        topic: 'All Subjects Syllabus PDF',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787973346/KR23_CSE_II_YEAR_SYLLABUS_ubqsio.pdf',
      },
    ],
  },
];

export const subjectsTwoOne = [
  {
    id: 'de',
    code: 'DE',
    name: 'Digital Electronics',
    desc: '',
    category: 'theory',
    pdfDir: 'de',
    color: '#06B6D4',
    bg: 'rgba(6,182,212,0.15)',
    icon: '🔌',
    units: [
      { id: 'unit1', name: 'Unit 1', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787976526/DE-UNIT-1_nifp1n.pdf' },
      { id: 'unit2', name: 'Unit 2', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787976524/DE-UNIT-2_eblidj.pdf' },
      { id: 'unit3', name: 'Unit 3', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787976541/DE-UNIT-3_ns4jzy.pdf' },
      { id: 'unit4', name: 'Unit 4', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787976526/DE-UNIT-4_gna5tk.pdf' },
      { id: 'unit5', name: 'Unit 5', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787976522/DE-UNIT-5_yinwlv.pdf' },
    ],
  },
  {
    id: 'dbms',
    code: 'DBMS',
    name: 'Database Management System',
    desc: '',
    category: 'theory',
    pdfDir: 'dbms',
    color: '#8B5CF6',
    bg: 'rgba(139,92,246,0.15)',
    icon: '🗄️',
    units: [
      { id: 'unit1', name: 'Unit 1', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787975623/DBMS_UNIT-1_NOTES_pbrece.pdf' },
      { id: 'unit2', name: 'Unit 2', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787975626/DBMS_UNIT-2_Notes_vyqnjx.pdf' },
      { id: 'unit3', name: 'Unit 3', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787975633/DBMS_UNIT-3_NOTES_blmsn4.pdf' },
      { id: 'unit4', name: 'Unit 4', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787975622/DBMS_UNIT-4_Notes_gcpbgj.pdf' },
      { id: 'unit5', name: 'Unit 5', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787975624/DBMS_Unit-5_Notes_pycxum.pdf' },
    ],
  },
  {
    id: 'oopj',
    code: 'OOPJ',
    name: 'Object-Oriented Programming with Java',
    desc: '',
    category: 'theory',
    pdfDir: 'oopj',
    color: '#10B981',
    bg: 'rgba(16,185,129,0.15)',
    icon: '🧩',
    units: [
      { id: 'unit1', name: 'Unit 1', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787977260/unit1_rc3gbv.pdf' },
      { id: 'unit2', name: 'Unit 2', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787977257/UNIT-2_utqhzj.pdf' },
      { id: 'unit3-part1', name: 'Unit 3 – Part 1', topic: 'Exception Handling', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787977257/Unit-3Exception_Handling_notes_nfahhs.pdf' },
      { id: 'unit3-part2', name: 'Unit 3 – Part 2', topic: 'Multithreading', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787977255/Unit-3Multi_Threading_Notes_dlgeva.pdf' },
      { id: 'unit4', name: 'Unit 4', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787977258/Unit-4_qdq4fl.pdf' },
    ],
  },
  {
    id: 'cosm',
    code: 'COSM',
    name: 'Computer-Oriented Statistical Methods',
    desc: '',
    category: 'theory',
    pdfDir: 'cosm',
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.15)',
    icon: '📊',
    units: [
      { id: 'unit1', name: 'Unit 1', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787976662/COSM_UNIT-1_Concise_form_1_bb7pqg.pdf' },
      { id: 'unit2', name: 'Unit 2', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787976660/COSM_UNIT-2_Concise_form_qfpo7d.pdf' },
      { id: 'unit3', name: 'Unit 3', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787976659/COSM-UNIT-3_Concise_form_xcw0ou.pdf' },
      { id: 'unit4', name: 'Unit 4', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787976661/COSM_-UNIT-4_C0ncise_form_xcyfcc.pdf' },
      { id: 'unit5', name: 'Unit 5', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787976658/UNIT-5_xam3ys.pdf' },
    ],
  },
];

export const subjectsTwoTwo = [
  {
    id: 'acd',
    code: 'ACD',
    name: 'Automated Compiler Design',
    desc: '',
    category: 'theory',
    pdfDir: 'acd',
    color: '#8B5CF6',
    bg: 'rgba(139,92,246,0.15)',
    icon: '⚙️',
    units: [
      { id: 'unit1', name: 'Unit 1', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787974734/ACD_25-26_Unit-1_Notes_compressed_xthna6.pdf' },
      { id: 'unit2', name: 'Unit 2', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787974978/Unit-II_ACD_compressed_hplo9k.pdf'},
      { id: 'unit3', name: 'Unit 3', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787974497/ATCD_UNIT-3_whtdng.pdf' },
      { id: 'unit4', name: 'Unit 4', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787974802/ATCD-UNIT-4_compressed_cc7h8y.pdf' },
      { id: 'unit5', name: 'Unit 5', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787974495/Unit-5-_ACD_2_kmpclw.pdf' }
    ],
  },
  {
    id: 'ds',
    code: 'DS',
    name: 'Data Structures',
    desc: '',
    category: 'theory',
    pdfDir: 'ds',
    color: '#10B981',
    bg: 'rgba(16,185,129,0.15)',
    icon: '🌳',
    units: [
      { id: 'unit1', name: 'Unit 1', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787974260/UNIT-1-NOTES_tpaoil.pdf' },
      { id: 'unit2', name: 'Unit 2', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787974260/UNIT-2_DS_qwzzoo.pdf'},
      { id: 'unit3', name: 'Unit 3', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787974259/UNIT-3_i8pm5b.pdf' },
      { id: 'unit4', name: 'Unit 4', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787974259/UNIT_4_wqw695.pdf' },
      { id: 'unit5', name: 'Unit 5', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787974261/Unit-5_oetfke.pdf' },
  ],
  },
  {
    id: 'os',
    code: 'OS',
    name: 'Operating System',
    desc: '',
    category: 'theory',
    pdfDir: 'os',
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.15)',
    icon: '🖥️',
    units: [
      { id: 'unit1', name: 'Unit 1', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787972366/KR24_OS-Unit-1-Notes_dazwbi.pdf' },
      { id: 'unit2', name: 'Unit 2', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787972367/Unit-2-Final-Notes_1_y9hb6t.pdf'},
      { id: 'unit3', name: 'Unit 3', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787972365/OS-Unit-3-Notes_zvth9u.pdf' },
      { id: 'unit4', name: 'Unit 4', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787972366/OS_Unit-4_Notes_ustqku.pdf' },
      { id: 'unit5', name: 'Unit 5', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787972364/UNIT_5_NOTES_nasmvl.pdf' },
    ],
  },
  {
    id: 'coa',
    code: 'COA',
    name: 'Computer Organization & Architecture',
    desc: '',
    category: 'theory',
    pdfDir: 'coa',
    color: '#EF4444',
    bg: 'rgba(239,68,68,0.15)',
    icon: '🧠',
    units: [
      { id: 'unit1', name: 'Unit 1', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787975150/COA_UNIT-I-CSE_1_rruhzz.pdf' },
      { id: 'unit2', name: 'Unit 2', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787975148/CSE_-COA_-Unit_2_ls6yaw.pdf'},
      { id: 'unit3', name: 'Unit 3', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787975152/CSE-COA-UNIT3_ctacmu.pdf' },
      { id: 'unit4', name: 'Unit 4', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787975149/CSE-COA-UNIT_IV_naouvb.pdf' },
      { id: 'unit5', name: 'Unit 5', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787975147/CSE_-_COA_UNIT_5_Notes_ol7w7i.pdf' },
    ],
  },
];

export const subjects1 = [
  {
    id: 'befa',
    code: 'BEFA',
    name: 'Business Economics and Financial Analysis',
    desc: '',
    category: 'theory',
    pdfDir: 'befa',
    color: '#2563EB',
    bg: 'rgba(37,99,235,0.15)',
    icon: '📈',
    units: [
      { id: 'unit1', name: 'Unit 1', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1794482861/BEFA_UNIT_1_awehol.pdf' },
      { id: 'unit2', name: 'Unit 2', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1794482863/BEFA_UNIT_2_ufooyw.pdf' },
      { id: 'unit3(a)', name: 'Unit 3 (a)', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1794482860/BEFA_UNIT_3_a_xtanwi.pdf' },
      { id: 'unit3(b)', name: 'Unit 3 (b)', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1794482864/BEFA_UNIT_3_b_kpqvnx.pdf' },
      { id: 'unit4', name: 'Unit 4', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1794482862/BEFA_UNIT_4_p68r64.pdf' },
      { id: 'unit5', name: 'Unit 5', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1794482862/BEFA_UNIT_5_ur6htc.pdf' },
      { id: 'unitp', name: 'Previous Year Papers', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1794482862/q_ecwghr.pdf' },
      { id: 'unity', name: 'Youtube Links', type: 'external-links', openUrl: 'https://docs.google.com/spreadsheets/d/1j-CPk1Cewu4zVhnw8Ce8eFcPZq4vQ-xVL7wcq4wy6Ag/edit?gid=1921851953#gid=1921851953' },
    ]
  },

  {
    id: 'stm',
    code: 'STM',
    name: 'Software Testing Methodology',
    desc: '',
    category: 'theory',
    pdfDir: 'stm',
    color: '#DC2626',
    bg: 'rgba(220,38,38,0.15)',
    icon: '🧪',
    units: [
      { id: 'unit1', name: 'Unit 1', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793461023/STM_UNIT_1_qhfvlu.pdf' },
      { id: 'unit2', name: 'Unit 2', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793461021/STM_UNIT_2_u8kmjj.pdf' },
      { id: 'unit3', name: 'Unit 3', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793461022/STM_UNIT_3_ivttp1.pdf' },
      { id: 'unit4', name: 'Unit 4', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793460167/STM_UNIT_4_myzjdn.pdf' },
      { id: 'unit5', name: 'Unit 5', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793460169/STM_UNIT_5_qymgze.pdf' },
     { id: 'unitn3', name: 'Important Topics STM MID-1', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1794659959/STM_MID_1_e9judj.pdf' },
    { id: 'unitn', name: 'Important Topics STM MID-2', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793459423/i_h0kvi8.pdf' }  
    ] 
  },

  {
    id: 'dm',
    code: 'DM',
    name: 'Data Mining',
    desc: '',
    category: 'theory',
    pdfDir: 'dm',
    color: '#059669',
    bg: 'rgba(5,150,105,0.15)',
    icon: '⛏️',
    units: [
      { id: 'unit1', name: 'Unit 1', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793845828/DM_UNIT_1_hxch3q.pdf' },
      { id: 'unit2', name: 'Unit 2', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793846688/DM_UNIT_2_compressed_b844si.pdf' },
      { id: 'unit3', name: 'Unit 3', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793845827/DM_UNIT_3_fhqmm9.pdf' },
      { id: 'unit4', name: 'Unit 4', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793845827/DM_UNIT_4_xh2kqb.pdf' },
      { id: 'unit5', name: 'Unit 5', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793845828/DM_UNIT_5_qwkduj.pdf' },
      { id: 'unitn', name: 'Important Topics Mid-1', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793845826/i_sfrn4l.pdf' },
      { id: 'unitp', name: 'Previous Year Papers', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793845829/q_ozydrw.pdf' },
      { id: 'unity', name: 'Youtube Links', type: 'external-links', openUrl: 'https://docs.google.com/spreadsheets/d/1j-CPk1Cewu4zVhnw8Ce8eFcPZq4vQ-xVL7wcq4wy6Ag/edit?gid=0#gid=0' }
    ]
  },

  {
    id: 'irs',
    code: 'IRS',
    name: 'Information Retrieval System',
    desc: '',
    category: 'theory',
    pdfDir: 'irs',
    color: '#7C3AED',
    bg: 'rgba(124,58,237,0.15)',
    icon: '🔍',
    units: [
      { id: 'unit1', name: 'Unit 1', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793845832/IRS_UNIT_1_icmcza.pdf' },
      { id: 'unit2', name: 'Unit 2', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793845832/IRS_UNIT_2_i2k7rc.pdf' },
      { id: 'unit3', name: 'Unit 3', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793845832/IRS_UNIT_3_zaksaz.pdf' },
      { id: 'unit4', name: 'Unit 4', pdfFile: 'https://ik.imagekit.io/0hytmpcavl/IRS/UNIT-4%20Notes.pdf' },
      { id: 'unit5', name: 'Unit 5', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793845831/IRS_UNIT_5_ehwk85.pdf' },
    ]
  },
  
  {
    id: 'dvt',
    code: 'DVT',
    name: 'Data Visualization Techniques',
    desc: '',
    category: 'theory',
    pdfDir: 'dvt',
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.15)',
    icon: '📊',
    units: [
      { id: 'unit1', name: 'Unit 1', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793845829/DVT_UNIT_1_dqe927.pdf' },
      { id: 'unit2', name: 'Unit 2', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793845830/DVT_UNIT_2_kwwddo.pdf' },
      { id: 'unit3', name: 'Unit 3', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793845829/DVT_UNIT_3_kxaksr.pdf' },
      { id: 'unit4', name: 'Unit 4', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793845830/DVT_UNIT_4_owrel1.pdf' },
      { id: 'unit5', name: 'Unit 5', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793845830/DVT_UNIT_5_y20ixm.pdf' },
      { id: 'unitp', name: 'Previous Year Papers', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793845829/q_ksh32q.pdf' },
    ]
  },
  {
    id: 'es',
    code: 'ES',
    name: 'Environmental Science',
    desc: '',
    category: 'theory',
    pdfDir: 'es',
    color: '#16A34A',
    bg: 'rgba(22,163,74,0.15)',
    icon: '🌿',
    units: [
      { id: 'unit1', name: 'Unit 1', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793448629/ES_UNIT_1_jtnwp6.pdf' },
      { id: 'unit2', name: 'Unit 2', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793448628/ES_UNIT_2_xfcwzt.pdf' },
      { id: 'unit3', name: 'Unit 3', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793448606/ES_UNIT_3_fjg9mx.pdf' },
      { id: 'unit4', name: 'Unit 4', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793448632/ES_UNIT_4_fjvlzf.pdf' },
      { id: 'unit5', name: 'Unit 5', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793448629/ES_UNIT_5_djxlbs.pdf' },
    ]
  }
];
export const subjectsFourTwo = [
  {
    id: 'ms',
    code: 'MS',
    name: 'Management Science',
    desc: '',
    category: 'theory',
    pdfDir: 'ms',
    color: '#2563EB',
    bg: 'rgba(37,99,235,0.15)',
    icon: '📈',
    locked:true,
    units: [
      { id: 'unit1', name: 'Unit 1', pdfFile: 'MS_UNIT_1' },
      // { id: 'unit2', name: 'Unit 2', pdfFile: 'MS_UNIT_2' },
      // { id: 'unit3', name: 'Unit 3', pdfFile: 'MS_UNIT_3' },
      // { id: 'unit4', name: 'Unit 4', pdfFile: 'MS_UNIT_4' },
      // { id: 'unit5', name: 'Unit 5', pdfFile: 'MS_UNIT_5' },
      // { id: 'unitp', name: 'Previous Year Papers', pdfFile: 'q' },
      // { id: 'unitn', name: 'Important Questions', pdfFile: 'i' },
    ],
  },
  {
    id: 'sppm',
    code: 'SPPM',
    name: 'Software Process and Project Management',
    desc: '',
    category: 'theory',
    pdfDir: 'sppm',
    color: '#8B5CF6',
    bg: 'rgba(139,92,246,0.15)',
    icon: '📋',
    units: [
      { id: 'unit1', name: 'Unit 1', pdfFile: 'SPPM_UNIT_1', addedAt: '2026-12-27' },
      { id: 'unit2', name: 'Unit 2', pdfFile: 'SPPM_UNIT_2', addedAt: '2026-12-27' },
      { id: 'unit3', name: 'Unit 3', pdfFile: 'SPPM_UNIT_3', addedAt: '2026-12-27' },
      // { id: 'unit4', name: 'Unit 4', pdfFile: 'SPPM_UNIT_4' },
      // { id: 'unit5', name: 'Unit 5', pdfFile: 'SPPM_UNIT_5' },
      // { id: 'unitp', name: 'Previous Year Papers', pdfFile: 'q' },
      // { id: 'unitn', name: 'Important Questions', pdfFile: 'i' },
    ],
  },
  {
    id: 'lp',
    code: 'LP',
    name: 'Linux Programming',
    desc: '',
    category: 'theory',
    pdfDir: 'lp',
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.15)',
    locked:true,
    icon: '🐧',
    units: [
      { id: 'unit1', name: 'Unit 1', pdfFile: 'LP_UNIT_1' },
      // { id: 'unit2', name: 'Unit 2', pdfFile: 'LP_UNIT_2' },
      // { id: 'unit3', name: 'Unit 3', pdfFile: 'LP_UNIT_3' },
      // { id: 'unit4', name: 'Unit 4', pdfFile: 'LP_UNIT_4' },
      // { id: 'unit5', name: 'Unit 5', pdfFile: 'LP_UNIT_5' },
      // { id: 'unitp', name: 'Previous Year Papers', pdfFile: 'q' },
      // { id: 'unitn', name: 'Important Questions', pdfFile: 'i' },
    ],
  },
];

export const academicCalendarSubjects = [
  {
    id: 'academic-calendar',
    code: 'CAL',
    name: 'Academic Calendar',
    desc: '',
    category: 'calendar',
    pdfDir: 'calendar',
    color: '#14B8A6',
    bg: 'rgba(20,184,166,0.15)',
    icon: '📘',
    units: [
      {
        id: 'calendar',
        name: 'Calendar',
        topic: 'Academic Calendar PDF',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155591/1_lrxe6n',
      },
    ],
  }

];
export const academicCalendarSubjects1 = [
  {
    id: 'academiccalendar',
    code: 'CAL',
    name: 'Academic Calendar',
    desc: '',
    category: 'calendar',
    pdfDir: 'calendar',
    color: '#14B8A6',
    bg: 'rgba(20,184,166,0.15)',
    icon: '🗓️',
    units: [
      {
        id: 'calendar',
        name: 'Calendar',
        topic: 'Academic Calendar PDF',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1795700432/KR23_-_B.Tech_IV_YR_ACADEMIC_CALENDER_2026-27_kdiolx.pdf',
      },
    ],
  },
];

export const academicCalendarSubjectsTwoOne = [
  {
    id: 'academic-calendar-2-1',
    code: 'CAL',
    name: 'Academic Calendar',
    desc: '',
    category: 'calendar',
    pdfDir: 'calendar',
    color: '#14B8A6',
    bg: 'rgba(20,184,166,0.15)',
    icon: '🗓️',
    units: [
      {
        id: 'calendar',
        name: 'Calendar',
        topic: 'Second Year Academic Calendar 2024–25',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787985852/KR23-_II_Yr_ACADEMIC_CALENDER_2024-25_uvyvyl.pdf',
      },
    ],
  },
];

export const academicCalendarSubjectsTwoTwo = [
  {
    id: 'academic-calendar-2-2',
    code: 'CAL',
    name: 'Academic Calendar',
    desc: '',
    category: 'calendar',
    pdfDir: 'calendar',
    color: '#14B8A6',
    bg: 'rgba(20,184,166,0.15)',
    icon: '🗓️',
    units: [
      {
        id: 'calendar',
        name: 'Calendar',
        topic: 'Second Year Academic Calendar 2024–25',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1787985852/KR23-_II_Yr_ACADEMIC_CALENDER_2024-25_uvyvyl.pdf',
      },
    ],
  },
];

export const syllabusSubjects = [
  {
    id: 'all-subjects-syllabus',
    code: 'ALL SY',
    name: 'All Subjects Syllabus PDF Excluding IOT and CS',
    desc: '',
    category: 'syllabus',
    pdfDir: 'sy',
    color: '#4F8EF7',
    bg: 'rgba(79,142,247,0.15)',
    icon: '📄',
    units: [
      {
        id: 'syllabus',
        name: 'Syllabus',
        topic: 'All Subjects Syllabus PDF Excluding IOT and CS',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155700/1_d8hnph',
      },
    ],
  },
  {
    id: 'iot-syllabus',
    code: 'IOT SY',
    name: 'Internet of Things Syllabus',
    desc: '',
    category: 'syllabus',
    pdfDir: 'sy',
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.15)',
    icon: '📄',
    units: [
      {
        id: 'syllabus',
        name: 'Syllabus',
        topic: 'Internet of Things Syllabus PDF',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155692/2_phle2q',
      },
    ],
  },
  {
    id: 'cyber-security-syllabus',
    code: 'CS SY',
    name: 'Cyber Security Syllabus',
    desc: '',
    category: 'syllabus',
    pdfDir: 'sy',
    color: '#EF4444',
    bg: 'rgba(239,68,68,0.15)',
    icon: '📄',
    units: [
      {
        id: 'syllabus',
        name: 'Syllabus',
        topic: 'Cyber Security Syllabus PDF',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155686/3_yeklrn',
      },
    ],
  },
];
export const syllabusSubjects1 = [
  {
    id: 'all-subjectssyllabus',
    code: 'ALL SUBJECTS',
    name: 'All Subjects Syllabus ',
    desc: '',
    category: 'syllabus',
    pdfDir: 'sy',
    color: '#4F8EF7',
    bg: 'rgba(79,142,247,0.15)',
    icon: '📄',
    units: [
      {
        id: 'syllabus',
        name: 'Syllabus',
        topic: 'All Subjects Syllabus',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783168240/4_jpfp52',
      },
    ],
  }
];
export const timetableSubjects = [
  {
    id: 'sem-timetable',
    code: 'SEM',
    name: 'Semester Timetable',
    desc: '',
    category: 'timetable',
    pdfDir: 'sem',
    color: '#F97316',
    bg: 'rgba(249,115,22,0.15)',
    icon: '📅',
    units: [
      {
        id: 'theory',
        name: 'Theory',
        topic: 'Semester Theory Timetable',
        topics: '',
        pdfFile: '1',
      },
    ],
  },
];

export const questionPaperSubjects = [
  {
    id: 'mid-question-paper',
    code: 'MID QP',
    name: 'Mid Question Papers',
    desc: '',
    category: 'question-paper',
    pdfDir: 'mid',
    color: '#06B6D4',
    bg: 'rgba(6,182,212,0.15)',
    icon: '📝',
    units: [
      {
        id: 'mid-1',
        name: 'Mid-1',
        topic: 'Mid-1 Question Paper',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783159283/3_g2vzm9',
      },
      {
        id: 'mid-2',
        name: 'Mid-2',
        topic: 'Mid-2 Question Paper',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783159298/4_sjel2h',
      },
    ],
  },
  {
    id: 'sem-question-paper',
    code: 'SEM QP',
    name: 'Semester Question Papers',
    desc: '',
    category: 'question-paper',
    pdfDir: 'iot',
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.15)',
    icon: '📝',
    units: [
      {
        id: 'iot-question-paper',
        name: 'IoT Question Paper',
        topic: 'IoT Question Papers PDF',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155948/q_mytz4j',
      },
      {
        id: 'cc-question-paper',
        name: 'CC Question Paper',
        topic: 'CC Question Papers PDF',
        topics: '',
        pdfUrl: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155883/q',
      },
      {
        id: 'cp-question-paper',
        name: 'CP Question Paper',
        topic: 'CP Question Papers PDF',
        topics: '',
        pdfUrl: 'https://res.cloudinary.com/vunycbnq/image/upload/v1783155899/q_zrtcfr',
      },
    ],
  },
];
export const record = [
  {
    id: 'sdc1',
    code: 'SDC LAB',
    name: 'Skill Development Course-3 Lab ',
    desc: '',
    category: 'record',
    pdfDir: 'sdc',
    color: '#8B5CF6',                // purple
    bg: 'rgba(139,92,246,0.15)',     // light purple background
    icon: '⚛',
    units: [
      // { id: 'unit1', name: 'SDC LAB RECORD', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793449979/r_k7bcai.pdf' },
      {
        id: 'unit1',
        name: 'Experiment 1: JSX and Virtual DOM',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793449977/1_ybj9rt.pdf'
      },
      {
        id: 'unit2',
        name: 'Experiment 2: Product Listing Page',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793449978/2_vjtpqj.pdf'
      },
      {
        id: 'unit3',
        name: 'Experiment 3: Inventory Management Using Hooks',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793449977/3_qg04ax.pdf'
      },
      {
        id: 'video',
        name: 'Lab Demonstration Video',
        topic: 'Experiments 1-3',
        videoUrl: 'https://www.youtube.com/embed/TDxGFXmQy3Y',
        type: 'youtube'
      },
      {
        id: 'unit4',
        name: 'Experiment 4: E-Commerce App using React Router',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793449976/4_datquo.pdf'
      },
      {
        id: 'unit5',
        name: 'Experiment 5: Dynamic React Form',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793449915/5_bahcj8.pdf'
      },
      {
        id: 'unit6',
        name: 'Experiment 6: React SPA with User Data',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793449897/6_trlzrq.pdf'
      },
      {
        id: 'video21',
        name: 'Lab Demonstration Video',
        topic: 'Experiments 4-6',
        videoUrl: 'https://www.youtube.com/embed/sM8XBDAg28c',
        type: 'youtube'
      }
    ]
  },
  {
    id: 'stm1',
    code: 'STM LAB',
    name: 'Software Testing Methodologies Lab',
    desc: '',
    category: 'record',
    pdfDir: 'stm',
    color: '#F97316',                
    bg: 'rgba(249,115,22,0.15)',     
    icon: '🧪',
    units: [
      { id: '6', name: 'STM LAB RECORD', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793461028/r_sujzvt.pdf' },
      {id:'7',name:'STM LAB MANUAL',pdfFile:'https://res.cloudinary.com/vunycbnq/image/upload/v1793460171/STM_dafpkx.pdf'},
      { id: '8', name: 'JAR FILES', pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793459424/JAR_atl5sf.pdf' },
      {
        id: 'video1',
        name: 'Lab Demonstration Video',
        topic: 'Experiment-1',
        videoUrl: 'https://www.youtube.com/embed/DxfGtH-Gdyc',
        type: 'youtube'
      },
      {
        id: 'video2',
        name: 'Lab Demonstration Video',
        topic: 'Experiment-2 to 5',
        videoUrl: 'https://youtube.com/embed/v5Frfvn0PvM',
        type: 'youtube'
      },
            {
        id: 'video3',
        name: 'Lab Demonstration Video',
        topic: 'Experiment-6 to 10',
        videoUrl: 'https://youtube.com/embed/N5C9HerEeQY',
        type: 'youtube'
      },
    ]
  },
]

export const timetableSubjects1 = [
  {
    id: 'mid-timetable',
    code: 'MID',
    name: 'Mids Timetable',
    desc: '',
    category: 'timetable',
    pdfDir: 'mid',
    color: '#F97316',
    bg: 'rgba(249,115,22,0.15)',
    icon: '📅',
    units: [
      {
        id: 'theory',
        name: 'Theory(interns)',
        topic: 'Mids Timetable',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1791873772/KR23_-_B.Tech_4-1_MID_-2_INTERNS_EXAMINATIONS_TIMETABLE_OCT_2026_jay4mv.pdf',
      },
        {
        id: 'theory1',
        name: 'Theory(non-interns)',
        topic: 'Mids Timetable',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1791873772/KR23_-_B.Tech_4-1_MID-2_EXAMINATION_TIMETABLE_OCT_2026_trajkc.pdf',
      },
    ],
  },
    {
    id: 'sem-timetable',
    code: 'SEM',
    name: 'Semester Timetable',
    desc: '',
    category: 'timetable',
    pdfDir: 'sem',
    color: '#F97316',
    bg: 'rgba(249,115,22,0.15)',
    icon: '📅',
    units: [
      {
        id: 'theory',
        name: 'Lab',
        topic: 'Lab Timetable',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793522953/STM_LAB_zxwlvv.pdf',
      },
            {
        id: 'theory',
        name: 'Theory',
        topic: 'Theory Timetable',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793862350/REVISED_KR23_-_B.Tech_4-1_REGULAR_EXTERNAL_END_EXAMINATION_TIMETABLE_NOV_2026_nny0mq.pdf',
      }
    ],
  },

];
export const questionPaperSubjects1 = [
  {
    id: 'mid-question-papers',
    code: 'MID QP',
    name: 'Mid Question Papers',
    desc: '',
    category: 'question-paper',
    pdfDir: 'mid',
    color: '#06B6D4',
    bg: 'rgba(6,182,212,0.15)',
    icon: '📝',
    units: [
      {
        id: 'mid-11',
        name: 'Mid-1',
        topic: 'Mid-1 Question Paper',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793459404/1_gfkckf.pdf',
      },
            {
        id: 'mid-12',
        name: 'Mid-2',
        topic: 'Mid-2 Question Paper',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793459406/2_ce63l4.pdf',
      }
    ],
  },
  {
    id: 'sem-question-paper1',
    code: 'SEM QP',
    name: 'Semester Question Papers',
    alert: {
      title: 'Important Notice – Semester Question Papers',
      message: 'Previous semester question papers are currently available only for BEFA, DM, and DVT. STM and IRS are newly introduced subjects, so previous question papers are not available for them.',
    },
    desc: '',
    category: 'question-paper',
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.15)',
    icon: '📝',
    units: [
      {
        id: 'befa-question-paper',
        name: 'BEFA 2026',
        topic: 'BEFA Question Paper PDF',
        pdfDir: 'befa',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1795005081/Book_Nov_18_2026_1_thxsnr.pdf'
      },
      {
        id: 'befa-question-paper',
        name: 'BEFA Question Paper',
        topic: 'BEFA Question Papers PDF',
        pdfDir: 'befa',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1794482862/q_ecwghr.pdf',
      },
      {
        id: 'stm-question-paper',
        name: 'STM 2026',
        topic: 'STM Question Paper PDF',
        pdfDir: 'stm',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1795004999/Book_Nov_18_2026_lntn9k.pdf'
      },
       {
        id: 'dm1-question-paper',
        name: 'DM 2026',
        topic: 'DM Question Paper PDF',
        pdfDir: 'dm',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1795004935/Adobe_Scan_Nov_18_2026_1_ohyasl.pdf',
      },
      {
        id: 'dm-question-paper',
        name: 'DM Question Paper',
        topic: 'DM Question Papers PDF',
        pdfDir: 'dm',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793845829/q_ozydrw.pdf',
      },
        {
        id: 'irs-question-paper',
        name: 'IRS 2026',
        topic: 'IRS Question Paper PDF',
        pdfDir: 'irs',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1795004098/Adobe_Scan_Nov_18_2026_l3ospn.pdf',
      },
      {
        id: 'dvt-question-paper',
        name: 'DVT 2026',
        topic: 'DVT Question Paper PDF',
        pdfDir: 'dvt',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1795179419/Adobe_Scan_Nov_20_2026_rlqhpk.pdf'
      },
      {
        id: 'dvt-question-paper',
        name: 'DVT Question Paper',
        topic: 'DVT Question Papers PDF',
        pdfDir: 'dvt',
        topics: '',
        pdfFile: 'https://res.cloudinary.com/vunycbnq/image/upload/v1793845829/q_ksh32q.pdf',
      }
      ]
  }
    ]
export const questionPaperSubjectsFourTwo = [
  {
    id: 'mid-question-papers-4-2',
    code: 'MID QP',
    name: 'Mid Question Papers',
    desc: '',
    category: 'question-paper',
    pdfDir: 'mid',
    color: '#06B6D4',
    bg: 'rgba(6,182,212,0.15)',
    icon: '📝',
    locked:true,
    units: [
      { id: 'mid-1', name: 'Mid-1', topic: 'Mid-1 Question Papers', pdfFile: '1' },
      // { id: 'mid-2', name: 'Mid-2', topic: 'Mid-2 Question Papers', pdfFile: '2' },
    ],
  },
  {
    id: 'sem-question-papers-4-2',
    code: 'SEM QP',
    name: 'Semester Question Papers',
    alert: {
      title: 'Important Notice – Semester Question Papers',
      message: 'Previous-year question papers are available for MS and SPPM. A previous-year question paper for Linux Programming is currently unavailable.',
    },
    desc: '',
    category: 'question-paper',
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.15)',
    icon: '📝',
    units: [
      {
        id: 'ms-question-paper',
        name: 'MS Previous Year Papers',
        topic: 'Management Science',
        pdfDir: 'ms',
        pdfFile: 'q',
        addedAt: '2026-12-09',
      },
      {
        id: 'sppm-question-paper',
        name: 'SPPM Previous Year Papers',
        topic: 'Software Process and Project Management',
        pdfDir: 'sppm',
        pdfFile: 'q',
        addedAt: '2026-12-09',
      },
    ],
  },
];

export const midSyllabusFourTwo = {
  id: 'mid-1-syllabus-4-2',
  code: 'MID',
  name: 'Mid Syllabus',
  category: 'syllabus',
  color: '#4F8EF7',
  bg: 'rgba(79,142,247,0.15)',
  icon: '📄',
  locked:true,
  units: [
    {
      id: 'mid-1-syllabus-4-2',
      name: 'MID-1 Syllabus',
      topic: 'Syllabus',
      topics: '',
      pdfFile: '',
    },
    //     {
    //   id: 'mid-2-syllabus-4-2',
    //   name: 'MID-2 Syllabus',
    //   topic: 'Syllabus',
    //   topics: '',
    //   pdfFile: '',
    // },
  ],
};

export const semesterFourTwoTimetables = [
  {
    id: 'mid-timetable-4-2',
    code: 'MID',
    name: 'Mid Timetable',
    category: 'timetable',
    color: '#F97316',
    bg: 'rgba(249,115,22,0.15)',
    icon: '📅',
    locked:true,
    units: [
      {
        id: 'theory42',
        name: 'Mid-1',
        topic: 'Mid-1 Timetable',
        topics: '',
        pdfFile: '',
      },
      // {
      //   id: 'mid-2',
      //   name: 'Mid-2',
      //   topic: 'Mid-2 Timetable',
      //   topics: '',
      //   pdfFile: '',
      // },
    ],
  },
  // {
  //   id: 'sem-timetable-4-2',
  //   code: 'SEM',
  //   name: 'Semester Timetable',
  //   category: 'timetable',
  //   color: '#F97316',
  //   bg: 'rgba(249,115,22,0.15)',
  //   icon: '📅',
  //   units: [
  //     {
  //       id: 'theory',
  //       name: 'Theory',
  //       topic: 'Semester Timetable',
  //       pdfFile: '',
  //     },
  //   ],
  // },
];

export const gatePyqs = {
  id: 'gate-pyqs',
  code: 'GATE',
  name: 'GATE PYQs',
  category: 'question-paper',
  color: '#2563EB',
  bg: 'rgba(37,99,235,0.15)',
  icon: '📚',
  units: [
    {
      id: 'gfg-pyq-book',
      name: 'GfG PYQ Book',
      topic: 'GATE Previous Year Questions',
      pdfFile: 'https://ik.imagekit.io/0hytmpcavl/GATE/GfG%20PYQ%20Book_compressed.pdf',
    },
    {
      id: 'gate-workbench',
      name: 'GATE Workbench',
      topic: 'GATE CSE Preparation',
      type: 'external-links',
      openUrl: 'https://gate-36d.pages.dev/',
    },
  ],
};

export const allSubjects = [
  ...academicCalendarSubjects,
  ...academicCalendarSubjects1,
  ...academicCalendarSubjectsTwoOne,
  ...academicCalendarSubjectsTwoTwo,
  ...syllabusSubjectsTwoOne,
  ...syllabusSubjectsTwoTwo,
  ...syllabusSubjects,
  ...syllabusSubjects1,
  midSyllabusFourTwo,
  ...timetableSubjects1,
  ...semesterFourTwoTimetables,
  ...subjects,
  ...subjectsTwoOne,
  ...subjectsTwoTwo,
  ...subjectsThreeOne,
  ...subjects1,
  ...subjectsFourTwo,
  ...questionPaperSubjects,
  ...record,
  ...questionPaperSubjects1,
  ...questionPaperSubjectsFourTwo,
  gatePyqs,
];
