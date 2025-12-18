import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-8">
          About Grapple Queens
        </h1>

        <div className="prose prose-lg max-w-none">
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Mission</h2>
            <p className="text-gray-700 mb-4">
              Grapple Queens is dedicated to creating safe, empowering spaces for women and non-binary 
              individuals to train Brazilian Jiu-Jitsu and grappling. We believe that everyone deserves 
              access to high-quality martial arts training in an environment where they feel comfortable, 
              supported, and encouraged to grow.
            </p>
            <p className="text-gray-700">
              Through our women-only open mats, we're building a community of grapplers who support each 
              other's journey, share knowledge freely, and celebrate every achievement—big or small.
            </p>
          </section>

          <section className="mb-12 bg-primary-50 rounded-lg p-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Women-Only?</h2>
            <p className="text-gray-700 mb-4">
              We recognize that many women and non-binary folks face unique challenges in traditional 
              martial arts spaces. Women-only training environments provide:
            </p>
            <ul className="list-disc pl-6 text-gray-700 space-y-2">
              <li><strong>Comfort and Safety</strong>: Train without concerns about size disparities or unwanted attention</li>
              <li><strong>Representation</strong>: See yourself reflected in your training partners and instructors</li>
              <li><strong>Confidence Building</strong>: Develop skills at your own pace without external pressure</li>
              <li><strong>Community</strong>: Connect with others who share similar experiences and challenges</li>
              <li><strong>Empowerment</strong>: Build strength, technique, and self-assurance in a supportive space</li>
            </ul>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">What We Do</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="border border-gray-200 rounded-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-3">Open Mats</h3>
                <p className="text-gray-700">
                  Regular women-only open mat sessions across the country where grapplers of all levels 
                  can train together in a welcoming environment.
                </p>
              </div>
              <div className="border border-gray-200 rounded-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-3">Workshops</h3>
                <p className="text-gray-700">
                  Special technique workshops and seminars led by experienced female instructors focusing 
                  on specific aspects of BJJ.
                </p>
              </div>
              <div className="border border-gray-200 rounded-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-3">Community</h3>
                <p className="text-gray-700">
                  A vibrant online community on Instagram where members share their journey, ask questions, 
                  and support each other.
                </p>
              </div>
              <div className="border border-gray-200 rounded-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-3">Events</h3>
                <p className="text-gray-700">
                  Special events like training camps, socials, and competition prep sessions that bring 
                  the community together.
                </p>
              </div>
            </div>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Who Can Attend?</h2>
            <p className="text-gray-700 mb-4">
              Our events are open to:
            </p>
            <ul className="list-disc pl-6 text-gray-700 space-y-2 mb-4">
              <li>Women (cis and trans)</li>
              <li>Non-binary individuals</li>
              <li>All experience levels—from first day on the mats to black belts</li>
              <li>All ages (typically 16+, some events may be 18+)</li>
            </ul>
            <p className="text-gray-700">
              Whether you've been training for years or you're brand new to grappling, you're welcome here. 
              We encourage beginners to attend—there's always someone willing to help you learn the basics.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Values</h2>
            <div className="bg-gray-50 rounded-lg p-6">
              <ul className="space-y-4 text-gray-700">
                <li className="flex items-start">
                  <span className="text-2xl mr-3">💪</span>
                  <div>
                    <strong className="text-gray-900">Empowerment</strong>: We believe in lifting each other up 
                    and celebrating every person's journey.
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="text-2xl mr-3">🤝</span>
                  <div>
                    <strong className="text-gray-900">Inclusivity</strong>: All women and non-binary folks are 
                    welcome, regardless of size, age, experience, or background.
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="text-2xl mr-3">🛡️</span>
                  <div>
                    <strong className="text-gray-900">Safety</strong>: We prioritize physical and emotional safety 
                    in all our spaces.
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="text-2xl mr-3">❤️</span>
                  <div>
                    <strong className="text-gray-900">Respect</strong>: We treat everyone with kindness, respect 
                    their boundaries, and honor their pronouns.
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="text-2xl mr-3">📚</span>
                  <div>
                    <strong className="text-gray-900">Growth</strong>: We encourage continuous learning, asking 
                    questions, and helping others develop.
                  </div>
                </li>
              </ul>
            </div>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Get Involved</h2>
            <p className="text-gray-700 mb-6">
              There are many ways to be part of the Grapple Queens community:
            </p>
            <div className="grid md:grid-cols-3 gap-6">
              <Link
                href="/open-mats"
                className="block border-2 border-primary-600 rounded-lg p-6 text-center hover:bg-primary-50 transition-colors"
              >
                <h3 className="text-xl font-bold text-primary-700 mb-2">Attend an Event</h3>
                <p className="text-gray-600">Find an open mat near you and RSVP</p>
              </Link>
              <a
                href="https://instagram.com/grapplequeens"
                target="_blank"
                rel="noopener noreferrer"
                className="block border-2 border-primary-600 rounded-lg p-6 text-center hover:bg-primary-50 transition-colors"
              >
                <h3 className="text-xl font-bold text-primary-700 mb-2">Follow Us</h3>
                <p className="text-gray-600">Join our Instagram community</p>
              </a>
              <Link
                href="/contact"
                className="block border-2 border-primary-600 rounded-lg p-6 text-center hover:bg-primary-50 transition-colors"
              >
                <h3 className="text-xl font-bold text-primary-700 mb-2">Host an Event</h3>
                <p className="text-gray-600">Bring Grapple Queens to your city</p>
              </Link>
            </div>
          </section>

          <section className="bg-secondary-50 rounded-lg p-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Questions?
            </h2>
            <p className="text-gray-700 mb-6">
              We'd love to hear from you. Reach out anytime.
            </p>
            <a
              href="mailto:hello@grapplequeens.com"
              className="inline-block bg-primary-600 text-white px-8 py-3 rounded-md font-semibold hover:bg-primary-700 transition-colors"
            >
              Contact Us
            </a>
          </section>
        </div>
      </div>
    </div>
  );
}
