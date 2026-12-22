import { ERDViewer } from "@/components/erd";
import type { ErdEntity, ErdLayout, ErdRelation } from "../../types/caseStudy.types";

/**
 * A case study's database design, drawn with the shared ERD viewer. The
 * entities, relations and layout come from the case study's own data.
 */
export const DataModel = ({
  entities,
  relations,
  layout,
  title,
}: {
  entities: ErdEntity[];
  relations: ErdRelation[];
  layout: ErdLayout;
  title?: string;
}) => <ERDViewer entities={entities} relations={relations} layout={layout} title={title} />;
