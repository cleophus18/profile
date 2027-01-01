import { useEffect } from "react";
import SpaceBackground from "./SpaceBackground";
import "./CertificatesPage.css";

const certificateFiles = import.meta.glob("../Certifications/*.pdf", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

const certificates = Object.entries(certificateFiles)
  .sort(([firstPath], [secondPath]) => firstPath.localeCompare(secondPath))
  .map(([, file], index) => ({
    title: `Certificate ${index + 1}`,
    file,
  }));

export default function CertificatesPage() {
  useEffect(() => {
    document.title = "Certificates | Cleophus";
  }, []);

  return (
    <>
      <SpaceBackground />
      <div className="certificates-page">
        <header className="certificates-header">
          <a className="brand" href="/">
            Cleophus<span>.</span>
          </a>
          <a className="certificates-back" href="/#achievements">
            Back to portfolio
          </a>
        </header>

        <main className="certificates-main">
          <div className="certificates-intro">
            <p className="kicker">Learning & recognition</p>
            <h1>
              My <em>certificates.</em>
            </h1>
            <p>
              A collection of qualifications and certificates earned along my
              learning journey.
            </p>
          </div>

          <div className="certificate-grid">
            {certificates.map((certificate) => (
              <article className="certificate-card" key={certificate.title}>
                <iframe
                  className="certificate-document"
                  src={certificate.file}
                  title={certificate.title}
                />
                <div className="certificate-details">
                  <h2>{certificate.title}</h2>
                  <a
                    className="certificate-open"
                    href={certificate.file}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open certificate <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </main>
      </div>
    </>
  );
}
