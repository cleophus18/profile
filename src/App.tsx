import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import "./App.css";
import SpaceBackground from "./SpaceBackground";
import ContributionGrid from "./ContributionGrid";
import ctTechLogo from "./assets/CT TECH LOGO transparent.png";
import webberImage from "./assets/Webber.jpeg";
import { submitEnquiry } from "./services/orbitApi";
import { fetchGithubJson } from "./services/githubApi";

type Project = {
  title: string;
  description: string;
  tags: string[];
  accent: string;
  icon: string;
  github?: string;
  demo: string;
};
type ProjectGroup = {
  title: string;
  projects: Project[];
};
type GithubRepository = {
  name: string;
  html_url: string;
  description: string | null;
  updated_at: string;
};
type SkillGroup = {
  title: string;
  icon: string;
  summary: string;
  skills: string[];
};

const projectGroups: ProjectGroup[] = [
  {
    title: "Real Projects",
    projects: [
      {
        title: "Mr Steps Up,Co",
        description:
          "A South African sneaker storefront featuring limited drops, a lookbook, and nationwide delivery.",
        tags: ["E-commerce", "Sneakers", "South Africa"],
        accent: "blue",
        icon: "👟",
        demo: "https://mr-stepco-up-871d3.web.app/",
      },
      {
        title: "Dr T Mabirimisa Medical Centre",
        description:
          "A private general practice website with medical service information and appointment booking.",
        tags: ["Healthcare", "Medical Centre", "Appointments"],
        accent: "violet",
        icon: "✚",
        demo: "https://dr-t-mabirimisa.web.app/services",
      },
      {
        title: "Orbit Platform",
        description: "Explore the Orbit Platform project website.",
        tags: ["Web app", "Platform"],
        accent: "violet",
        icon: "◎",
        demo: "https://orbit-platform-2026.web.app/",
      },
    ],
  },
  {
    title: "Games",
    projects: [
      {
        title: "Touchline",
        description:
          "An interactive game project focused on bringing the Touchline experience to life through a polished digital product.",
        tags: ["React", "Next.js", "Node.js", "Firebase"],
        accent: "violet",
        icon: "✦",
        demo: "https://extrooww.app",
      },
      {
        title: "Tic-Tac-Toe",
        description:
          "Challenge a browser-based opponent across four difficulty levels, from Easy to Impossible.",
        tags: ["React", "TypeScript", "Game AI", "Minimax"],
        accent: "orange",
        icon: "✕ ○",
        demo: "/tic-tac-toe",
      },
    ],
  },
  {
    title: "Tools",
    projects: [
      {
        title: "Frameforge",
        description:
          "A browser-based creative video studio to import footage, build timelines, and export finished edits.",
        tags: ["Video editing", "Creative tools", "Web app"],
        accent: "blue",
        icon: "▶",
        demo: "https://frameforge-7731a.web.app/",
      },
      {
        title: "QR Code Generator",
        description:
          "Create and download QR codes for links or text, generated privately in your browser.",
        tags: ["React", "TypeScript", "QR codes", "Client-side"],
        accent: "blue",
        icon: "▦",
        demo: "/qr-generator",
      },
    ],
  },
];

const birthDate = new Date(2007, 1, 18, 8, 43, 0);
const githubUsername = "cleophus18";
const githubProfileUrl = `https://github.com/${githubUsername}`;
const emailAddress = "cleotshinyaleni@gmail.com";
/** Local format, shown to the user as-is. */
const phoneDisplay = "069 866 0259";
/** International format, required by tel: and wa.me links. */
const phoneE164 = "+27698660259";
const whatsappLink = `https://wa.me/${phoneE164.replace("+", "")}`;

const skillGroups: SkillGroup[] = [
  {
    title: "Languages",
    icon: "{ } ",
    summary: "The languages I reach for when solving problems.",
    skills: [
      "TypeScript",
      "JavaScript",
      "Java",
      "HTML5 & CSS3",
    ],
  },
  {
    title: "Frontend",
    icon: "\u25a0",
    summary: "Building fast, responsive interfaces that feel effortless.",
    skills: [
      "React",
      "Next.js",
      "Vite",
      "Tailwind CSS",
      "Responsive design",
    ],
  },
  {
    title: "Backend",
    icon: "\u2699",
    summary: "APIs and server logic that hold everything together.",
    skills: [
      "Node.js",
      "Express",
      "REST APIs",
      "Authentication & JWT",
    ],
  },
  {
    title: "Databases",
    icon: "\u25a4",
    summary: "Storing, shaping and querying application data.",
    skills: [
      "Firebase / Firestore",
      "MongoDB",
    ],
  },
  {
    title: "Tools & Platforms",
    icon: "\u2692",
    summary: "The daily workflow behind every project I ship.",
    skills: [
      "Git & GitHub",
      "VS Code",
      "Postman",
      "Render / Vercel",
      "Figma",
      "Linux CLI",
    ],
  },
];

function getAge(now: Date) {
  const age = {
    years: 0,
    months: 0,
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  };
  const cursor = new Date(birthDate);

  while (true) {
    const next = new Date(cursor);
    next.setFullYear(next.getFullYear() + 1);
    if (next > now) break;
    cursor.setTime(next.getTime());
    age.years += 1;
  }
  while (true) {
    const next = new Date(cursor);
    next.setMonth(next.getMonth() + 1);
    if (next > now) break;
    cursor.setTime(next.getTime());
    age.months += 1;
  }
  while (true) {
    const next = new Date(cursor);
    next.setDate(next.getDate() + 1);
    if (next > now) break;
    cursor.setTime(next.getTime());
    age.days += 1;
  }

  const remainingSeconds = Math.floor(
    (now.getTime() - cursor.getTime()) / 1000,
  );
  age.hours = Math.floor(remainingSeconds / 3600);
  age.minutes = Math.floor((remainingSeconds % 3600) / 60);
  age.seconds = remainingSeconds % 60;
  return age;
}

function AgeTimer() {
  const [now, setNow] = useState(() => new Date());
  const age = getAge(now);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="age-timer" aria-live="polite">
      <span>
        {age.years}y {age.months}mo {age.days}d
      </span>
      <span>
        {String(age.hours).padStart(2, "0")}h{" "}
        {String(age.minutes).padStart(2, "0")}m{" "}
        {String(age.seconds).padStart(2, "0")}s
      </span>
    </div>
  );
}

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [contributionVersion, setContributionVersion] = useState(() =>
    Date.now(),
  );
  const [githubRepositoryCount, setGithubRepositoryCount] = useState<
    number | null
  >(null);
  const [recentRepository, setRecentRepository] =
    useState<GithubRepository | null>(null);
  const [githubLoadError, setGithubLoadError] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactSubject, setContactSubject] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const email = emailAddress;
  const currentRepositoryUrl = recentRepository?.html_url ?? githubProfileUrl;
  const currentRepositoryName =
    recentRepository?.name ??
    (githubLoadError ? "View repositories" : "Loading repository...");
  const currentRepositoryDescription =
    recentRepository?.description ??
    (githubLoadError
      ? "The latest project could not be loaded."
      : "Finding your latest GitHub project.");

  useEffect(() => {
    const loadingTimer = window.setTimeout(() => setIsLoading(false), 3000);
    return () => window.clearTimeout(loadingTimer);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  useEffect(() => {
    const contributionRefresh = window.setInterval(
      () => setContributionVersion(Date.now()),
      10 * 60 * 1000,
    );
    const bumpContribution = () => {
      if (document.visibilityState === "visible") {
        setContributionVersion(Date.now());
      }
    };
    document.addEventListener("visibilitychange", bumpContribution);
    return () => {
      window.clearInterval(contributionRefresh);
      document.removeEventListener("visibilitychange", bumpContribution);
    };
  }, []);

  useEffect(() => {
    const loadGithubRepositories = async () => {
      try {
        const profile = await fetchGithubJson<{
          public_repos: number;
        }>(
          `https://api.github.com/users/${githubUsername}`,
        );
        setGithubRepositoryCount(profile.public_repos);

        const repositories = await fetchGithubJson<GithubRepository[]>(
          `https://api.github.com/users/${githubUsername}/repos?sort=updated&direction=desc&per_page=1`,
        );
        setRecentRepository(repositories[0] ?? null);
        setGithubLoadError(false);
      } catch {
        // Unauthenticated GitHub API calls are rate limited (HTTP 403), and
        // browsers block them offline. Fall back instead of throwing.
        setGithubLoadError(true);
      }
    };

    void loadGithubRepositories();

    // Also refresh the moment the tab is brought back to the foreground.
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void loadGithubRepositories();
      }
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setSubmissionStatus(null);
    try {
      await submitEnquiry({
        name: contactName.trim(),
        email: contactEmail.trim(),
        subject: contactSubject.trim(),
        message: contactMessage.trim(),
      });
      setSubmissionStatus({
        type: "success",
        message:
          "Thank you! Your enquiry has been received. We will get back to you soon.",
      });
      setContactName("");
      setContactEmail("");
      setContactSubject("");
      setContactMessage("");
    } catch {
      setSubmissionStatus({
        type: "error",
        message: "We couldn't submit your enquiry. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  const submitToWhatsApp = () => {
    if (
      !contactName.trim() ||
      !contactEmail.trim() ||
      !contactSubject.trim() ||
      !contactMessage.trim()
    ) {
      const form = document.querySelector<HTMLFormElement>(".contact form");
      form?.reportValidity();
      return;
    }
    const message = [
      "Hello Cleophus,",
      "",
      `Name: ${contactName.trim()}`,
      `Email: ${contactEmail.trim()}`,
      `Subject: ${contactSubject.trim()}`,
      "",
      contactMessage.trim(),
    ].join("\n");
    window.open(`${whatsappLink}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  };
  const copyText = (value: string, done: (ok: boolean) => void) => {
    if (!navigator.clipboard) {
      done(false);
      return;
    }
    navigator.clipboard.writeText(value).then(
      () => {
        done(true);
        window.setTimeout(() => done(false), 2200);
      },
      () => done(false),
    );
  };
  const copyEmail = () => copyText(email, setCopied);
  const copyPhone = () => copyText(phoneDisplay, setCopiedPhone);
  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <SpaceBackground />
      {isLoading && (
        <div
          className="loading-screen"
          role="status"
          aria-label="Loading CleophusProfile"
        >
          <div className="loading-logo">
            <img src={ctTechLogo} alt="CT Tech" />
          </div>
          <div className="loading-bar" aria-hidden="true">
            <span />
          </div>
        </div>
      )}
      <div className="site-shell" aria-busy={isLoading}>
        <header className="nav">
          <a className="brand" href="#age">
            <img className="brand-mark" src={ctTechLogo} alt="" />
            CleophusProfile<span>.</span>
          </a>
          <button
            className="menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <i />
            <i />
            <i />
          </button>
          <nav className={menuOpen ? "open" : ""}>
            {["Skills", "Projects", "Achievements", "Contact"].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} onClick={closeMenu}>
                {item}
              </a>
            ))}
            <a href="/certificates" onClick={closeMenu}>
              Certificates
            </a>
            <button
              className="theme-toggle"
              type="button"
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              aria-pressed={theme === "dark"}
              onClick={() => setTheme((current) => current === "light" ? "dark" : "light")}
            >
              <span className="theme-toggle-icon" aria-hidden="true">
                {theme === "light" ? "☾" : "☀"}
              </span>
              <span>{theme === "light" ? "Dark mode" : "Light mode"}</span>
            </button>
            <a className="nav-cta" href="#contact" onClick={closeMenu}>
              Let’s talk <span>↗</span>
            </a>
          </nav>
        </header>

        <main>
          <section className="profile-page" id="age">
            <div className="profile-page-content">
              <div className="profile-page-copy">
                <p className="kicker">Full-stack developer · South Africa</p>
                <h1>Cleophus Zwivhuya Tshinyelani</h1>
                <div className="profile-page-details">
                  <span>Owner of CT Tech</span>
                  <span>Age</span>
                  <AgeTimer />
                </div>
                <p className="profile-page-ambition">
                  I’m here to help make South Africa more tech-based by building
                  useful, accessible digital products.
                </p>
                <a
                  className="current-project"
                  href={currentRepositoryUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Currently working on ${currentRepositoryName}. Open the GitHub repository.`}
                >
                  <span
                    className="current-project-indicator"
                    aria-hidden="true"
                  />
                  <span className="current-project-copy">
                    <span className="current-project-label">
                      Currently working on
                    </span>
                    <strong className="current-project-name">
                      {currentRepositoryName}
                    </strong>
                    <span className="current-project-description">
                      {currentRepositoryDescription}
                    </span>
                  </span>
                  <span className="current-project-arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
                <div className="hero-contact">
                  <a
                    className="lets-talk"
                    href={`mailto:${emailAddress}?subject=Let%E2%80%99s%20talk%20%E2%80%94%20project%20enquiry`}
                  >
                    <span className="lets-talk-label">Let’s talk</span>
                    <span className="lets-talk-value">{emailAddress}</span>
                    <span className="lets-talk-arrow">↗</span>
                  </a>
                  <div className="hero-contact-alt">
                    <span>or call me</span>
                    <a className="phone-link" href={`tel:${phoneE164}`}>
                      {phoneDisplay}
                    </a>
                  </div>
                </div>
              </div>
              <img
                className="profile-page-image"
                src={webberImage}
                alt="Cleophus Zwivhuya Tshinyelani"
              />
            </div>
            <div className="contributions">
              <div className="contributions-heading">
                <span>GitHub contributions</span>
                <a
                  href={`https://github.com/${githubUsername}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  @{githubUsername} ↗
                </a>
              </div>
              <ContributionGrid
                username={githubUsername}
                version={contributionVersion}
              />
            </div>
            <div className="github-summary">
              <div>
                <strong>
                  {githubRepositoryCount ?? (githubLoadError ? "—" : "…")}
                </strong>
                <span>public repositories</span>
              </div>
              <div className="recent-repository">
                <span>Recently updated</span>
                {recentRepository ? (
                  <a
                    href={recentRepository.html_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {recentRepository.name} ↗
                  </a>
                ) : githubLoadError ? (
                  <a
                    href={`https://github.com/${githubUsername}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View repositories ↗
                  </a>
                ) : (
                  <strong>Loading repository...</strong>
                )}
              </div>
            </div>
          </section>
          <section className="about-page section" id="skills">
            <div className="section-intro skills-intro">
              <span className="section-number">01</span>
              <p className="kicker">Skills & tools</p>
              <h2>
                My skills.
                <br />
                <em>What I build with.</em>
              </h2>
            </div>
            <div className="about-page-content">
              <p className="about-page-lede">
                I’m Cleophus, a full-stack developer and Computer Science
                student from South Africa.
              </p>
              <p>
                I enjoy turning ideas into useful digital products. As the owner
                of CT Tech, I create responsive web experiences while continuing
                to grow my skills in software engineering.
              </p>
              <p>
                I’m curious, practical, and always looking for better ways to
                build. I’m currently open to freelance work, internships, and
                collaborations.
              </p>
            </div>
            <div className="skills">
              <div className="skill-grid">
                {skillGroups.map((group) => (
                  <article className="skill-group" key={group.title}>
                    <header>
                      <span className="skill-group-icon" aria-hidden="true">
                        {group.icon}
                      </span>
                      <h4>{group.title}</h4>
                    </header>
                    <p className="skill-summary">{group.summary}</p>
                    <ul>
                      {group.skills.map((skill) => (
                        <li className="skill-tag" key={skill}>
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>
          </section>
          <section className="projects section" id="projects">
            <div className="section-heading">
              <div>
                <span className="section-number">02</span>
                <p className="kicker">Selected work</p>
                <h2>
                  Things I’ve
                  <br />
                  <em>built recently.</em>
                </h2>
              </div>
              <a
                className="text-link view-all"
                href="https://extrooww.app"
                target="_blank"
                rel="noreferrer"
              >
                View all projects <span>↗</span>
              </a>
            </div>
            {projectGroups.map((group) => (
              <div className="project-category" key={group.title}>
                <div className="project-category-heading">
                  <h3>{group.title}</h3>
                </div>
                <div className="project-grid">
                  {group.projects.map((project, index) => (
                    <article
                      className="project-card"
                      key={project.title}
                      role="link"
                      tabIndex={0}
                      onClick={(event) => {
                        if (!(event.target as HTMLElement).closest("a"))
                          window.location.href = project.demo;
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter")
                          window.location.href = project.demo;
                      }}
                    >
                      <div className={`project-visual ${project.accent}`}>
                        <span className="visual-icon">{project.icon}</span>
                        <span className="visual-lines">////</span>
                        <span className="project-index">
                          {String(index + 1).padStart(2, "0")} /{" "}
                          {String(group.projects.length).padStart(2, "0")}
                        </span>
                      </div>
                      <div className="project-info">
                        <h4>{project.title}</h4>
                        <p>{project.description}</p>
                        <div className="tags">
                          {project.tags.map((tag) => (
                            <span key={tag}>{tag}</span>
                          ))}
                        </div>
                        <div className="project-links">
                          {project.github && (
                            <a
                              href={project.github}
                              target="_blank"
                              rel="noreferrer"
                            >
                              GitHub <span>↗</span>
                            </a>
                          )}
                          <a
                            href={project.demo}
                            target={project.demo.startsWith("http") ? "_blank" : undefined}
                            rel={project.demo.startsWith("http") ? "noreferrer" : undefined}
                          >
                            Live demo <span>↗</span>
                          </a>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </section>

          <section className="experience section" id="achievements">
            <div className="section-intro">
              <span className="section-number">03</span>
              <p className="kicker">Achievements</p>
              <h2>
                Achievements &<br />
                <em>milestones.</em>
              </h2>
              <a className="text-link" href="/certificates">
                View certificates <span>↗</span>
              </a>
            </div>
            <div className="timeline">
              <div className="timeline-item">
                <span className="timeline-date">2025 — Present</span>
                <div>
                  <h3>BSc Computer Science</h3>
                  <p className="muted">University of Venda · South Africa</p>
                  <p>
                    Bachelor of Computer Science · 2025 to present. Currently in
                    my second year, developing a strong foundation in software
                    engineering and web development.
                  </p>
                </div>
              </div>
              <div className="timeline-item">
                <span className="timeline-date">Featured work</span>
                <div>
                  <h3>Full-stack web application</h3>
                  <p className="muted">
                    Personal project · Deployed with Render
                  </p>
                  <p>
                    Built and deployed a full-stack web application, created
                    responsive user interfaces, and used modern development
                    workflows with Git and GitHub.
                  </p>
                </div>
              </div>
              <div className="timeline-item">
                <span className="timeline-date">Certification</span>
                <div>
                  <h3>MATLAB qualification</h3>
                  <p className="muted">Academic achievement</p>
                  <p>
                    Earned a MATLAB qualification while building practical
                    problem-solving and technical computing skills.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="contact section" id="contact">
            <div className="contact-copy">
              <span className="section-number">04</span>
              <p className="kicker">Have a project in mind?</p>
              <h2>
                Let’s make
                <br />
                <em>something great.</em>
              </h2>
              <p>
                I’m always open to hearing about new projects, ideas, or
                opportunities. Drop me a line and I’ll get back to you soon.
              </p>
              <div className="contact-actions">
                <a className="email-link" href={`mailto:${email}`}>
                  {email} <span>↗</span>
                </a>
                <button
                  className="copy-email"
                  type="button"
                  onClick={copyEmail}
                >
                  {copied ? "Copied!" : "Copy email"}
                </button>
              </div>
              <div className="contact-phone">
                <span className="kicker">Prefer to call or WhatsApp?</span>
                <a className="phone-number" href={`tel:${phoneE164}`}>
                  {phoneDisplay}
                </a>
                <div className="contact-actions">
                  <a className="button primary" href={`tel:${phoneE164}`}>
                    Call now ↗
                  </a>
                  <a
                    className="button ghost"
                    href={whatsappLink}
                    target="_blank"
                    rel="noreferrer"
                  >
                    WhatsApp ↗
                  </a>
                  <button
                    className="copy-email"
                    type="button"
                    onClick={copyPhone}
                  >
                    {copiedPhone ? "Copied!" : "Copy number"}
                  </button>
                </div>
              </div>
            </div>
            <form onSubmit={submit} aria-busy={isSubmitting}>
              <label>
                Name
                <input
                  required
                  name="name"
                  placeholder="Your name"
                  value={contactName}
                  onChange={(event) => setContactName(event.target.value)}
                />
              </label>
              <label>
                Email
                <input
                  required
                  name="email"
                  type="email"
                  placeholder="you@email.com"
                  value={contactEmail}
                  onChange={(event) => setContactEmail(event.target.value)}
                />
              </label>
              <label>
                Subject
                <input
                  required
                  name="subject"
                  placeholder="What is this about?"
                  value={contactSubject}
                  onChange={(event) => setContactSubject(event.target.value)}
                />
              </label>
              <label>
                Message
                <textarea
                  required
                  name="message"
                  placeholder="Tell me a little about your project..."
                  rows={4}
                  value={contactMessage}
                  onChange={(event) => setContactMessage(event.target.value)}
                />
              </label>
              <div className="contact-submit-actions">
                <button
                  className="button primary"
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Sending…" : "Send enquiry ↗"}
                </button>
                <button
                  className="button ghost"
                  type="button"
                  onClick={submitToWhatsApp}
                >
                  Send by WhatsApp ↗
                </button>
              </div>
              <p
                className="contact-form-status"
                role={submissionStatus?.type === "error" ? "alert" : "status"}
                aria-live={submissionStatus?.type === "error" ? "assertive" : "polite"}
              >
                {submissionStatus?.message ??
                  "Choose email or WhatsApp to send your message."}
              </p>
            </form>
          </section>
        </main>
        <footer>
          <a className="brand" href="#age">
            CleophusProfile<span>.</span>
          </a>
          <p>© 2025 Cleophus Zwivhuya Tshinyelani. Created by CT TECH.</p>
          <div className="socials">
            <a
              href="https://github.com/cleophus18"
              target="_blank"
              rel="noreferrer"
            >
              GitHub ↗
            </a>
            <a
              href="https://www.linkedin.com/in/cleophus-zwivhuya-tshinyelani-31348b37a/"
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn ↗
            </a>
            <a href={`mailto:${emailAddress}`}>Email ↗</a>
            <a href={`tel:${phoneE164}`}>{phoneDisplay}</a>
          </div>
        </footer>
      </div>
    </>
  );
}
export default App;
