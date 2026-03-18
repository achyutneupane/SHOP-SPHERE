import React from 'react';

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <section className="max-w-4xl mx-auto space-y-8">
        <h1 className="font-serif text-4xl font-medium">About DJI Store Nepal</h1>
        <p className="text-muted-foreground leading-relaxed">
          DJI Store Nepal is the officially authorized retailer for DJI products in Nepal. We make
          world‑class aerial and handheld imaging technology accessible to creators, businesses, and
          institutions across the country—with genuine products, local warranty support, and trained
          guidance at every step.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <h2 className="font-heading text-2xl font-bold">Why It Matters</h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <span className="text-foreground font-medium">Local Access:</span> Immediate availability of the
                latest DJI drones and accessories—no risky imports, no long waits.
              </li>
              <li>
                <span className="text-foreground font-medium">Authorized Support:</span> Genuine warranty, repair
                services, and parts replacement handled within Nepal.
              </li>
              <li>
                <span className="text-foreground font-medium">Professional Enablement:</span> Solutions for surveying,
                agriculture, construction, media, rescue & safety, and education.
              </li>
              <li>
                <span className="text-foreground font-medium">Training & Compliance:</span> Hands‑on onboarding,
                flight safety, and local best practices to operate responsibly.
              </li>
              <li>
                <span className="text-foreground font-medium">Community & Growth:</span> Workshops, demos, and
                knowledge‑sharing to grow Nepal’s creator and professional ecosystem.
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="font-heading text-2xl font-bold">Visit Our Store</h2>
            <div className="rounded-none border p-4">
              <p className="text-sm">Location</p>
              <p className="font-medium">Near Gongabu Chowk, Infinity Hall, Ground Floor</p>
              <p className="text-muted-foreground mt-2">
                Convenient access from major routes in Kathmandu. Look for Infinity Hall—our showroom
                is on the ground floor.
              </p>
            </div>
            <div className="rounded-none border p-4">
              <p className="text-sm">Hours</p>
              <p className="text-muted-foreground">Sun–Fri: 10:00–18:00 • Sat: Closed</p>
            </div>
          </div>
        </div>

        <section className="space-y-3">
          <h2 className="font-heading text-2xl font-bold">Our Commitment</h2>
          <p className="text-muted-foreground leading-relaxed">
            We stand for authenticity, safety, and service. Every purchase includes local support,
            transparent guidance, and access to the latest DJI innovations—helping you fly farther,
            work smarter, and tell stronger stories.
          </p>
        </section>
      </section>
    </div>
  );
}
