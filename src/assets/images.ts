/* Team, workshop, student and project pictures are kept in the database, not in this folder.
   These are the addresses of the starting pictures; uploads made in the dashboard replace them. */
const db = (name: string) => `/uploads/${name}`;

// Test images from Our_Work folder
import testImage1 from './Our_Work/image-1.jpg';
import testImage2 from './Our_Work/image-2.jpg';
import testImage3 from './Our_Work/image-3.jpg';
import testImage4 from './Our_Work/image-4.jpg';
import testImage5 from './Our_Work/image-5.jpg';
import testImage6 from './Our_Work/image-6.jpg';

// Main focal video
import focalVideoImport from './Our_Work/focal-vedio.mp4';
export const focalVideo = focalVideoImport;

// Workshop 1 — Real session photos
export const workshopSessionImages = {
  "workshop-1": db("1797266604463-5b5360690553.webp"),
  "workshop-2": db("1797266605179-3dbab789fbf4.webp"),
  "workshop-3": db("1797266605887-98afd8c8101a.webp"),
  "workshop-4": db("1797266610399-a11d71e5296d.webp"),
};

// Workshop Posters
export const workshopPosters = {
  "ws-poster-1": db("1797266611034-55f6dd0d4e70.webp"),
};

// Student build showcase (Builds page)
export const studentBuildImages = {
  "cafe-website": db("1797266607679-450ed06d49b8.webp"),
  "robot-arm": db("1797266606681-da6ed5695a08.webp"),
};

export const projectShowcaseImages = {
  "image-1": testImage5,
  "image-2": testImage1,
  "image-3": testImage6,
  "image-4": testImage3,
  "image-5": testImage2,
  "image-6": testImage4,
  "image-7": testImage6,
  "image-8": testImage2,
  "image-9": testImage5,
  "image-10": testImage1,
  "image-11": testImage4,
  "image-12": testImage3,
  "image-13": testImage5,
  "image-14": testImage2,
  "image-15": testImage3 // focal image
};

export const teamMembersImages = {
  "image-1": db("1797266611961-db8a71f7823d.webp"), // Founder
  "image-2": db("1797266612639-4b87e3dce25a.webp"), // Co-Founder
  "image-3": db("1797266613128-e4102cb4744a.webp"), // CEO
  "image-4": db("1797266613593-16c9f34ba482.webp"), // CTO
  "image-5": db("1797267393472-805877676f61.webp"), // Software Engineer
  "image-6": "https://i.pravatar.cc/400?img=16"
};

export const velocityReelImages = {
  "image-1": "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80",
  "image-2": "https://images.unsplash.com/photo-1600132806370-bf17e65e942f?auto=format&fit=crop&w=800&q=80",
  "image-3": "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=800&q=80",
  "image-4": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80",
  "image-5": "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80"
};

/* Project screenshots are added in the dashboard. */
export const proofLedgerImages: Record<string, string[]> = {};
