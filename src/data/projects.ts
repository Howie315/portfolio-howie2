import calendarImage from "../imgs/GymBois/calendar.png";
import homeScreenImage from "../imgs/GymBois/home-screen.png";
import loginScreenImage from "../imgs/GymBois/login-screen.png";
import timerImage from "../imgs/GymBois/timer.png";
import homePageImage from "../imgs/SizzleMessenging/home-page.png";
import messagingImage from "../imgs/SizzleMessenging/messenging.png";
import patientInfoImage from "../imgs/SizzleMessenging/patient-info.png";
import sizzleLoginImage from "../imgs/SizzleMessenging/sizzle-login.png";

export interface ProjectImage {
  src: string;
  alt: string;
  caption: string;
}

export type ProjectVariant = "fitness" | "messaging";

export interface Project {
  id: string;
  title: string;
  summary: string;
  technologies: ReadonlyArray<string>;
  href: string;
  images: ReadonlyArray<ProjectImage>;
  variant: ProjectVariant;
  category: string;
  domain: string;
  contributionLabel: string;
  contribution: string;
}

export const projects: ReadonlyArray<Project> = [
  {
    id: "jymbois",
    title: "JymBois Fitness App",
    variant: "fitness",
    category: "Team project",
    domain: "Fitness",
    contributionLabel: "My contribution",
    contribution:
      "I worked on calendar screens, exercise log dialogs, and the workout database and APIs.",
    summary:
      "A mobile app for tracking workouts, timing rest breaks, and reviewing training history.",
    technologies: ["React Native", "Firebase", "JavaScript", "Expo"],
    href: "https://github.com/CS180-spring/cs180-22-jymbois",
    images: [
      {
        src: loginScreenImage,
        alt: "JymBois login screen",
        caption: "Account access",
      },
      {
        src: homeScreenImage,
        alt: "JymBois home screen",
        caption: "Training dashboard",
      },
      {
        src: timerImage,
        alt: "JymBois timer screen",
        caption: "Workout timer",
      },
      {
        src: calendarImage,
        alt: "JymBois calendar screen",
        caption: "Activity calendar",
      },
    ],
  },
  {
    id: "sizzle",
    title: "Sizzle Messaging App",
    variant: "messaging",
    category: "Team prototype",
    domain: "Care coordination",
    contributionLabel: "Prototype screens",
    contribution:
      "Sign-in, patient details, and conversations with the care team.",
    summary:
      "A messaging prototype for dietitians and patients, targeting Android, iOS, and web.",
    technologies: ["React", "MongoDB", "Kotlin Multiplatform", "Swift"],
    href: "https://github.com/Howie315/Sizzle-Messaging",
    images: [
      {
        src: sizzleLoginImage,
        alt: "Sizzle login screen",
        caption: "Account access",
      },
      {
        src: homePageImage,
        alt: "Sizzle home page",
        caption: "Care team overview",
      },
      {
        src: patientInfoImage,
        alt: "Sizzle patient info screen",
        caption: "Patient details",
      },
      {
        src: messagingImage,
        alt: "Sizzle messaging screen",
        caption: "Patient conversation",
      },
    ],
  },
];
