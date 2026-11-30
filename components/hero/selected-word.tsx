import { cn } from "@/lib/utils"

/* "modern", marked the way a design tool marks a selected layer: a hairline frame with four square
   handles at its corners and a small size tag under it, the modern counterpart of the gold-leaf
   "classical". It is drawn outside the word's box, so it never moves the headline. Ink only. */
export function SelectedWord({ children, className }: { children: React.ReactNode; className?: string }) {
  const handle = "absolute size-[0.14em] min-h-1.5 min-w-1.5 border border-foreground bg-background"
  return (
    <span className={cn("relative inline-block", className)}>
      {children}
      <span aria-hidden className="pointer-events-none absolute -inset-x-[0.05em] -top-[0.02em] -bottom-[0.06em] border border-foreground/70">
        <span className={cn(handle, "-top-[0.07em] -left-[0.07em]")} />
        <span className={cn(handle, "-top-[0.07em] -right-[0.07em]")} />
        <span className={cn(handle, "-bottom-[0.07em] -left-[0.07em]")} />
        <span className={cn(handle, "-right-[0.07em] -bottom-[0.07em]")} />
        <span className="absolute top-full left-1/2 mt-[0.16em] -translate-x-1/2 rounded-[4px] bg-foreground px-[0.35em] py-[0.08em] font-mono text-[max(9px,0.16em)] leading-none font-normal tracking-normal whitespace-nowrap text-background">
          Fill × Hug
        </span>
      </span>
    </span>
  )
}
