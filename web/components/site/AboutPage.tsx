import Image from "next/image";
import { aboutPage, principles } from "@/content/about";
import type { Language } from "@/content/site";
import { Contact } from "@/components/home/Contact";
import { Crew } from "@/components/home/Crew";
import { Icon } from "@/components/home/Icon";
import { Process } from "@/components/home/Process";
import { getHome, getProjects, type Project } from "@/lib/content";
import { PageHead } from "./PageHead";
import { SitePage } from "./SitePage";

export async function AboutPage({ language }: { language: Language }) {
  const [home, projects] = await Promise.all([getHome(language), getProjects(language)]);
  const word = (key: keyof typeof aboutPage) => aboutPage[key][language];

  return (
    <SitePage language={language} page="about">
      <PageHead title={word("headline")} text={word("text")} scene="dawn" />
      <section className="story band">
        <div className="wrap">
          <div><h2>{word("storyTitle")}</h2><p>{word("story")}</p></div>
          <div><h2>{word("nowTitle")}</h2><p>{word("now")}</p></div>
        </div>
      </section>
      <section className="rules band">
        <div className="wrap">
          <h2>{word("principlesTitle")}</h2>
          <dl>
            {principles.map(({ name, text }) => <div key={name.en}><dt>{name[language]}</dt><dd>{text[language]}</dd></div>)}
          </dl>
        </div>
      </section>
      {home.team.members.length > 0 && <Crew content={home.team} />}
      {projects.length > 0 && <Projects title={word("projectsTitle")} link={word("projectLink")} projects={projects} />}
      <Process content={home.process} />
      <Contact content={home.contact} language={language} />
    </SitePage>
  );
}

function Projects({ title, link, projects }: { title: string; link: string; projects: Project[] }) {
  return (
    <section className="projects band" id="projects">
      <div className="wrap">
        <h2>{title}</h2>
        <div className="list">
          {projects.map((project, i) => (
            <article key={i}>
              {project.picture && (
                <div className="pic"><Image src={project.picture} alt="" fill sizes="(max-width: 760px) 100vw, 640px" style={{ objectFit: "cover" }} /></div>
              )}
              <h3>{project.title}</h3>
              {project.client && <p className="client">{project.client}</p>}
              {project.summary && <p>{project.summary}</p>}
              {project.url && <a href={project.url} rel="noopener">{link}<Icon name="arrow" /></a>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
