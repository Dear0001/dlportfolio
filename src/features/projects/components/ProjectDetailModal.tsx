"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { Project } from "../types/project.types";
import { hostOf } from "../utils/hostOf";
import { ProjectStatus } from "./ProjectStatus";

interface ProjectDetailModalProps {
  project: Project | null;
  onClose: () => void;
}

const Block = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="border-t pt-5">
    <h3 className="font-semibold">{title}</h3>
    <div className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{children}</div>
  </section>
);

export const ProjectDetailModal = ({ project: selected, onClose }: ProjectDetailModalProps) => {
  // Keep showing the last project while the dialog animates closed; dropping
  // it straight away would empty the dialog before it fades out.
  const [lastShown, setLastShown] = useState(selected);
  if (selected && selected !== lastShown) setLastShown(selected);
  const project = selected ?? lastShown;

  return (
    <Dialog open={selected !== null} onOpenChange={(open) => !open && onClose()}>
      {project && (
        <DialogContent className="max-h-[88vh] max-w-2xl overflow-y-auto bg-card p-6 sm:p-8">
          <DialogHeader className="space-y-2 text-left">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <ProjectStatus status={project.status} />
              <span className="text-sm text-muted-foreground">{project.context}</span>
            </div>
            <DialogTitle className="font-display text-3xl font-semibold">
              {project.name}
            </DialogTitle>
            <DialogDescription className="text-base text-foreground">
              {project.summary}
            </DialogDescription>
          </DialogHeader>
  
          <div className="mt-2 space-y-6">
            <Block title="Overview">
              <p>{project.overview}</p>
            </Block>
  
            {project.features && (
              <Block title="What it does">
                <ul className="grid list-disc gap-x-8 gap-y-1.5 pl-5 sm:grid-cols-2">
                  {project.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </Block>
            )}
  
            {project.architecture && (
              <Block title="How it's built">
                <p>{project.architecture}</p>
              </Block>
            )}
  
            <Block title="My contribution">
              <ul className="list-disc space-y-1.5 pl-5">
                {project.contribution.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Block>
  
            <Block title="Stack">
              <p className="font-mono text-[13px] text-foreground">
                {project.stack.join(", ")}
              </p>
            </Block>
  
            {project.note && (
              <p className="text-sm text-muted-foreground">{project.note}</p>
            )}
  
            <div className="flex flex-wrap gap-3">
              <Button asChild>
                <Link href={`/projects/${project.slug}`}>
                  Read full case study
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              {project.url && (
                <Button asChild variant="outline" className="bg-transparent">
                  <a href={project.url} target="_blank" rel="noopener noreferrer">
                    Visit {hostOf(project.url)}
                    <ExternalLink aria-hidden="true" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
};
