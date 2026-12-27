import { useEffect } from "react";
import SpaceBackground from "./SpaceBackground";
import "./CertificatesPage.css";
import firstCertificate from "../Certifications/63a818b1-84f8-4c21-b4b1-e465dfc563af.pdf?url";
import secondCertificate from "../Certifications/a121d4fe-8b62-4109-8a4a-3666c3691f3c.pdf?url";

const certificates = [
  { title: "Certificate 1", file: firstCertificate },
  { title: "Certificate 2", file: secondCertificate },
];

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
