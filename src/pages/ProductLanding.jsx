import { FiDroplet, FiWifi, FiSun, FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

/**
 * Fictional product: "Nimbus" — a self-watering, app-connected desk planter.
 * Self-contained page (its own header + footer) rather than the RoyalCity
 * site chrome, per the task spec's section requirements. See App.jsx: this
 * route is intentionally rendered outside the shared <Navbar>/<Footer>
 * layout used by the rest of the site.
 */
function ProductLanding() {
  const features = [
    {
      icon: <FiDroplet className="w-8 h-8 text-primary-600" />,
      title: 'Self-Watering Reservoir',
      description:
        '250ml built-in tank waters your plant automatically for up to two weeks — no schedules to remember.',
    },
    {
      icon: <FiWifi className="w-8 h-8 text-primary-600" />,
      title: 'Soil & Light Sensors',
      description:
        'Connects to the Nimbus app over Wi-Fi and sends a nudge before moisture, light, or temperature drift out of range.',
    },
    {
      icon: <FiSun className="w-8 h-8 text-primary-600" />,
      title: 'Ambient Grow Light',
      description:
        'A soft, adjustable LED ring keeps low-light apartments and offices green all year round.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Header */}
      <header className="bg-secondary-900 text-white">
        <div className="container py-6 flex items-center justify-between">
          <span className="text-2xl font-bold tracking-tight">Nimbus</span>
          <a
            href="#contact"
            className="hidden sm:inline-block text-sm font-medium text-secondary-200 hover:text-white"
          >
            Contact us
          </a>
        </div>

        <div className="container py-16 sm:py-24 flex flex-col md:flex-row items-center gap-10">
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-4xl sm:text-5xl font-bold leading-tight">
              The planter that waters itself.
            </h1>
            <p className="mt-4 text-secondary-300 text-lg max-w-md mx-auto md:mx-0">
              Nimbus keeps your plants alive with zero guesswork — even when you're on vacation.
            </p>
            <a
              href="#contact"
              className="mt-8 inline-block bg-primary-600 hover:bg-primary-700 text-white font-medium px-6 py-3 rounded-md"
            >
              Get in touch
            </a>
          </div>

          {/* Product image (inline SVG — no external asset dependency) */}
          <div className="flex-1 flex justify-center">
            <svg
              viewBox="0 0 240 240"
              className="w-56 h-56 sm:w-72 sm:h-72"
              role="img"
              aria-label="Illustration of the Nimbus smart planter"
            >
              <ellipse cx="120" cy="210" rx="70" ry="10" fill="#0f172a" opacity="0.15" />
              <path d="M60 120 L180 120 L166 200 L74 200 Z" fill="#0682ff" />
              <rect x="55" y="105" width="130" height="20" rx="6" fill="#075fcc" />
              <path
                d="M95 105 C95 70 145 70 145 105"
                fill="none"
                stroke="#16a34a"
                strokeWidth="6"
              />
              <path d="M120 105 C120 60 90 55 78 30" fill="none" stroke="#16a34a" strokeWidth="6" />
              <path d="M120 105 C120 55 155 45 165 20" fill="none" stroke="#16a34a" strokeWidth="6" />
              <ellipse cx="78" cy="26" rx="16" ry="10" fill="#22c55e" />
              <ellipse cx="165" cy="16" rx="16" ry="10" fill="#22c55e" />
              <ellipse cx="120" cy="46" rx="18" ry="11" fill="#22c55e" />
              <circle cx="120" cy="150" r="14" fill="#fef08a" opacity="0.9" />
            </svg>
          </div>
        </div>
      </header>

      {/* Description */}
      <section className="container py-16 text-center max-w-2xl mx-auto">
        <h2 className="text-2xl font-semibold text-secondary-900">About Nimbus</h2>
        <p className="mt-4 text-secondary-600">
          Nimbus is a countertop planter that pairs a slow-release water reservoir with a small
          set of sensors, so your plant gets exactly the water, light, and attention it needs —
          without a watering can in sight. Fill the tank once every two weeks, and let Nimbus
          handle the rest.
        </p>
      </section>

      {/* Three features */}
      <section className="bg-secondary-50 py-16">
        <div className="container">
          <h2 className="text-2xl font-semibold text-secondary-900 text-center mb-10">
            Why people like Nimbus
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="bg-white rounded-lg shadow-sm p-6 text-center flex flex-col items-center"
              >
                <div className="mb-4">{feature.icon}</div>
                <h3 className="font-semibold text-secondary-900">{feature.title}</h3>
                <p className="mt-2 text-sm text-secondary-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer with contact information */}
      <footer id="contact" className="bg-secondary-900 text-white mt-auto">
        <div className="container py-12">
          <h2 className="text-lg font-semibold mb-6">Contact Nimbus</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm text-secondary-300">
            <div className="flex items-center gap-3">
              <FiMail className="w-5 h-5 text-primary-400 flex-shrink-0" />
              <span>hello@nimbus-planter.example</span>
            </div>
            <div className="flex items-center gap-3">
              <FiPhone className="w-5 h-5 text-primary-400 flex-shrink-0" />
              <span>+1 (555) 019-2044</span>
            </div>
            <div className="flex items-center gap-3">
              <FiMapPin className="w-5 h-5 text-primary-400 flex-shrink-0" />
              <span>221 Greenhouse Ave, Portland, OR</span>
            </div>
          </div>
          <p className="mt-8 text-xs text-secondary-500">
            Nimbus is a fictional product created for a frontend assessment task.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default ProductLanding;
