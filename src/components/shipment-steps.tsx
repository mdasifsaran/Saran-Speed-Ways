const steps = [
  {
    title: "Tell us what’s moving",
    description: "Share your goods, pickup and delivery details.",
  },
  {
    title: "Confirm your plan",
    description: "Review the quotation and confirm your booking.",
  },
  {
    title: "We coordinate the journey",
    description: "Our team assigns capacity and records shipment updates.",
  },
  {
    title: "Delivered and documented",
    description:
      "Track delivery confirmation; contact our team for shipment documents.",
  },
];

function StepIcon({ step }: { step: number }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {step === 0 && (
        <>
          <path d="M17 8h-5a4 4 0 0 0-4 4v28a4 4 0 0 0 4 4h24a4 4 0 0 0 4-4V12a4 4 0 0 0-4-4h-5" />
          <path d="M20 6a4 4 0 0 1 8 0h3v7H17V6Z" />
          <path d="m17 28 5 5 10-12" className="shipment-step-accent" />
        </>
      )}
      {step === 1 && (
        <>
          <rect x="5" y="9" width="38" height="34" rx="5" />
          <path d="M5 19h38M15 4v10M33 4v10" />
          <path
            d="M13 26h2m8 0h2m8 0h2M13 34h2m8 0h2"
            className="shipment-step-accent"
            strokeWidth="4"
            strokeLinecap="square"
          />
        </>
      )}
      {step === 2 && (
        <>
          <path d="M32 14c-17 0-15 11-7 14s5 12-10 12" strokeDasharray="3 4" />
          <path
            d="M34 3a7 7 0 0 0-7 7c0 5 7 12 7 12s7-7 7-12a7 7 0 0 0-7-7ZM12 25a7 7 0 0 0-7 7c0 5 7 12 7 12s7-7 7-12a7 7 0 0 0-7-7Z"
            className="shipment-step-pin"
            stroke="none"
          />
          <circle cx="34" cy="10" r="2.5" fill="white" stroke="none" />
          <circle cx="12" cy="32" r="2.5" fill="white" stroke="none" />
        </>
      )}
      {step === 3 && (
        <>
          <path d="m5 13 17-9 17 9v20l-17 9-17-9ZM5 13l17 9 17-9M22 22v20M14 8l17 9v8" />
          <circle
            cx="36"
            cy="36"
            r="10"
            className="shipment-step-pin"
            stroke="white"
            strokeWidth="2"
          />
          <path d="m32 36 3 3 5-6" stroke="white" strokeWidth="2" />
        </>
      )}
    </svg>
  );
}

export function ShipmentSteps() {
  return (
    <section
      className="shipment-steps-section"
      id="shipment-process"
      aria-labelledby="shipment-process-title"
    >
      <svg
        className="shipment-steps-wave"
        viewBox="0 0 1440 400"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M1440 0H1060c-62 77-101 98-221 96C628 88 593 222 408 247 245 272 103 249 0 400h1440Z" />
      </svg>
      <div className="container">
        <span className="shipment-steps-eyebrow">
          Simple from start to finish <i aria-hidden="true" />
        </span>
        <h2 id="shipment-process-title">
          Your next shipment, in four steps<span>.</span>
        </h2>
        <ol className="shipment-steps-list" role="list">
          {steps.map(({ title, description }, index) => (
            <li key={title}>
              <div className="shipment-step-top" aria-hidden="true">
                <span className="shipment-step-icon">
                  <StepIcon step={index} />
                </span>
                <span className="shipment-step-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
