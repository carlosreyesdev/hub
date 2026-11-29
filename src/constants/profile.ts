export const PROFILE = Object.freeze({
  name: "Carlos Reyes",
  handle: "carlosreyesdev",
  role: "Full Stack Software Engineer",
  tagline:
    "Designing and building web products end to end — sharing projects, field notes, and personal tools.",
  location: "Venezuela",
  email: "contact@carlosreyes.me",
  handles: {
    github: "carlosreyesdev",
    linkedin: "carlosreyesdev",
    instagram: "carlosreyesdev",
    x: "carlosreyesdev_",
  },
})

export interface NavItem {
  label: string
  path: string
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", path: "/" },
  { label: "Projects", path: "/projects/" },
  { label: "Microblog", path: "/microblog/" },
  { label: "Things", path: "/things/" },
]

export interface SocialLink {
  name: string
  handle: string
  href: string
  kind: "social" | "blog" | "contact" | "site"
}

export const PROFILE_LINKS: SocialLink[] = [
  {
    name: "Design System",
    handle: "ui.carlosreyes.me",
    href: "https://ui.carlosreyes.me",
    kind: "site",
  },
  {
    name: "La Esquina del Código",
    handle: "esquinadelcodigo.com",
    href: "https://www.esquinadelcodigo.com",
    kind: "blog",
  },
  {
    name: "GitHub",
    handle: `@${PROFILE.handles.github}`,
    href: `https://github.com/${PROFILE.handles.github}`,
    kind: "social",
  },
  {
    name: "X",
    handle: `@${PROFILE.handles.x}`,
    href: `https://x.com/${PROFILE.handles.x}`,
    kind: "social",
  },
  {
    name: "LinkedIn",
    handle: `@${PROFILE.handles.linkedin}`,
    href: `https://www.linkedin.com/in/${PROFILE.handles.linkedin}`,
    kind: "social",
  },
  {
    name: "Email",
    handle: PROFILE.email,
    href: `mailto:${PROFILE.email}`,
    kind: "contact",
  },
]
