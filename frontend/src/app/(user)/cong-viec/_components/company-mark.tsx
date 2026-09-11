import { cn, getImageUrl } from "@/lib/utils"
import { getCompanyMark } from "@/utils/company"

// Square company logo with an initials fallback, shared by the job list, the
// search detail pane, and the job detail page. Pass className to resize or
// restyle the tile; the defaults match the list and detail-pane cards.
export function CompanyMark({
  image,
  name,
  className,
}: {
  image: string | null
  name: string
  className?: string
}) {
  const imageUrl = getImageUrl(image)

  return (
    <div
      className={cn(
        "flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted text-sm font-semibold text-muted-foreground",
        className
      )}
    >
      {imageUrl ? (
        <span
          aria-label={`${name} logo`}
          className="size-full bg-contain bg-center bg-no-repeat"
          role="img"
          style={{ backgroundImage: `url("${imageUrl}")` }}
        />
      ) : (
        getCompanyMark(name)
      )}
    </div>
  )
}
