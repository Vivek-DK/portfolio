import { useEffect, useRef } from 'react'
import Header from './components/Header'
import FacePortrait from './components/FacePortrait'
import AngelicDemo from './components/AngelicDemo'
import TaskDemo from './components/TaskDemo'
import ContactForm from './components/ContactForm'
import certificate from './assets/smarted-certificate.webp'
import { alsoUse, certificates, education, featured, internship, links, moreProjects, skills } from './data'

const External = ({ href, children, ...rest }) => (
  <a href={href} target="_blank" rel="noreferrer" {...rest}>
    {children}
  </a>
)

const ProjectLinks = ({ name, live, code }) => (
  <p className="project-links">
    {live && (
      <External href={live} aria-label={`Open the ${name} live site`}>
        Open live site
      </External>
    )}
    <External href={code} aria-label={`View the ${name} code on GitHub`}>
      View code
    </External>
  </p>
)

const Hero = () => (
  <section id="home" className="hero">
    <div className="wrap hero-grid">
      <div className="hero-text">
        <h1>I build full-stack web apps that put AI to work.</h1>
        <p className="hero-lead">
          I’m Vivek, a full stack developer in Bengaluru. I work in React, Node.js and MongoDB, and in Python when an app needs
          its own model.
        </p>
        <p className="hero-open">B.E. 2026. Open to full-stack roles in Bengaluru or remote.</p>
        <div className="hero-actions">
          <a className="button" href="#projects">
            View my work
          </a>
          <a className="button button-outline" href={links.resume} download="Vivek-D-K-Resume.pdf">
            Download resume
          </a>
        </div>
        <p className="hero-links">
          <External href={links.linkedin}>LinkedIn</External>
          <External href={links.github}>GitHub</External>
          <a href={`mailto:${links.email}`}>Email</a>
        </p>
      </div>
      <FacePortrait />
    </div>
  </section>
)

const Experience = () => {
  const dialog = useRef(null)
  return (
    <section id="experience" className="section">
      <div className="wrap">
        <h2>Experience</h2>
        <div className="job">
          <div>
            <h3>
              {internship.role}, {internship.company}
            </h3>
            <p className="muted">{internship.dates}</p>
            <p className="job-project">{internship.project}</p>
            <p className="muted">{internship.projectNote}</p>
            <p>{internship.summary}</p>
            <ul className="points">
              {internship.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <p className="stack">{internship.stack.join(', ')}</p>
            <ProjectLinks name={internship.project} live={internship.live} code={internship.code} />
            <button type="button" className="text-button" onClick={() => dialog.current.showModal()}>
              View internship certificate
            </button>
          </div>
          <TaskDemo />
        </div>
      </div>
      <dialog ref={dialog} className="certificate" aria-label="Internship certificate" onClick={(e) => e.target === dialog.current && dialog.current.close()}>
        <img src={certificate} alt="SmartEd certificate of internship completion in full stack web development, awarded to Vivek D K, 6 July 2025" width="804" height="568" loading="lazy" />
        <button type="button" className="button button-small" onClick={() => dialog.current.close()}>
          Close
        </button>
      </dialog>
    </section>
  )
}

const Project = ({ project }) => (
  <article id={project.id} className="project">
    {project.id === 'angelic' ? (
      <AngelicDemo live={project.live} />
    ) : (
      <External href={project.live} className="project-image" tabIndex={-1} aria-hidden="true">
        <img src={project.image} alt={project.alt} width="1280" height="800" loading="lazy" />
      </External>
    )}
    <div className="project-text">
      <h3 tabIndex={-1}>{project.name}</h3>
      <p className="project-tagline">{project.tagline}</p>
      <dl className="story">
        {project.story.map(([term, text]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      <p className="stack">{project.stack.join(', ')}</p>
      <ProjectLinks {...project} />
    </div>
  </article>
)

const Projects = () => (
  <section id="projects" className="section section-mist">
    <div className="wrap">
      <h2>Projects</h2>
      <div className="projects">
        {featured.map((project) => (
          <Project key={project.id} project={project} />
        ))}
      </div>
      <h3 className="more-title">Also built</h3>
      <ul className="more">
        {moreProjects.map((project) => (
          <li key={project.name}>
            <h4>{project.name}</h4>
            <p>{project.text}</p>
            <ProjectLinks {...project} />
          </li>
        ))}
      </ul>
    </div>
  </section>
)

const Skills = () => (
  <section id="skills" className="section">
    <div className="wrap">
      <h2>Skills, and where I’ve used them</h2>
      <div className="skills">
        {skills.map(({ group, items }) => (
          <div key={group}>
            <h3>{group}</h3>
            <ul>
              {items.map(([name, used]) => (
                <li key={name}>
                  <span className="skill-name">{name}</span>
                  <span className="skill-used">
                    {used.map(([label, href]) => (
                      <a key={label} href={href}>
                        {label}
                      </a>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="also">{alsoUse}</p>
    </div>
  </section>
)

const Education = () => (
  <section id="education" className="section section-mist">
    <div className="wrap education">
      <div>
        <h2>About and education</h2>
        <p className="about">
          In June 2025 I was building front ends like Easy Stay. A year later I shipped Angelic, with its own trained model, a
          separate Python service and direct-to-cloud uploads. I like going one layer deeper with each project.
        </p>
      </div>
      <div>
        <ul className="schools">
          {education.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.place}</p>
              <p className="muted">
                {item.years}. {item.score}.
              </p>
            </li>
          ))}
        </ul>
        <h3>Certificates</h3>
        <ul className="certs">
          {certificates.map(([name, issuer]) => (
            <li key={name}>
              {name}, <span className="muted">{issuer}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
)

const Contact = () => (
  <section id="contact" className="section contact">
    <div className="wrap contact-grid">
      <div>
        <h2>Hiring? Let’s talk.</h2>
        <p>I’m looking for full-stack roles in Bengaluru or remote.</p>
        <ul className="contact-list">
          <li>
            <a href={`mailto:${links.email}`}>{links.email}</a>
          </li>
          <li>
            <a href={links.phoneHref}>{links.phone}</a>
          </li>
          <li>
            <External href={links.linkedin}>linkedin.com/in/vivekdk1310</External>
          </li>
          <li>
            <External href={links.github}>github.com/Vivek-DK</External>
          </li>
        </ul>
      </div>
      <ContactForm />
    </div>
  </section>
)

const App = () => {
  // Old links such as /about and /project still land on the right section.
  useEffect(() => {
    const path = window.location.pathname.replace(/\//g, '')
    if (!path) return
    const id = { project: 'projects', about: 'education' }[path] ?? path
    const section = document.getElementById(id)
    window.history.replaceState(null, '', section ? `/#${id}` : '/')
    section?.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Experience />
        <Projects />
        <Skills />
        <Education />
        <Contact />
      </main>
    </>
  )
}

export default App
