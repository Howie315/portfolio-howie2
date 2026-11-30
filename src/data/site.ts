import profileImage from "../imgs/profile-2026.jpg";

export interface NavItem {
  label: string;
  href: string;
}

export interface ContactMethod {
  label: string;
  value: string;
  href: string;
}

export const emailContact = {
  label: "Email",
  value: "nguyen.howie2010@gmail.com",
  href: "mailto:nguyen.howie2010@gmail.com",
} as const satisfies ContactMethod;

export const contactMethods: ReadonlyArray<ContactMethod> = [
  emailContact,
  {
    label: "Phone",
    value: "+1 513 282-5266",
    href: "tel:+15132825266",
  },
  {
    label: "LinkedIn",
    value: "howie-nguyen-491587216",
    href: "https://www.linkedin.com/in/howie-nguyen-491587216/",
  },
  {
    label: "GitHub",
    value: "Howie315",
    href: "https://github.com/Howie315",
  },
];

export const profile = {
  alt: "Portrait of Howie Nguyen",
  image: profileImage,
} as const;
