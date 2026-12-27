import { useEffect } from "react";
import SpaceBackground from "./SpaceBackground";
import "./CertificatesPage.css";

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

          <section className="certificate-card" aria-labelledby="matlab-title">
            <div className="certificate-preview" aria-label="Certificate scan not yet added">
              <span className="certificate-preview-label">Certificate scan</span>
              <span className="certificate-preview-mark" aria-hidden="true">
                CT
              </span>
              <span className="certificate-preview-note">
                Image not yet provided
              </span>
            </div>
            <div className="certificate-details">
              <p className="kicker">Academic achievement</p>
              <h2 id="matlab-title">MATLAB qualification</h2>
              <p>
                Earned a MATLAB qualification while building practical
                problem-solving and technical computing skills.
              </p>
              <span className="certificate-status">
                Certificate image can be added when available
              </span>
            </div>
          </section>
        </main>
      </div>
    </>
  );
}
