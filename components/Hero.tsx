"use client";

import { useState, useRef, useEffect, useId, UIEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Background from "./Background";
import ProjectSignal from "./ProjectSignal";
import ProjectActions from "./ProjectActions";
import ContactForm from "./ContactForm";
import Link from "next/link";
import Mindmap from "./Mindmap";

import { projects, domains, thoughtsData, projectKindLabel, type Project, type Domain, type ThoughtArticle } from "./data";
export type { Project, Domain, ThoughtArticle };

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Escape to close, focus moves into the dialog, Tab stays inside, focus returns on close.
function useDialog(isOpen: boolean, onClose: () => void) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;
    dialog?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !dialog) return;
      const items = dialog.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (!dialog.contains(active)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus();
    };
  }, [isOpen]);

  return dialogRef;
}

export default function Hero() {
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [activeThought, setActiveThought] = useState<ThoughtArticle | null>(null);
  const [activeDomain, setActiveDomain] = useState<Domain | null>(null);
  const [hoveredDomain, setHoveredDomain] = useState<string | null>(null);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const projectDialogRef = useDialog(activeProject !== null, () => setActiveProject(null));
  const domainOpenerRef = useRef<HTMLElement | null>(null);
  const domainDialogRef = useDialog(activeDomain !== null, () => setActiveDomain(null));
  const thoughtDialogRef = useDialog(activeThought !== null, () => setActiveThought(null));

  // While the deep-dive is open the page behind it must not scroll; on close, focus returns to the node that opened it
  // (Safari doesn't focus buttons on click, so the opener is tracked explicitly).
  useEffect(() => {
    if (activeDomain) {
      const previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => { document.body.style.overflow = previous; };
    }
    domainOpenerRef.current?.focus();
    domainOpenerRef.current = null;
  }, [activeDomain]);

  const handleScroll = (e: UIEvent<HTMLDivElement>) => {
    const container = e.currentTarget;
    const scrollCenter = container.scrollLeft + container.clientWidth / 2;
    
    let minDistance = Infinity;
    let closestIndex = 0;
    
    Array.from(container.children).forEach((child) => {
      const htmlChild = child as HTMLElement;
      if (!htmlChild.classList.contains('project-card')) return;
      
      const childCenter = htmlChild.offsetLeft + htmlChild.clientWidth / 2;
      const distance = Math.abs(scrollCenter - childCenter);
      
      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = parseInt(htmlChild.dataset.index || "0", 10);
      }
    });
    
    if (closestIndex !== focusedIndex) {
      setFocusedIndex(closestIndex);
    }
  };

  return (
    <main className="relative bg-deep text-ink">
      <Background />

      <section className="relative flex min-h-[100svh] flex-col px-5 py-5 sm:px-8 md:px-12 md:py-8 lg:px-[7vw] overflow-hidden">
        <header className="relative z-20 flex items-center justify-between text-[9px] uppercase tracking-[.34em] text-[#c1d1d0]/70">
          <p>Shubhika Pradeep</p>
          <nav aria-label="Sections" className="hidden md:block">
            <ul className="flex items-center gap-8">
              {[["projects", "#projects"], ["research", "#research"], ["teaching", "#teaching"], ["thoughts", "#thoughts"], ["contact", "#contact"]].map(([label, href]) => (
                <li key={href}>
                  <a href={href} className="transition-colors duration-500 hover:text-white">{label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <p>Portfolio / 2026</p>
        </header>

        <div className="relative flex flex-1 flex-col md:flex-row md:items-center mt-12 md:mt-0">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 1.35, ease: "easeOut" }}
            className="relative z-30 max-w-[650px] pt-8 md:pt-0"
          >
            <p className="mb-5 text-[10px] uppercase tracking-[.42em] text-[#bfd1cf]/70">
              signals from somewhere deep.
            </p>
            <h1 className="font-serif text-[clamp(4.5rem,15vw,10rem)] font-medium leading-[.9] tracking-[-.05em] text-[#f4f7f6] drop-shadow-md">
              hi, i’m
              <span className="block italic text-white drop-shadow-lg">Shubhika Pradeep.</span>
            </h1>
            <p className="mt-8 max-w-[480px] text-[18px] font-light leading-7 tracking-[.15em] text-[#dce7e5] opacity-90 md:ml-2 md:text-[19px]">
              building things that think, and
              <br className="hidden md:block" />
              {" "}sometimes feel a little human.
            </p>
          </motion.div>

          <motion.img
            src="/character.webp"
            alt="Illustration of Shubhika seen from behind, sitting at the end of a concrete ledge"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, y: [0, -10, 0], rotate: [-0.3, 0.3, -0.3] }}
            style={{ filter: "drop-shadow(0px 20px 40px rgba(2,11,16,0.6)) brightness(0.92) contrast(1.05)" }}
            className="pointer-events-none relative z-10 -ml-8 mt-4 w-[115%] max-w-[600px] object-contain md:absolute md:bottom-[-10px] md:right-[5%] md:mt-0 md:ml-0 md:w-[740px] lg:right-[10%] lg:w-[860px]"
            transition={{
              opacity: { duration: 2.2, ease: "easeOut" },
              y: { duration: 6, repeat: Infinity, ease: "easeInOut" },
              rotate: { duration: 6, repeat: Infinity, ease: "easeInOut" },
            }}
          />
        </div>

        <footer className="relative z-40 flex items-end justify-between text-[9px] uppercase tracking-[.24em] text-[#bdcccb]/60">
          <p className="max-w-[150px] leading-5">scroll slowly<br />stay awhile</p>
          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-[#b5cbca]/40" />
            <span>01 / 06</span>
          </div>
        </footer>
      </section>

      <section id="projects" className="relative z-20 min-h-screen overflow-hidden bg-[#061c27]/25 px-5 py-24  sm:px-8 md:px-12 lg:px-[7vw]">
        <SectionHeading index="02" eyebrow="selected transmissions" title="projects." />
        
        <div 
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="mt-20 flex w-full gap-8 md:gap-16 snap-x snap-mandatory overflow-x-auto overflow-y-hidden pb-12 pt-4 hide-scrollbar"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          <div className="w-[5vw] shrink-0 md:w-[calc(50vw-250px)]" />
          {projects.map((project, i) => (
            <div 
              key={project.index} 
              data-index={i}
              className="project-card shrink-0 snap-center"
            >
              <ProjectSignal 
                project={project} 
                isFocused={focusedIndex === i}
                onClick={() => {
                  if (focusedIndex === i) {
                    setActiveProject(project);
                  } else {
                    // Clicked unfocused card - scroll it into view
                    const container = scrollContainerRef.current;
                    if (container) {
                      const card = container.querySelector(`[data-index="${i}"]`) as HTMLElement;
                      if (card) {
                        container.scrollTo({
                          left: card.offsetLeft - container.clientWidth / 2 + card.clientWidth / 2,
                          behavior: "smooth"
                        });
                      }
                    }
                  }
                }} 
              />
            </div>
          ))}
          <div className="w-[5vw] shrink-0 md:w-[calc(50vw-250px)]" />
        </div>
        
        <AnimatePresence>
          {activeProject && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center px-5 bg-[#020b10]/80 backdrop-blur-md"
              onClick={() => setActiveProject(null)}
            >
              <motion.div
                initial={{ opacity: 0, y: 40, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.95 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                ref={projectDialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="project-dialog-title"
                className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-[#b5cbca]/20 bg-[#061c27] p-8 md:p-12 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  aria-label="Close project details"
                  className="absolute right-6 top-6 text-[#b8ccca]/60 transition-colors hover:text-white"
                >
                  <span aria-hidden="true">✕</span>
                </button>
                <p className="text-[10px] tracking-[.3em] text-[#b8ccca]/55">
                  {activeProject.index} / PROJECT OVERVIEW
                  {activeProject.status === "in-development" && <span className="text-[#e6d3a8]/80"> · IN DEVELOPMENT</span>}
                </p>
                <p className="mt-2 text-[10px] uppercase tracking-[.22em] text-[#e6d3a8]/75">{projectKindLabel[activeProject.kind]}</p>
                <h3 id="project-dialog-title" className="mt-4 font-serif text-4xl text-[#dce7e5] md:text-5xl">{activeProject.title}</h3>
                <p className="mt-6 text-sm font-light leading-7 tracking-[.1em] text-[#ccd9d7]/80 md:text-base whitespace-pre-line">
                  {activeProject.description}
                </p>
                
                <div className="mt-10 grid gap-8 md:grid-cols-2">
                  <div>
                    <h4 className="text-[10px] uppercase tracking-[.25em] text-[#b8ccca]/50 mb-3">Tech Stack</h4>
                    <ul className="flex flex-wrap gap-2">
                      {activeProject.techStack.map(tech => (
                        <li key={tech} className="rounded-full border border-[#b5cbca]/20 bg-[#173846]/30 px-3 py-1 text-[11px] text-[#ccd9d7]/70">{tech}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-[10px] uppercase tracking-[.25em] text-[#b8ccca]/50 mb-3">Key Features</h4>
                    <ul className="space-y-2">
                      {activeProject.features.map(feat => (
                        <li key={feat} className="text-xs text-[#ccd9d7]/70">• {feat}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <ProjectActions project={activeProject} className="mt-12 border-t border-[#b5cbca]/10 pt-8" />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <section id="research" className="relative z-20 flex min-h-[80vh] items-center bg-[#04202c]/35 px-5 py-24 sm:px-8 md:px-12 lg:px-[7vw]">
        <div className="w-full">
          <SectionHeading index="03" eyebrow="depth soundings" title="research." />
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="mt-16 max-w-3xl md:mt-24"
          >
            <p className="text-[10px] uppercase tracking-[.3em] text-[#b8ccca]/60">QuaNaD Lab · PES University · Nov 2024 – May 2026</p>
            <h3 className="mt-5 font-serif text-[clamp(2.25rem,5.5vw,4.25rem)] leading-[1] tracking-[-.03em] text-[#f4f7f6]">
              do neural networks learn <span className="italic text-white">topology</span>, or the dataset?
            </h3>
            <p className="mt-8 max-w-2xl text-[16px] font-light leading-8 tracking-[.03em] text-[#dce7e5]/88 md:text-[17px]">
              I built physics-informed Hamiltonian generators and winding-number labels, then benchmarked KNN, MLP and CNN models on clean data and on
              unseen winding numbers and shifted parameters. Strong clean-data results did not guarantee generalization. The proposed next step is
              disorder and non-Hermitian systems.
            </p>
            <ul aria-label="Status of this work" className="mt-6 flex flex-wrap gap-2 text-[10px] uppercase tracking-[.2em]">
              <li className="rounded-full border border-[#9fd1c6]/40 px-3 py-1 text-[#bfe3da]">generators, labels, models · implemented</li>
              <li className="rounded-full border border-[#9bbbe0]/40 px-3 py-1 text-[#c3d6ee]">generalization limits · reported</li>
              <li className="rounded-full border border-[#e6d3a8]/45 px-3 py-1 text-[#e6d3a8]">disorder / non-Hermitian · proposed</li>
            </ul>
            <Link
              href="/research/qunad"
              className="group mt-10 inline-flex min-h-[48px] items-center gap-3 rounded-full border border-white/25 bg-white/[.06] px-7 py-3 text-[11px] uppercase tracking-[.28em] text-[#e0e8e6] backdrop-blur-md transition-colors duration-500 hover:border-white/50 hover:bg-white/[.12] hover:text-white"
            >
              read the case study <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </Link>
          </motion.div>
        </div>
      </section>

      <section id="interests" className="relative z-20 flex min-h-screen flex-col justify-center bg-[#051822]/30 px-5 py-24  sm:px-8 md:px-12 lg:px-[7vw]">
        <SectionHeading index="04" eyebrow="drifting signals" title="things i think about." />
        
        <Mindmap
          domains={domains}
          activeId={activeDomain?.id ?? null}
          hoveredId={hoveredDomain}
          onHover={setHoveredDomain}
          onSelect={(domain, opener) => {
            domainOpenerRef.current = opener;
            setActiveDomain(domain);
          }}
        />

        <AnimatePresence>
          {activeDomain && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overscroll-contain bg-[#020b10]/80 px-4 py-4 backdrop-blur-md pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]"
              onClick={() => setActiveDomain(null)}
            >
              <motion.div
                initial={{ opacity: 0, y: 40, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.95 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                ref={domainDialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="domain-dialog-title"
                className="relative my-auto w-full max-w-xl overflow-x-hidden rounded-3xl border border-[#b5cbca]/20 bg-[#061c27] px-6 pb-8 pt-5 shadow-2xl sm:px-10 sm:pb-10"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center gap-4">
                  <span aria-hidden="true" className="flex h-9 w-9 flex-none items-center justify-center rounded-full border border-[#b5cbca]/30 bg-[radial-gradient(circle_at_50%_40%,rgba(220,231,229,.22),rgba(23,56,70,.4))] text-[10px] tabular-nums tracking-[.1em] text-[#dce7e5] shadow-[0_0_14px_rgba(182,208,207,.18)]">
                    {String(domains.findIndex((d) => d.id === activeDomain.id) + 1).padStart(2, "0")}
                  </span>
                  <p className="min-w-0 flex-1 text-[10px] tracking-[.3em] text-[#b8ccca]/60">DEEP DIVE</p>
                  <button
                    type="button"
                    onClick={() => setActiveDomain(null)}
                    aria-label="Close"
                    className="-mr-2 flex h-11 w-11 flex-none items-center justify-center rounded-full text-[#b8ccca]/70 transition-colors hover:bg-white/[.06] hover:text-white"
                  >
                    <span aria-hidden="true">✕</span>
                  </button>
                </div>

                <h3 id="domain-dialog-title" className="mt-6 max-w-[18ch] text-balance font-serif text-[32px] leading-[1.08] text-[#dce7e5] sm:text-4xl md:text-[42px] [overflow-wrap:anywhere]">
                  {activeDomain.title}
                </h3>
                {activeDomain.subtitle && (
                  <p className="mt-3 text-[10px] uppercase leading-relaxed tracking-[.2em] text-[#b8ccca]/55">{activeDomain.subtitle}</p>
                )}
                <p className="mt-6 max-w-[56ch] text-[15px] font-light leading-[1.8] tracking-[.02em] text-[#ccd9d7]/85">
                  {activeDomain.description}
                </p>

                <div className="mt-8 max-w-[56ch] border-t border-[#b5cbca]/10 pt-6">
                  <h4 className="mb-4 text-[10px] uppercase tracking-[.25em] text-[#b8ccca]/55">Related Work</h4>
                  <ul className="flex flex-wrap gap-2.5">
                    {activeDomain.related.length === 0 && <li className="text-[12px] font-light text-[#b8ccca]/55">No linked work yet.</li>}
                    {activeDomain.related.map((rel) => {
                      const cls = "inline-flex min-h-[40px] items-center rounded-full border border-[#b5cbca]/15 bg-[#173846]/40 px-4 py-2 text-[12px] leading-snug tracking-wide text-[#ccd9d7]/85";
                      if (!rel.href) return <li key={rel.label}><span className={cls}>{rel.label}</span></li>;
                      const external = rel.href.startsWith("http");
                      return (
                        <li key={rel.label}>
                          <a href={rel.href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className={`${cls} gap-2 transition-colors hover:border-white/35 hover:bg-[#173846]/75 hover:text-white`}>
                            {rel.label} <span aria-hidden="true">{external ? "↗" : "→"}</span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <section id="experience" className="relative z-20 flex min-h-screen items-center bg-[#031721]/40 px-5 py-24  sm:px-8 md:px-12 lg:px-[7vw]">
        <div className="w-full">
          <SectionHeading index="05" eyebrow="drifting through time" title="experience." />
          <div className="mt-16 ml-auto max-w-2xl rounded-3xl border border-white/5 bg-[#0a141e]/50 p-8 backdrop-blur-md md:mt-24 md:p-12">
            <TimelineItem year="2026" title="Research Intern — PESU Research Foundation" detail="adapting an earth-observation model to South India." expandedDetail="as an equal contributor in a two-person team, adapted the Prithvi-EO-2.0 geospatial foundation model with LoRA and built a resumable Sentinel-2 data pipeline on Google Earth Engine." />
            <TimelineItem year="2024 – 2026" title="Research — QuaNaD Lab, PES University" detail="exploring what ML models actually understand." expandedDetail="studied whether neural networks learn topological invariants or dataset-specific patterns. Performance degraded on unseen winding numbers and shifted parameters, which points toward disorder and non-Hermitian systems as the next test." href="/research/qunad" linkLabel="read the case study" />
            <TimelineItem year="2024" title="AI Automation Intern — Taskformer (mental wellness centre)" detail="putting AI into real human environments." expandedDetail="built chatbots and workflows that had to function in actual healthcare settings." />
          </div>
        </div>
      </section>

      <section id="teaching" className="relative z-20 flex min-h-screen items-center bg-[#04202c]/30 px-5 py-24 sm:px-8 md:px-12 lg:px-[7vw]">
        <div className="w-full">
          <SectionHeading index="06" eyebrow="passing the current along" title="teaching & mentorship." />
          <p className="mt-10 max-w-2xl text-[16px] font-light leading-8 tracking-[.03em] text-[#dce7e5]/85 md:text-[17px]">
            From teaching my own sections, to reviewing and supporting other teachers, to a specialized AI course.
          </p>
          <ol className="mt-16 grid gap-6 md:mt-20 md:grid-cols-2">
            <TeachingStep n="01" role="Section Leader" org="Stanford Code in Place" body="Served as a Section Leader twice, teaching my own sections." />
            <TeachingStep
              n="02"
              role="Section Leader Mentor"
              org="Stanford Code in Place · a subsequent term"
              body="Reviewed other Section Leaders' work and supported students through the online Connect platform. I connected with 100+ students there."
            />
            <TeachingStep n="03" role="Section Leader" org="Probability for AI (PAI)" body="Section Leader, Oct – Dec 2026." />
            <TeachingStep
              n="04"
              role="Research Contributor"
              org="Code in Place AI Evaluation Project"
              body="Acknowledged contributor, not an author: one of the teaching assistants who evaluated feedback quality for “Aligning Small Language Models for Programming Feedback” (Koutcheme, Woodrow and Piech, SIGCSE TS 2026, doi:10.1145/3770762.3772539)."
            />
          </ol>
        </div>
      </section>

      <section id="thoughts" className="relative z-20 flex min-h-screen items-center bg-[#02131c]/58 px-5 py-24  sm:px-8 md:px-12 lg:px-[7vw]">
        <div className="w-full">
          <SectionHeading index="07" eyebrow="notes from below" title="thoughts." />
          <div className="mt-16 grid gap-8 md:mt-24 md:grid-cols-3">
            {thoughtsData.map(t => (
              <Thought key={t.id} thought={t} onClick={() => setActiveThought(t)} />
            ))}
          </div>
        </div>

        <AnimatePresence>
          {activeThought && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center bg-[#010a0f]/80 p-4 backdrop-blur-xl"
              onClick={() => setActiveThought(null)}
            >
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 10, opacity: 0 }}
                ref={thoughtDialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="thought-dialog-title"
                className="relative max-h-[85vh] w-full max-w-[640px] overflow-y-auto rounded-3xl border border-white/10 bg-[#0a141e]/90 p-8 shadow-2xl md:p-14 hide-scrollbar"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setActiveThought(null)}
                  aria-label="Close note"
                  className="absolute right-6 top-6 text-3xl font-light text-[#b8ccca]/60 transition-colors hover:text-white"
                >
                  <span aria-hidden="true">×</span>
                </button>
                <p className="text-[11px] tracking-[.3em] text-[#b8ccca]/55">{activeThought.date} / NOTE</p>
                <h3 id="thought-dialog-title" className="mt-8 font-serif text-[32px] md:text-[42px] text-[#dce7e5] leading-[1.1]">{activeThought.title}</h3>
                <div className="mt-10 text-[15px] font-light leading-relaxed tracking-wide text-[#ccd9d7]/90 md:text-[17px] whitespace-pre-line">
                  {activeThought.content}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <section id="contact" className="relative z-20 flex min-h-screen items-center bg-[#010e15]/72 px-5 py-24  sm:px-8 md:px-12 lg:px-[7vw]">
        <div className="w-full">
          <SectionHeading index="08" eyebrow="send a signal" title="contact." />
          <div className="mt-16 flex flex-col gap-6 md:mt-24 md:grid md:grid-cols-2 md:gap-8">
            <a href="mailto:shubhikaiyer@gmail.com" className="group inline-flex min-w-0 flex-col">
              <span className="text-[10px] uppercase tracking-[.3em] text-[#b8ccca]/60 transition-colors group-hover:text-[#e0e8e6]">Email</span>
              <span className="mt-2 font-serif text-[clamp(1.5rem,3vw,3rem)] leading-[1.1] text-[#dce7e5] [overflow-wrap:anywhere] transition-colors duration-500 group-hover:text-[#ffffff]">shubhikaiyer@gmail.com</span>
            </a>

            <a href="https://www.linkedin.com/in/shubhika-pradeep/" target="_blank" rel="noopener noreferrer" className="group inline-flex min-w-0 flex-col">
              <span className="text-[10px] uppercase tracking-[.3em] text-[#b8ccca]/60 transition-colors group-hover:text-[#e0e8e6]">LinkedIn</span>
              <span className="mt-2 font-serif text-[clamp(1.5rem,3vw,3rem)] leading-[1.1] text-[#dce7e5] [overflow-wrap:anywhere] transition-colors duration-500 group-hover:text-[#ffffff]">linkedin/shubhika-pradeep</span>
            </a>
            <a href="https://github.com/Shubhikapradeep" target="_blank" rel="noopener noreferrer" className="group inline-flex min-w-0 flex-col">
              <span className="text-[10px] uppercase tracking-[.3em] text-[#b8ccca]/60 transition-colors group-hover:text-[#e0e8e6]">GitHub</span>
              <span className="mt-2 font-serif text-[clamp(1.5rem,3vw,3rem)] leading-[1.1] text-[#dce7e5] [overflow-wrap:anywhere] transition-colors duration-500 group-hover:text-[#ffffff]">github/Shubhikapradeep</span>
            </a>
            <div className="group inline-flex min-w-0 flex-col">
              <span className="text-[10px] uppercase tracking-[.3em] text-[#b8ccca]/60 transition-colors group-hover:text-[#e0e8e6]">Discord</span>
              <span className="mt-2 font-serif text-[clamp(1.5rem,3vw,3rem)] leading-[1.1] text-[#dce7e5] [overflow-wrap:anywhere] transition-colors duration-500 group-hover:text-[#ffffff]">schrodingers_lover</span>
            </div>
          </div>
          <div className="mt-20 max-w-3xl md:mt-28">
            <h3 id="contact-form-heading" className="text-[10px] uppercase tracking-[.3em] text-[#b8ccca]/60">
              or leave a message
            </h3>
            <ContactForm labelledBy="contact-form-heading" />
          </div>
          <div className="mt-16 md:mt-24">
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-full border border-white/20 bg-white/5 px-8 py-4 text-[11px] uppercase tracking-[.3em] text-white shadow-[0_0_20px_rgba(255,255,255,0.05)] backdrop-blur-md transition-all duration-500 hover:border-white/40 hover:bg-white/10 hover:shadow-[0_0_30px_rgba(255,255,255,0.15)] hover:scale-105"
            >
              <span>Download Resume</span>
              <span className="transition-transform duration-300 group-hover:translate-y-[2px]">↓</span>
            </a>
          </div>
          <p className="mt-12 text-[10px] uppercase tracking-[.34em] text-[#bfd1cf]/55">
            if something here resonated, we should probably talk.
          </p>
        </div>
      </section>
    </main>
  );
}

function SectionHeading({
  index,
  eyebrow,
  title,
}: {
  index: string;
  eyebrow: string;
  title: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 1.2, ease: "easeOut" }}
    >
      <p className="text-[10px] uppercase tracking-[.42em] text-[#bfd1cf]/60">
        {index} / {eyebrow}
      </p>
      <h2 className="mt-4 font-serif text-[clamp(4rem,9vw,8rem)] leading-[.8] tracking-[-.07em] text-[#dce7e5]">
        {title}
      </h2>
    </motion.div>
  );
}

function TimelineItem({ year, title, detail, expandedDetail, href, linkLabel }: { year: string; title: string; detail: string; expandedDetail: string; href?: string; linkLabel?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 1, ease: "easeOut" }}
      className="mb-16 md:mb-14 group last:mb-0"
    >
      <h3>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-controls={isOpen ? panelId : undefined}
          className="block w-full text-left"
        >
          <span className="flex items-center gap-4">
            <span className="text-[12px] md:text-[11px] tracking-[.25em] text-[#b8ccca]/40 transition-colors group-hover:text-[#e0e8e6]/70">{year}</span>
            <span aria-hidden="true" className="text-[#b8ccca]/40 transition-transform duration-300" style={{ transform: isOpen ? "rotate(45deg)" : "none" }}>+</span>
          </span>
          <span className="mt-3 block max-w-full md:max-w-[500px] font-serif text-[32px] leading-[1.2] tracking-[.02em] text-white/95 drop-shadow-sm transition-colors group-hover:text-white md:text-[42px]">{title}</span>
        </button>
      </h3>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <p className="mt-5 max-w-full md:max-w-[500px] text-[18px] font-light leading-relaxed tracking-wide text-[#f4f7f6]/95 md:text-[20px]">{detail}</p>
            <p className="mt-4 max-w-full md:max-w-[500px] text-[16px] font-light leading-relaxed tracking-wide text-[#f4f7f6]/80 md:text-[18px]">{expandedDetail}</p>
            {href && (
              <Link href={href} className="mt-5 inline-flex min-h-[44px] items-center gap-2 text-[11px] uppercase tracking-[.25em] text-[#b8ccca] transition-colors hover:text-white">
                {linkLabel ?? "read more"} <span aria-hidden="true">→</span>
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function Thought({ thought, onClick }: { thought: ThoughtArticle; onClick: () => void }) {
  return (
    <motion.button
      onClick={onClick}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="group rounded-2xl md:rounded-xl border border-[#b5cbca]/10 md:border-0 md:border-t md:border-[#b5cbca]/20 px-6 py-8 md:px-4 md:py-6 text-left transition-all duration-500 hover:border-[#b5cbca]/40 hover:bg-white/[0.03] bg-[#0a141e]/30 md:bg-transparent"
    >
      <p className="text-[11px] md:text-[10px] tracking-[.28em] text-[#b8ccca]/60 md:text-[#b8ccca]/50 transition-colors group-hover:text-[#b8ccca]/80">{thought.date} / NOTE</p>
      <h3 className="mt-6 font-serif text-[28px] leading-[1.1] text-[#dce7e5] transition-colors group-hover:text-white md:text-4xl">{thought.title}</h3>
      <p className="mt-6 md:mt-4 text-[11px] md:text-[10px] uppercase tracking-[.24em] text-[#b8ccca]/80 md:text-[#b8ccca]/60 transition-colors group-hover:text-[#e0e8e6] md:group-hover:underline underline-offset-4">read note →</p>
    </motion.button>
  );
}

function TeachingStep({ n, role, org, body }: { n: string; role: string; org: string; body: string }) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 1, ease: "easeOut" }}
      className="rounded-3xl border border-white/5 bg-[#0a141e]/50 p-8 backdrop-blur-md md:p-10"
    >
      <p className="text-[11px] tracking-[.25em] text-[#b8ccca]/45">{n}</p>
      <h3 className="mt-3 font-serif text-[30px] leading-[1.15] tracking-[.01em] text-white/95 md:text-[36px]">{role}</h3>
      <p className="mt-2 text-[10px] uppercase tracking-[.22em] text-[#e6d3a8]/75">{org}</p>
      <p className="mt-5 text-[15px] font-light leading-relaxed tracking-wide text-[#f4f7f6]/80 md:text-[16px]">{body}</p>
    </motion.li>
  );
}
