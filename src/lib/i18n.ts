import type { Language } from './types';

export interface CopyDictionary {
  brandName: string;
  brandTagline: string;
  navHome: string;
  navResume: string;
  navJobs: string;
  navInterview: string;
  statusOfflineReady: string;
  statusLocalHelperConnected: string;
  openSettings: string;
  homeGreetingPrefix: string;
  homeGreetingFallback: string;
  homeSubtitle: string;
  profileStrengthTitle: string;
  profileCompleteCta: string;
  pipelineTitle: string;
  pipelineSaved: string;
  pipelineApplied: string;
  pipelineInterview: string;
  pipelineOffer: string;
  topMatchesTitle: string;
  viewAllJobs: string;
  quickActionResume: string;
  quickActionJobs: string;
  quickActionInterview: string;
  resumePageTitle: string;
  resumePageSubtitle: string;
  pasteResumeTitle: string;
  pasteResumeHint: string;
  pasteResumePlaceholder: string;
  uploadTextFile: string;
  autoFillBtn: string;
  fullNameLabel: string;
  headlineLabel: string;
  cityLabel: string;
  phoneLabel: string;
  emailLabel: string;
  experienceYearsLabel: string;
  skillsLabel: string;
  skillsHint: string;
  summaryLabel: string;
  educationLabel: string;
  experienceTextLabel: string;
  saveProfileBtn: string;
  savingText: string;
  savedToast: string;
  printResumeBtn: string;
  resumePreviewTitle: string;
  jobsPageTitle: string;
  jobsPageSubtitle: string;
  searchJobsPlaceholder: string;
  addJobBtn: string;
  tabBrowseJobs: string;
  tabMyTracker: string;
  matchScoreLabel: string;
  matchedSkillsLabel: string;
  missingSkillsLabel: string;
  tailorResumeBtn: string;
  saveJobBtn: string;
  savedInTracker: string;
  tailorDrawerTitle: string;
  copyTextBtn: string;
  copiedToast: string;
  saveToTrackerBtn: string;
  trackerEmpty: string;
  interviewPageTitle: string;
  interviewPageSubtitle: string;
  pickJobLabel: string;
  customRoleLabel: string;
  generateQuestionsBtn: string;
  pastSessionsTitle: string;
  practiceNotesLabel: string;
  confidenceLabel: string;
  saveNotesBtn: string;
  settingsTitle: string;
  settingsSubtitle: string;
  languageLabel: string;
  localHelperToggle: string;
  localHelperHint: string;
  ollamaUrlLabel: string;
  ollamaModelLabel: string;
  testConnectionBtn: string;
  exportDataBtn: string;
  saveSettingsBtn: string;
  closeBtn: string;
}

export const DICTIONARY: Record<Language, CopyDictionary> = {
  en: {
    brandName: 'HireSaathi',
    brandTagline: 'Your personal job & resume companion',
    navHome: 'Home',
    navResume: 'My Resume',
    navJobs: 'Jobs & Tracker',
    navInterview: 'Interview Prep',
    statusOfflineReady: 'Works 100% Offline',
    statusLocalHelperConnected: 'On-Device Helper Active',
    openSettings: 'Backup & Helper Settings',
    homeGreetingPrefix: 'Welcome back',
    homeGreetingFallback: 'Job Seeker',
    homeSubtitle: 'Everything stays private on your computer. Update your profile once, match jobs clearly, and prep with confidence.',
    profileStrengthTitle: 'Profile Readiness',
    profileCompleteCta: 'Finish My Resume',
    pipelineTitle: 'Your Job Pipeline',
    pipelineSaved: 'Saved',
    pipelineApplied: 'Applied',
    pipelineInterview: 'Interviews',
    pipelineOffer: 'Offers',
    topMatchesTitle: 'Best Matching Jobs for You',
    viewAllJobs: 'See all jobs',
    quickActionResume: 'Edit & Print Resume',
    quickActionJobs: 'Add or Match a Job',
    quickActionInterview: 'Practice 5 Questions',
    resumePageTitle: 'My Profile & ATS Resume',
    resumePageSubtitle: 'Paste an old resume or fill in your details once. Print or save as PDF anytime.',
    pasteResumeTitle: 'Quick Auto-Fill from Existing Resume',
    pasteResumeHint: 'Paste text from your old resume or upload a .txt / .md file to extract skills and contact info locally.',
    pasteResumePlaceholder: 'Paste your resume text here...',
    uploadTextFile: 'Upload .txt / .md',
    autoFillBtn: 'Auto-Fill Details',
    fullNameLabel: 'Full Name',
    headlineLabel: 'Target Job Title',
    cityLabel: 'City',
    phoneLabel: 'Phone Number',
    emailLabel: 'Email Address',
    experienceYearsLabel: 'Years of Experience (0 for Fresher)',
    skillsLabel: 'Skills (comma separated)',
    skillsHint: 'Example: Excel, Tally, GST, React, Communication, Hindi',
    summaryLabel: 'Short Career Summary',
    educationLabel: 'Education / Degree',
    experienceTextLabel: 'Work Experience / Projects',
    saveProfileBtn: 'Save Profile',
    savingText: 'Saving...',
    savedToast: 'Saved to your computer!',
    printResumeBtn: 'Print / Save PDF',
    resumePreviewTitle: 'Clean ATS Resume Preview',
    jobsPageTitle: 'Jobs & Application Tracker',
    jobsPageSubtitle: 'See why each role fits your skills, tailor your resume in one click, and track every application.',
    searchJobsPlaceholder: 'Search by role, skill, company, or city...',
    addJobBtn: 'Add Custom Job',
    tabBrowseJobs: 'Matched Jobs',
    tabMyTracker: 'My Applications',
    matchScoreLabel: 'Match',
    matchedSkillsLabel: 'You already have',
    missingSkillsLabel: 'Good to highlight / learn',
    tailorResumeBtn: 'Tailor Resume',
    saveJobBtn: 'Save to Tracker',
    savedInTracker: 'In Tracker',
    tailorDrawerTitle: 'Tailored Resume Pack',
    copyTextBtn: 'Copy',
    copiedToast: 'Copied!',
    saveToTrackerBtn: 'Save Pack & Mark Saved',
    trackerEmpty: 'No saved applications yet. Save any job from the list to track your progress.',
    interviewPageTitle: 'Interview Preparation',
    interviewPageSubtitle: 'Practice role-specific questions with clear answer frameworks and save your personal notes.',
    pickJobLabel: 'Pick a Job from Your List (Optional)',
    customRoleLabel: 'Or Enter Any Role Title',
    generateQuestionsBtn: 'Create 5 Practice Questions',
    pastSessionsTitle: 'Your Practice Sessions',
    practiceNotesLabel: 'Your Own Answer Notes',
    confidenceLabel: 'How confident do you feel?',
    saveNotesBtn: 'Save Notes',
    settingsTitle: 'Settings & Local Backup',
    settingsSubtitle: 'HireSaathi stores all your data locally on your device. No sign-up or internet keys needed.',
    languageLabel: 'Display Language',
    localHelperToggle: 'Use On-Device Ollama Helper (Optional)',
    localHelperHint: 'When Ollama is running locally on your computer, HireSaathi uses it for extra phrasing polish. Otherwise it uses the built-in offline career engine.',
    ollamaUrlLabel: 'Local Ollama Address',
    ollamaModelLabel: 'Local Model Name',
    testConnectionBtn: 'Check Local Helper',
    exportDataBtn: 'Download My Data (JSON Backup)',
    saveSettingsBtn: 'Save Settings',
    closeBtn: 'Close',
  },
  hinglish: {
    brandName: 'HireSaathi',
    brandTagline: 'Aapka apna job aur resume saathi',
    navHome: 'Home',
    navResume: 'Mera Resume',
    navJobs: 'Jobs & Tracker',
    navInterview: 'Interview Taiyari',
    statusOfflineReady: '100% Offline Ready',
    statusLocalHelperConnected: 'Local Helper Active',
    openSettings: 'Backup & Helper Settings',
    homeGreetingPrefix: 'Namaste',
    homeGreetingFallback: 'Dost',
    homeSubtitle: 'Aapka saara data aapke computer par safe rehta hai. Ek baar profile bhariye, sahi jobs dekhiye, aur confidence se taiyari kijiye.',
    profileStrengthTitle: 'Profile Kitni Ready Hai',
    profileCompleteCta: 'Resume Poora Karein',
    pipelineTitle: 'Aapke Applications Ka Haal',
    pipelineSaved: 'Saved',
    pipelineApplied: 'Applied',
    pipelineInterview: 'Interview',
    pipelineOffer: 'Offer',
    topMatchesTitle: 'Aapke Liye Sabse Acchi Jobs',
    viewAllJobs: 'Saari jobs dekhein',
    quickActionResume: 'Resume Edit / Print Karein',
    quickActionJobs: 'Nayi Job Add Karein',
    quickActionInterview: '5 Questions Practice Karein',
    resumePageTitle: 'Meri Profile & Saaf Resume',
    resumePageSubtitle: 'Purana resume paste karein ya apni details bharein. Kabhi bhi PDF/Print nikaal sakte hain.',
    pasteResumeTitle: 'Purane Resume Se Jaldi Bharein',
    pasteResumeHint: 'Apna purana resume text paste karein ya .txt / .md file upload karein — skills aur contact apne aap bhar jayenge.',
    pasteResumePlaceholder: 'Yahan apna resume text paste karein...',
    uploadTextFile: '.txt / .md Upload Karein',
    autoFillBtn: 'Details Auto-Fill Karein',
    fullNameLabel: 'Poora Naam',
    headlineLabel: 'Kaunsi Job Chahiye (Role)',
    cityLabel: 'Shehar (City)',
    phoneLabel: 'Phone Number',
    emailLabel: 'Email ID',
    experienceYearsLabel: 'Experience (Saal mein, Fresher ke liye 0)',
    skillsLabel: 'Aapki Skills (comma lagakar likhein)',
    skillsHint: 'Jaise: Excel, Tally, GST, React, Communication, Hindi',
    summaryLabel: 'Apne Baare Mein Short Summary',
    educationLabel: 'Padhai / Degree',
    experienceTextLabel: 'Pichla Kaam / Projects',
    saveProfileBtn: 'Profile Save Karein',
    savingText: 'Save ho raha hai...',
    savedToast: 'Computer par save ho gaya!',
    printResumeBtn: 'Print / PDF Save Karein',
    resumePreviewTitle: 'Clean ATS Resume Preview',
    jobsPageTitle: 'Jobs & Application Tracker',
    jobsPageSubtitle: 'Har job ke saath dekhein ki aapki kaunsi skills match karti hain, ek click mein resume tailor karein, aur apply status track karein.',
    searchJobsPlaceholder: 'Role, skill, company ya city se dhoondein...',
    addJobBtn: 'Nayi Job Add Karein',
    tabBrowseJobs: 'Matched Jobs',
    tabMyTracker: 'Mera Tracker',
    matchScoreLabel: 'Match',
    matchedSkillsLabel: 'Aapke paas yeh skills hain',
    missingSkillsLabel: 'Yeh highlight ya seekh sakte hain',
    tailorResumeBtn: 'Resume Tailor Karein',
    saveJobBtn: 'Tracker Mein Save Karein',
    savedInTracker: 'Tracker Mein Hai',
    tailorDrawerTitle: 'Is Job Ke Liye Taiyar Resume',
    copyTextBtn: 'Copy Karein',
    copiedToast: 'Copy ho gaya!',
    saveToTrackerBtn: 'Tracker Mein Save Karein',
    trackerEmpty: 'Abhi tracker mein koi job nahi hai. List se kisi bhi job ko save karke shuru karein.',
    interviewPageTitle: 'Interview Ki Taiyari',
    interviewPageSubtitle: 'Role ke hisaab se 5 zaroori sawal aur unke jawab dene ka tarika dekhein, aur apne notes save karein.',
    pickJobLabel: 'List Se Koi Job Chunein (Optional)',
    customRoleLabel: 'Ya Khud Role Likhein',
    generateQuestionsBtn: '5 Practice Questions Banayein',
    pastSessionsTitle: 'Aapke Practice Sessions',
    practiceNotesLabel: 'Apne Jawab Ke Notes Likhein',
    confidenceLabel: 'Is role ke liye kitna confidence hai?',
    saveNotesBtn: 'Notes Save Karein',
    settingsTitle: 'Settings & Local Backup',
    settingsSubtitle: 'HireSaathi bina internet ya API key ke aapke computer par chalta hai.',
    languageLabel: 'Bhasha (Language)',
    localHelperToggle: 'On-Device Ollama Helper Chalu Karein (Optional)',
    localHelperHint: 'Agar aapke computer par Ollama chal raha hai toh woh extra madad karega, warna built-in offline engine hamesha kaam karega.',
    ollamaUrlLabel: 'Local Ollama Address',
    ollamaModelLabel: 'Local Model Naam',
    testConnectionBtn: 'Local Helper Check Karein',
    exportDataBtn: 'Apna Data Download Karein (Backup)',
    saveSettingsBtn: 'Settings Save Karein',
    closeBtn: 'Band Karein',
  },
};
