import { chapters } from "@/data/navigation";
import { profile } from "@/data/profile";

/** The shape of Navigation at the top of a page. Keep the two in step. */
export const HeaderSkeleton = () => (
  <div className="absolute inset-x-0 top-0 border-b border-transparent">
    <div className="shell flex h-16 items-center justify-between">
      <span className="font-display text-lg font-semibold">
        <span className="bone">{profile.name}</span>
      </span>
      <div className="hidden items-center gap-1 lg:flex">
        {chapters.map((item) => (
          <span key={item.id} className="px-3 py-2 text-sm">
            <span className="bone">{item.label}</span>
          </span>
        ))}
      </div>
      <div className="flex items-center gap-2 lg:hidden">
        <span className="px-3 py-2.5 text-sm font-medium">
          <span className="bone">Contact</span>
        </span>
        <span className="-mr-2 p-3">
          <span className="bone-block block h-5 w-5" />
        </span>
      </div>
    </div>
  </div>
);
