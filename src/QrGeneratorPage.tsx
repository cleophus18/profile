import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import QRCode from "qrcode";
import SpaceBackground from "./SpaceBackground";
import "./QrGeneratorPage.css";

type GeneratedQrCode = {
  value: string;
  dataUrl: string;
};

export default function QrGeneratorPage() {
  const [value, setValue] = useState("");
  const [generated, setGenerated] = useState<GeneratedQrCode | null>(null);
  const [error, setError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    document.title = "QR Code Generator | CT Tech";
  }, []);

  const generateQrCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = value.trim();
    if (!text) {
      setError("Enter a link or some text to create a QR code.");
      return;
    }

    setError("");
    setGenerated(null);
    setIsGenerating(true);
    try {
      const dataUrl = await QRCode.toDataURL(text, {
        errorCorrectionLevel: "M",
        margin: 2,
        width: 320,
        color: {
          dark: "#171612",
          light: "#fffdf8",
        },
      });
      setGenerated({ value: text, dataUrl });
    } catch (generationError) {
      setError(
        generationError instanceof Error
          ? `Could not create the QR code: ${generationError.message}`
          : "Could not create the QR code. Try using less text.",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <>
      <SpaceBackground />
      <div className="qr-page">
        <header className="qr-header">
          <a className="brand" href="/">
            Cleophus<span>.</span>
          </a>
          <a className="qr-back" href="/#projects">
            Back to portfolio
          </a>
        </header>

        <main className="qr-main">
          <div className="qr-intro">
            <p className="kicker">Free browser tool</p>
            <h1>
              Make a <em>QR code.</em>
            </h1>
            <p>
              Turn a link or any text into a QR code. It’s created right here
              on your device.
            </p>
          </div>

          <section className="qr-tool" aria-label="QR code generator">
            <form className="qr-form" onSubmit={generateQrCode}>
              <label htmlFor="qr-content">Link or text</label>
              <textarea
                id="qr-content"
                required
                maxLength={2000}
                rows={5}
                placeholder="https://example.com"
                value={value}
                onChange={(event) => setValue(event.target.value)}
              />
              <p className="qr-help">
                Your content stays in your browser and is not uploaded.
              </p>
              {error && (
                <p className="qr-error" role="alert">
                  {error}
                </p>
              )}
              <button
                className="qr-submit"
                type="submit"
                disabled={isGenerating || !value.trim()}
              >
                {isGenerating ? "Creating…" : "Create QR code"}
              </button>
            </form>

            <div className="qr-result" aria-live="polite">
              {generated ? (
                <>
                  <img
                    className="qr-image"
                    src={generated.dataUrl}
                    alt={`QR code for ${generated.value}`}
                  />
                  <p className="qr-result-label">Your QR code is ready</p>
                  <a
                    className="qr-download"
                    href={generated.dataUrl}
                    download="qr-code.png"
                  >
                    Download PNG
                  </a>
                </>
              ) : (
                <p className="qr-placeholder">
                  Your generated QR code will appear here.
                </p>
              )}
            </div>
          </section>
        </main>

        <footer className="qr-footer">
          QR codes are generated locally on your device.
        </footer>
      </div>
    </>
  );
}
