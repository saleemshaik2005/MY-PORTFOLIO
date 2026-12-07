import content from './portfolioContent.json';

export interface Project {
  id: string;
  title: string;
  tagline: string;
  category: string;
  status: string;
  problem: string;
  myContribution: string;
  stack: string[];
  dataSources?: string;
  metricsOrOutcomes: string;
  limitations: string;
  keyTakeaways: string;
  githubUrl?: string;
  liveUrl?: string;
  image?: string;
  subImage?: string;
  badge?: string;
  screenshots?: { url: string; caption: string }[];
}

export interface SkillCategory {
  name: string;
  description: string;
  skills: { name: string; levelEvidence: string }[];
}

export interface EducationEntry {
  institution: string;
  degreeOrQualification: string;
  location: string;
  period: string;
  scoreOrDetail?: string;
  notes?: string;
}

export interface Course {
  title: string;
  focus: string;
  courseCode?: string;
  semester?: string;
  status?: string;
}

export interface Certification {
  title: string;
  issuer: string;
  date?: string;
  credentialUrl?: string;
  category?: string;
  type?: string;
  highlight?: string;
}

export interface PortfolioAchievement {
  id: string;
  title: string;
  category: string;
  date: string;
  organization: string;
  role: string;
  description: string;
  url?: string;
}

export interface ExperienceEntry {
  id: string;
  role: string;
  organization: string;
  period: string;
  location?: string;
  summary: string;
  highlights: string[];
}

export interface PortfolioData {
  personal: {
    name: string;
    initials: string;
    roleTitle: string;
    institution: string;
    location: string;
    degree: string;
    semester: string;
    cgpa?: string;
    studyPeriod: string;
    availabilityStatus: string;
    shortBio: string;
    aboutStory: string;
    philosophy: string;
    email: string;
    resumePdfUrl: string;
    currentFocus?: string[];
    readingNote?: string;
  };
  marqueeKeywords: string[];
  quickFacts: { label: string; value: string; detail: string }[];
  socials: { name: string; url: string; handle: string; icon: string }[];
  projects: Project[];
  skillCategories: SkillCategory[];
  educationHistory: EducationEntry[];
  relevantCoursework: Course[];
  certifications: Certification[];
  achievements: PortfolioAchievement[];
  experiences: ExperienceEntry[];
  readingList: { title: string; author?: string; status?: string; note?: string }[];
}

export const portfolioData = content as PortfolioData;
