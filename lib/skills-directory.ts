/* Design and UI skills from outside creative-ui, picked by hand for the /skills page.
   Every repo and install command was checked against its README on 2026-11-30. No star counts:
   they go stale, and the page only shows what stays true. Keep the blurbs in our own words. */

export type ExternalSkill = {
  title: string
  author: string
  repo: string
  /** What it hands the agent, in one sentence. */
  blurb: string
  /** The install line exactly as the skill's README gives it. */
  command: string
}

export type SkillShelf = {
  id: string
  title: string
  /** When to reach for this shelf. */
  note: string
  skills: ExternalSkill[]
}

export const SKILL_SHELVES: SkillShelf[] = [
  {
    id: "direction",
    title: "Direction",
    note: "For a new page or product: they make the agent choose a look before it writes code.",
    skills: [
      {
        title: "Frontend Design",
        author: "Anthropic",
        repo: "anthropics/skills",
        blurb: "Commits to one clear aesthetic before building, so the result doesn't read as a template.",
        command: "npx skills add anthropics/skills --skill frontend-design",
      },
      {
        title: "Taste Skill",
        author: "Leon Lin",
        repo: "Leonxlnx/taste-skill",
        blurb: "Art direction with measurable rules, reference images and a browser check of the finished page.",
        command: "npx skills add Leonxlnx/taste-skill --skill design-taste-frontend",
      },
      {
        title: "Hallmark",
        author: "Hassan El Mghari",
        repo: "Nutlope/hallmark",
        blurb: "Design rules plus a linter that flags the usual tells of a generated landing page.",
        command: "npx skills add nutlope/hallmark",
      },
      {
        title: "UI/UX Pro Max",
        author: "Next Level Builder",
        repo: "nextlevelbuilder/ui-ux-pro-max-skill",
        blurb: "A searchable reference of UI styles, palettes, type pairings and UX rules, across many stacks.",
        command: "gh skill install nextlevelbuilder/ui-ux-pro-max-skill .claude/skills/ui-ux-pro-max",
      },
      {
        title: "Canvas Design",
        author: "Anthropic",
        repo: "anthropics/skills",
        blurb: "Writes a visual philosophy first, then renders it as a finished poster or artwork in PNG or PDF.",
        command: "npx skills add anthropics/skills --skill canvas-design",
      },
    ],
  },
  {
    id: "review",
    title: "Review",
    note: "For UI that already exists: they audit it and say what to fix, line by line.",
    skills: [
      {
        title: "Impeccable",
        author: "Paul Bakaus",
        repo: "pbakaus/impeccable",
        blurb: "A vocabulary of design commands (critique, audit, polish, bolder, quieter) and a hook that checks each UI edit.",
        command: "npx impeccable install",
      },
      {
        title: "Web Design Guidelines",
        author: "Vercel",
        repo: "vercel-labs/agent-skills",
        blurb: "Audits interface code against Vercel's Web Interface Guidelines and reports findings by file and line.",
        command: "npx skills add vercel-labs/agent-skills --skill web-design-guidelines",
      },
      {
        title: "Baseline UI",
        author: "Julien Thibeaut",
        repo: "ibelick/skills",
        blurb: "Tidies spacing, hierarchy, type and layout in Tailwind UI an agent has just written.",
        command: "npx skills add ibelick/skills --skill baseline-ui",
      },
    ],
  },
  {
    id: "motion",
    title: "Motion",
    note: "For anything that moves: when to animate, which curve, how long, and when not to.",
    skills: [
      {
        title: "Emil Kowalski's skills",
        author: "Emil Kowalski",
        repo: "emilkowalski/skills",
        blurb: "Animate, review and improve animations, break-ui and more. creative-ui is built with them.",
        command: "npx skills add emilkowalski/skills",
      },
    ],
  },
  {
    id: "systems",
    title: "Systems",
    note: "For working inside a component library instead of beside it.",
    skills: [
      {
        title: "shadcn",
        author: "shadcn",
        repo: "shadcn-ui/ui",
        blurb: "Teaches the agent the shadcn CLI, registries and presets, so it adds and composes components the intended way.",
        command: "npx skills add shadcn/ui",
      },
    ],
  },
]
