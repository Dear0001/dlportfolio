import Link from "next/link";
import { ecosystem } from "@/data/ecosystem";
import { projects } from "@/features/projects/data/projects";
import { Section } from "@/components/shared/Section";
import { ProjectStatus } from "@/features/projects/components/ProjectStatus";
import { hostOf } from "@/features/projects/utils/hostOf";

export const Ecosystem = () => {
  const products = ecosystem.products
    .map((slug) => projects.find((p) => p.slug === slug))
    .filter((p): p is (typeof projects)[number] => p !== undefined);

  return (
    <Section id="dl-projects" title="DL Projects" intro="My independent software ecosystem.">
      <p className="max-w-[62ch] text-[17px] leading-[1.7]">{ecosystem.intro}</p>

      <div className="mt-10 overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-left text-[15px]">
          <caption className="sr-only">DL Projects products and their status</caption>
          <thead>
            <tr className="border-b-2 border-foreground text-sm">
              <th scope="col" className="py-2 pr-4 font-semibold">Product</th>
              <th scope="col" className="py-2 pr-4 font-semibold">What it is</th>
              <th scope="col" className="py-2 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.slug} className="border-b align-top">
                <th scope="row" className="py-3 pr-4 font-semibold">
                  <Link href={`/projects/${product.slug}`} className="text-link">
                    {product.name}
                  </Link>
                  {product.url && (
                    <span className="mt-1 block font-mono text-xs font-normal text-muted-foreground">
                      {hostOf(product.url)}
                    </span>
                  )}
                </th>
                <td className="py-3 pr-4 text-muted-foreground">{product.summary}</td>
                <td className="whitespace-nowrap py-3">
                  <ProjectStatus status={product.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="mt-14 font-semibold">What I own across them</h3>
      <dl className="mt-5 grid gap-x-10 gap-y-6 sm:grid-cols-2">
        {ecosystem.ownership.map((item) => (
          <div key={item.title}>
            <dt className="font-medium">{item.title}</dt>
            <dd className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{item.text}</dd>
          </div>
        ))}
      </dl>

    </Section>
  );
};
