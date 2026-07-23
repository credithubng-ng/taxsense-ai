import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Bot } from 'lucide-react';
import { createPageUrl } from '@/utils';

const updated = '23 July 2026';
const controller = {
  name: import.meta.env.VITE_DATA_CONTROLLER_NAME,
  address: import.meta.env.VITE_DATA_CONTROLLER_ADDRESS,
  email: import.meta.env.VITE_PRIVACY_CONTACT_EMAIL,
  representative: import.meta.env.VITE_UK_EU_REPRESENTATIVE
};
const controllerConfigured = controller.name && controller.address && controller.email;

export default function Privacy() {
  return (
    <div className="min-h-screen bg-[#fbfaf7] text-[#2a2521]">
      <header className="border-b-4 border-[#6c4ee3] bg-[#241d2d] text-white">
        <div className="gov-width-container flex min-h-20 items-center">
          <Link to={createPageUrl('Landing')} className="inline-flex items-center gap-3 font-bold text-white no-underline">
            <span className="grid h-9 w-9 place-items-center border-2 border-white"><Bot className="h-5 w-5" /></span>
            <span className="text-2xl">TaxSense</span>
          </Link>
        </div>
      </header>

      <main className="gov-width-container py-10 sm:py-14">
        <Link to={createPageUrl('Landing')} className="gov-link inline-flex items-center gap-2"><ArrowLeft className="h-4 w-4" />Back</Link>
        <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,720px)_260px]">
          <article className="space-y-10">
            <header>
              <h1 className="text-4xl font-bold sm:text-5xl">Privacy notice</h1>
              <p className="mt-4 text-lg">Last updated: {updated}</p>
              <p className="mt-6 text-xl leading-8">This notice explains how the TaxSense service processes personal information when you use its tax-information, calculation and consultant services.</p>
            </header>

            <section id="controller">
              <h2 className="text-3xl font-bold">Who is responsible for your information</h2>
              {controllerConfigured ? (
                <address className="mt-4 not-italic leading-7">
                  <strong>{controller.name}</strong><br />
                  {controller.address}<br />
                  <a className="gov-link" href={`mailto:${controller.email}`}>{controller.email}</a>
                  {controller.representative && <><br />Representative: {controller.representative}</>}
                </address>
              ) : (
                <>
                  <p className="mt-4 leading-7">The organisation operating TaxSense is the data controller for information collected through this service. Its registered legal name, address, privacy contact and any applicable UK or EU representative must be published here before production launch.</p>
                  <div className="gov-warning mt-5"><strong>Operator action required:</strong> configure the controller’s legal identity and privacy contact details in the production environment.</div>
                </>
              )}
            </section>

            <section id="data">
              <h2 className="text-3xl font-bold">Information we process</h2>
              <ul className="mt-4 list-disc space-y-2 pl-6 leading-7">
                <li>account identifiers, contact details and authentication information</li>
                <li>tax questions, AI conversations, calculator inputs and uploaded documents</li>
                <li>consultant applications, professional credentials and approval records</li>
                <li>consultation requests and related contact information</li>
                <li>payment references and records where paid services are used</li>
                <li>security, access and governance audit information</li>
              </ul>
              <p className="gov-inset mt-5">Tax documents can contain highly sensitive financial and identification information. Remove information that is not necessary before uploading a document.</p>
            </section>

            <section id="purposes">
              <h2 className="text-3xl font-bold">Why we process it</h2>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead><tr className="border-b-2 border-[#0b0c0c]"><th className="p-3">Purpose</th><th className="p-3">Proposed lawful basis</th></tr></thead>
                  <tbody>
                    <tr className="border-b border-[#b1b4b6]"><td className="p-3">Create accounts and deliver requested services</td><td className="p-3">Contract</td></tr>
                    <tr className="border-b border-[#b1b4b6]"><td className="p-3">Protect accounts, prevent misuse and maintain audit records</td><td className="p-3">Legitimate interests and legal obligations</td></tr>
                    <tr className="border-b border-[#b1b4b6]"><td className="p-3">Administer consultant applications and requests</td><td className="p-3">Contract steps and legitimate interests</td></tr>
                    <tr className="border-b border-[#b1b4b6]"><td className="p-3">Send optional product updates</td><td className="p-3">Consent</td></tr>
                    <tr><td className="p-3">Meet tax, accounting and regulatory duties</td><td className="p-3">Legal obligation</td></tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-[#505a5f]">The controller must approve and document the lawful-basis assessment before production use. Consent is not used where processing is necessary to provide the service.</p>
            </section>

            <section id="ai">
              <h2 className="text-3xl font-bold">AI processing</h2>
              <p className="mt-4 leading-7">TaxSense uses automated systems to generate informational responses, identify relevant tax topics and support risk review. Outputs may be inaccurate and are not decisions by a tax authority. Material tax or compliance decisions should receive human review.</p>
              <p className="mt-4 leading-7">Do not provide information about another person unless you are authorised to do so. You may request human review of an automated outcome through the Privacy Centre.</p>
            </section>

            <section id="sharing">
              <h2 className="text-3xl font-bold">Who receives information</h2>
              <p className="mt-4 leading-7">Information may be processed by hosting, authentication, AI, email, storage and payment providers acting under contract. Consultation details are shared with the consultant you select. Administrators receive restricted information where necessary for security, approval or governance work.</p>
              <p className="mt-4 leading-7">The controller must maintain and publish an accurate processor list, international-transfer locations and the safeguards used for restricted transfers.</p>
            </section>

            <section id="retention">
              <h2 className="text-3xl font-bold">How long information is kept</h2>
              <p className="mt-4 leading-7">Information is retained only while needed for its stated purpose, legal duties, dispute handling and security. Proposed operational review periods are:</p>
              <ul className="mt-4 list-disc space-y-2 pl-6 leading-7">
                <li>rejected consultant applications: review after 12 months</li>
                <li>closed consultation requests: review after 24 months</li>
                <li>completed data-rights requests: review after 3 years</li>
                <li>financial or contractual records: according to applicable statutory requirements</li>
                <li>AI conversations and uploaded documents: periods must be approved in the production retention schedule</li>
              </ul>
            </section>

            <section id="rights">
              <h2 className="text-3xl font-bold">Your data-protection rights</h2>
              <p className="mt-4 leading-7">Depending on the law and circumstances, you may request access, correction, deletion, restriction, portability, object to processing, withdraw consent, or request human review of automated processing. Some rights are qualified and records may be retained where the law requires it.</p>
              <Link to={createPageUrl('PrivacyCentre')} className="premium-button mt-6">Open the Privacy Centre</Link>
              <p className="mt-5 leading-7">You may also complain to the Information Commissioner’s Office in the United Kingdom, the Nigeria Data Protection Commission, or another competent supervisory authority.</p>
            </section>

            <section id="cookies">
              <h2 className="text-3xl font-bold">Cookies and local storage</h2>
              <p className="mt-4 leading-7">TaxSense uses essential browser storage for authentication, security and your selected tax jurisdiction. The reviewed application does not intentionally deploy advertising or non-essential analytics cookies. Non-essential technologies must not be introduced without an appropriate consent mechanism.</p>
            </section>
          </article>

          <aside className="h-fit rounded-2xl border border-[#ded7cf] bg-white p-5 shadow-sm lg:sticky lg:top-6">
            <h2 className="text-xl font-bold">Contents</h2>
            <nav className="mt-4 grid gap-3">
              <a className="gov-link" href="#controller">Controller</a>
              <a className="gov-link" href="#data">Information collected</a>
              <a className="gov-link" href="#purposes">Purposes and lawful bases</a>
              <a className="gov-link" href="#ai">AI processing</a>
              <a className="gov-link" href="#sharing">Sharing and transfers</a>
              <a className="gov-link" href="#retention">Retention</a>
              <a className="gov-link" href="#rights">Your rights</a>
              <a className="gov-link" href="#cookies">Cookies</a>
            </nav>
          </aside>
        </div>
      </main>
    </div>
  );
}
