import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { StreamTitle } from "@/components/site/StreamTitle";
import { FilterChips } from "@/components/work/FilterChips";
import { ProjectList } from "@/components/work/ProjectList";
import { ProjectMap } from "@/components/work/ProjectMap";
import { projects } from "@/content/projects";
import { filtersToSearch, NO_FILTERS, parseWorkFilters, type WorkFilters } from "@/content/workFilters";
import { Seo } from "@/seo/Seo";

export default function Work() {
  const { search } = useLocation();
  const navigate = useNavigate();
  // The prerendered page has no query string, so filters start empty and the URL's apply after mount.
  const [filters, setFilters] = useState<WorkFilters>(NO_FILTERS);
  useEffect(() => setFilters(parseWorkFilters(search)), [search]);
  // A dimmed brief-project dot clears the filters, then its row is scrolled to once it is back in the list.
  const [pending, setPending] = useState<string | null>(null);
  useEffect(() => {
    if (!pending) return;
    document.getElementById(pending)?.scrollIntoView?.();
    setPending(null);
  }, [pending, filters]);
  const change = (next: WorkFilters) => {
    setFilters(next);
    navigate({ search: filtersToSearch(next) }, { replace: true });
  };
  const showInList = (slug: string) => {
    setPending(slug);
    change(NO_FILTERS);
  };

  return (
    <div className="page">
      <Seo title="Work" description={"Client work, Sparkbeta Tech projects and personal projects by Krishna Dabhi: RAG chatbots, automation, AI search visibility, computer vision and data."} path="/work" />
      <header className="page-head">
        <StreamTitle text="Work" />
        <p className="lede">Client work, projects from my time at Sparkbeta Tech, and college and personal builds.</p>
      </header>
      <FilterChips filters={filters} onChange={change} />
      <ProjectMap projects={projects} filters={filters} onShowInList={showInList} />
      <ProjectList filters={filters} />
    </div>
  );
}
