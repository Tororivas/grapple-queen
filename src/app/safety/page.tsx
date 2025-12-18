import Link from 'next/link';

export default function SafetyPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-8">
          Safety Policy
        </h1>

        <div className="prose prose-lg max-w-none">
          <section className="mb-12 bg-primary-50 border-l-4 border-primary-600 p-6">
            <p className="text-lg font-semibold text-gray-900 mb-2">
              Your safety and comfort are our top priorities.
            </p>
            <p className="text-gray-700">
              We are committed to maintaining a safe, respectful, and empowering environment for all 
              participants at Grapple Queens events. This policy outlines our expectations and procedures.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Women-Only Policy</h2>
            <p className="text-gray-700 mb-4">
              All Grapple Queens events are exclusively for women (cis and trans) and non-binary individuals. 
              This policy is strictly enforced to ensure a safe and comfortable training environment.
            </p>
            <p className="text-gray-700 mb-4">
              <strong>Allies and supporters</strong> are welcome to help with event logistics but may not 
              participate in training sessions. If you'd like to support our events in other ways, please 
              <Link href="/contact" className="text-primary-600 hover:text-primary-700"> contact us</Link>.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Code of Conduct</h2>
            <p className="text-gray-700 mb-4">
              All participants must adhere to the following standards of behavior:
            </p>
            
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <h3 className="text-xl font-bold text-gray-900 mb-3">✅ Expected Behavior</h3>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>Treat all participants with respect and dignity</li>
                <li>Use correct names and pronouns</li>
                <li>Ask before rolling with someone ("Want to roll?")</li>
                <li>Respect taps immediately—no exceptions</li>
                <li>Match your intensity to your partner's experience level</li>
                <li>Communicate if you need to adjust pace or take a break</li>
                <li>Maintain good hygiene (clean gi, trimmed nails, no jewelry)</li>
                <li>Report any concerns or incidents to organizers immediately</li>
                <li>Be supportive and encouraging to training partners</li>
                <li>Follow venue rules and respect the space</li>
              </ul>
            </div>

            <div className="bg-red-50 rounded-lg p-6 mb-6 border-l-4 border-red-600">
              <h3 className="text-xl font-bold text-gray-900 mb-3">❌ Unacceptable Behavior</h3>
              <p className="text-gray-700 mb-3">
                The following behaviors will not be tolerated and may result in immediate removal:
              </p>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>Any form of harassment, discrimination, or hate speech</li>
                <li>Unwanted physical contact outside of training context</li>
                <li>Inappropriate comments about bodies or appearance</li>
                <li>Deliberately injuring or endangering training partners</li>
                <li>Ignoring taps or continuing after a tap</li>
                <li>Training under the influence of drugs or alcohol</li>
                <li>Recording or photographing without explicit consent</li>
                <li>Sharing others' personal information</li>
                <li>Misgendering or deadnaming participants</li>
                <li>Creating an intimidating or hostile environment</li>
              </ul>
            </div>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Physical Safety</h2>
            
            <h3 className="text-xl font-bold text-gray-900 mb-3">Before Training</h3>
            <ul className="list-disc pl-6 text-gray-700 space-y-2 mb-6">
              <li><strong>Warm up properly</strong> to prevent injuries</li>
              <li><strong>Disclose injuries</strong> to your training partners</li>
              <li><strong>Remove jewelry, piercings, and watches</strong></li>
              <li><strong>Tie back long hair</strong> securely</li>
              <li><strong>Trim finger and toe nails</strong></li>
              <li><strong>Wear appropriate attire</strong> (gi or nogi gear as specified)</li>
            </ul>

            <h3 className="text-xl font-bold text-gray-900 mb-3">During Training</h3>
            <ul className="list-disc pl-6 text-gray-700 space-y-2 mb-6">
              <li><strong>TAP EARLY, TAP OFTEN</strong> – there's no shame in tapping</li>
              <li><strong>Control your intensity</strong> – ego has no place on the mats</li>
              <li><strong>Communicate</strong> – tell your partner if something hurts</li>
              <li><strong>Take breaks</strong> when you need them</li>
              <li><strong>Ask questions</strong> if you're unsure about a technique</li>
              <li><strong>Stop immediately</strong> if you or your partner is injured</li>
            </ul>

            <h3 className="text-xl font-bold text-gray-900 mb-3">Injury Protocol</h3>
            <p className="text-gray-700 mb-4">
              If you or someone else is injured:
            </p>
            <ol className="list-decimal pl-6 text-gray-700 space-y-2 mb-6">
              <li>Stop training immediately</li>
              <li>Alert an event organizer</li>
              <li>Do not move the injured person if it's a serious injury</li>
              <li>Call 911 for emergencies</li>
              <li>First aid supplies are available at all events</li>
            </ol>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Health & Wellness</h2>
            
            <div className="bg-yellow-50 border-l-4 border-yellow-600 p-6 mb-6">
              <h3 className="text-xl font-bold text-gray-900 mb-3">⚠️ Do Not Attend If:</h3>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>You have symptoms of illness (fever, cough, etc.)</li>
                <li>You've been exposed to a contagious illness</li>
                <li>You have open wounds or skin infections</li>
                <li>You've recently had a concussion (wait for medical clearance)</li>
                <li>Your doctor has advised against physical activity</li>
              </ul>
            </div>

            <p className="text-gray-700 mb-4">
              <strong>Skin infections</strong> (ringworm, staph, impetigo, etc.) must be fully healed and 
              cleared by a doctor before returning to training. We take skin health seriously to protect 
              all participants.
            </p>

            <p className="text-gray-700">
              <strong>Mental health</strong> is equally important. If you're having a tough day or 
              feeling overwhelmed, let your training partners know. We support each other on and off 
              the mats.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Privacy & Consent</h2>
            
            <h3 className="text-xl font-bold text-gray-900 mb-3">Photography & Video</h3>
            <ul className="list-disc pl-6 text-gray-700 space-y-2 mb-6">
              <li><strong>Always ask permission</strong> before taking photos or videos of individuals</li>
              <li><strong>Group photos</strong> will be announced—you may opt out</li>
              <li><strong>Social media</strong>: Ask before tagging others</li>
              <li><strong>Respect "no photos" preferences</strong> at all times</li>
            </ul>

            <h3 className="text-xl font-bold text-gray-900 mb-3">Personal Information</h3>
            <p className="text-gray-700 mb-4">
              Your privacy matters:
            </p>
            <ul className="list-disc pl-6 text-gray-700 space-y-2 mb-6">
              <li>RSVP lists are never shared publicly</li>
              <li>Email addresses are kept confidential</li>
              <li>Contact information is only used for event-related communication</li>
              <li>You may request data deletion at any time</li>
            </ul>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Reporting & Enforcement</h2>
            
            <h3 className="text-xl font-bold text-gray-900 mb-3">How to Report a Concern</h3>
            <p className="text-gray-700 mb-4">
              If you experience or witness any violation of this policy:
            </p>
            <ol className="list-decimal pl-6 text-gray-700 space-y-2 mb-6">
              <li><strong>Immediate concerns</strong>: Alert an event organizer on-site</li>
              <li><strong>Post-event</strong>: Email us at <a href="mailto:safety@grapplequeens.com" className="text-primary-600 hover:text-primary-700">safety@grapplequeens.com</a></li>
              <li><strong>Anonymous reports</strong>: Use our anonymous reporting form [link]</li>
            </ol>

            <h3 className="text-xl font-bold text-gray-900 mb-3">Our Response</h3>
            <p className="text-gray-700 mb-4">
              We take all reports seriously and will:
            </p>
            <ul className="list-disc pl-6 text-gray-700 space-y-2 mb-6">
              <li>Investigate promptly and thoroughly</li>
              <li>Take appropriate action (warning, removal, permanent ban)</li>
              <li>Support the affected individual(s)</li>
              <li>Maintain confidentiality to the extent possible</li>
              <li>Follow up with reporter within 48 hours</li>
            </ul>

            <div className="bg-gray-900 text-white rounded-lg p-6">
              <p className="font-semibold mb-2">Zero Tolerance</p>
              <p className="text-gray-300">
                Serious violations (assault, harassment, discrimination) will result in immediate removal 
                from the event and permanent ban from all future Grapple Queens events. Law enforcement 
                may be contacted for criminal behavior.
              </p>
            </div>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Waivers & Liability</h2>
            <p className="text-gray-700 mb-4">
              All participants must sign liability waivers before training. These waivers:
            </p>
            <ul className="list-disc pl-6 text-gray-700 space-y-2 mb-6">
              <li>Acknowledge the inherent risks of martial arts training</li>
              <li>Confirm you're physically able to participate</li>
              <li>Release organizers and venues from liability for injuries</li>
              <li>Are required by our insurance and host venues</li>
            </ul>
            <p className="text-gray-700">
              <Link href="/waiver" className="text-primary-600 hover:text-primary-700 font-semibold">
                Learn more about our waivers →
              </Link>
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Accessibility</h2>
            <p className="text-gray-700 mb-4">
              We strive to make our events accessible to all. If you have accessibility needs or questions 
              about a venue, please contact us in advance. We'll do our best to accommodate:
            </p>
            <ul className="list-disc pl-6 text-gray-700 space-y-2 mb-6">
              <li>Wheelchair access</li>
              <li>Parking information</li>
              <li>Quiet spaces for sensory needs</li>
              <li>Modified training options</li>
            </ul>
          </section>

          <section className="bg-secondary-50 rounded-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Questions About This Policy?
            </h2>
            <p className="text-gray-700 mb-6">
              We're here to help. If you have questions, concerns, or suggestions about our safety policy, 
              please don't hesitate to reach out.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="mailto:safety@grapplequeens.com"
                className="inline-block bg-primary-600 text-white px-6 py-3 rounded-md font-semibold hover:bg-primary-700 transition-colors text-center"
              >
                Email Safety Team
              </a>
              <Link
                href="/contact"
                className="inline-block border-2 border-primary-600 text-primary-600 px-6 py-3 rounded-md font-semibold hover:bg-primary-50 transition-colors text-center"
              >
                General Contact
              </Link>
            </div>
          </section>

          <div className="mt-12 text-sm text-gray-500 border-t border-gray-200 pt-6">
            <p>Last updated: December 16, 2025</p>
            <p className="mt-2">
              This policy may be updated periodically. Significant changes will be communicated via email 
              and Instagram.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
