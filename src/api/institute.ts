import { request } from "./http.ts";

/** Institute templates (Fashion Institute): Shop → Courses / Workshops. */
export type InstituteImage = { mediaId: string | null; url: string };
export type SyllabusModule = { title: string; detail: string };

export type InstituteCourse = {
  /** The course page is /course-<id>; "" for a new course (made from the name when saved). */
  id: string;
  name: string;
  summary: string;
  duration: string;
  eligibility: string;
  mode: string;
  overview: string;
  objectives: string[];
  syllabus: SyllabusModule[];
  outcomes: string[];
  skills: string[];
  practical: string[];
  careers: string[];
  batches: string[];
  /** Whole rupees. */
  applicationFee: number;
  reservationFee: number;
  fullFee: number;
  /** Seats left (the course product's stock). */
  seats: number;
  image: InstituteImage;
  featured: boolean;
  productId: string;
};

export type InstituteWorkshop = {
  id: string;
  name: string;
  /** YYYY-MM-DD; past workshops leave the site by themselves. */
  date: string;
  time: string;
  duration: string;
  instructor: string;
  description: string;
  fee: number;
  seats: number;
  image: InstituteImage;
  productId: string;
};

export const INSTITUTE_COURSES_MAX = 40;
export const INSTITUTE_WORKSHOPS_MAX = 60;

export const emptyCourse = (): InstituteCourse => ({
  id: "",
  name: "",
  summary: "",
  duration: "",
  eligibility: "",
  mode: "",
  overview: "",
  objectives: [],
  syllabus: [],
  outcomes: [],
  skills: [],
  practical: [],
  careers: [],
  batches: [],
  applicationFee: 500,
  reservationFee: 0,
  fullFee: 0,
  seats: 20,
  image: { mediaId: null, url: "" },
  featured: true,
  productId: "",
});

export const emptyWorkshop = (): InstituteWorkshop => ({
  id: "",
  name: "",
  date: "",
  time: "",
  duration: "",
  instructor: "",
  description: "",
  fee: 0,
  seats: 20,
  image: { mediaId: null, url: "" },
  productId: "",
});

/** Lists are edited one item per line: blank lines are dropped when saving. */
const clean = (lines: string[]) => lines.map((line) => line.trim()).filter(Boolean);

function cleanCourse(course: InstituteCourse): InstituteCourse {
  return {
    ...course,
    objectives: clean(course.objectives),
    outcomes: clean(course.outcomes),
    skills: clean(course.skills),
    practical: clean(course.practical),
    careers: clean(course.careers),
    batches: clean(course.batches),
    syllabus: course.syllabus.map((m) => ({ title: m.title.trim(), detail: m.detail.trim() })).filter((m) => m.title),
  };
}

export function instituteApi(websiteId: string) {
  const courses = `/websites/${websiteId}/institute-courses`;
  const workshops = `/websites/${websiteId}/institute-workshops`;
  return {
    courses: () => request<{ courses: InstituteCourse[] }>(courses).then((data) => data.courses),
    /** Older Fashion Institute sites: turns Courses / Workshops on. */
    setUp: () => request<{ courses: InstituteCourse[] }>(`${courses}/setup`, { method: "POST" }).then((data) => data.courses),
    saveCourses: (list: InstituteCourse[]) =>
      request<{ courses: InstituteCourse[] }>(courses, { method: "PUT", body: { courses: list.map(cleanCourse) } }).then((data) => data.courses),
    workshops: () => request<{ workshops: InstituteWorkshop[] }>(workshops).then((data) => data.workshops),
    saveWorkshops: (list: InstituteWorkshop[]) =>
      request<{ workshops: InstituteWorkshop[] }>(workshops, { method: "PUT", body: { workshops: list } }).then((data) => data.workshops),
  };
}
