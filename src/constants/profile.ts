export const SITE_URL_DEFAULT = "https://carlosreyes.me"

export const PROFILE = Object.freeze({
  name: "Carlos Reyes",
  handle: "carlosreyesdev",
  role: "Full Stack Software Engineer",
  tagline:
    "Building software and products end to end — sharing projects, field notes, and personal tools.",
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
    name: "Instagram",
    handle: `@${PROFILE.handles.instagram}`,
    href: `https://www.instagram.com/${PROFILE.handles.instagram}`,
    kind: "social",
  },
  {
    name: "Email",
    handle: PROFILE.email,
    href: `mailto:${PROFILE.email}`,
    kind: "contact",
  },
]

export const PAGE_META = Object.freeze({
  home: {
    title: `${PROFILE.name} — ${PROFILE.role}`,
    description: `${PROFILE.role}. ${PROFILE.tagline}`,
    ogImage: "/og/home.png",
    ogImageAlt: `${PROFILE.name} — ${PROFILE.role}`,
  },
  projects: {
    title: `Projects — ${PROFILE.name}`,
    description: `Products, client work, and open-source tools built by ${PROFILE.name}.`,
    ogImage: "/og/projects.png",
    ogImageAlt: `Projects built by ${PROFILE.name}`,
  },
  microblog: {
    title: `Microblog — ${PROFILE.name}`,
    description: "Short notes, code snippets, curated links, and build logs.",
    ogImage: "/og/microblog.png",
    ogImageAlt: `Microblog — ${PROFILE.name}`,
  },
  things: {
    title: `Things — ${PROFILE.name}`,
    description:
      "What I am working on now, the tools I use, interactive lab experiments, and direct links.",
    ogImage: "/og/things.png",
    ogImageAlt: `Things — Now, Uses, Lab, and Links — ${PROFILE.name}`,
  },
})
