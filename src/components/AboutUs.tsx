/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import { ShieldCheck, Heart, Users, Target, Zap, Globe, Sparkles } from 'lucide-react';

export default function AboutUs() {
  const stats = [
    { value: '14,204+', label: 'Hospitals Connected', desc: 'Aggregating Government, Private, and Trust facilities.' },
    { value: '85,290+', label: 'Verified Board Doctors', desc: 'Active specialists spanning 24 diagnostic disciplines.' },
    { value: '99.98%', label: 'Gateway Coordination', desc: 'Securing zero-wait-time check-in queues for citizens.' },
    { value: '2.4M', label: 'Completed Care Visits', desc: 'Enabling digital booking slips for people nationwide.' },
  ];

  const values = [
    {
      icon: Globe,
      title: 'Decentralized Accessibility',
      desc: 'Our portal is tailored specifically to bridge geographic disparity. No matter if you belong to inner-city Manhattan or high-pasture Montana, top clinical consultants are discoverable in clicks.',
      color: 'text-indigo-650 bg-indigo-50 border-indigo-200/50'
    },
    {
      icon: ShieldCheck,
      title: 'HIPAA Compliant Security Frameworks',
      desc: 'All booking telemetry, symptom logs, and patient records are saved using rigorous browser and backend encryption layers. Data sovereignty remains strictly in patients hands.',
      color: 'text-teal-650 bg-teal-50 border-teal-200/50'
    },
    {
      icon: Zap,
      title: 'Optimal Triage & Healthcare Efficiency',
      desc: 'We trim down waiting room bottlenecks by giving triage teams instantaneous access to incoming appointment profiles. Doctors can view active symptoms prior to patient arrival.',
      color: 'text-amber-650 bg-amber-50 border-amber-200/50'
    }
  ];

  return (
    <div className="space-y-16 animate-fadeIn pb-16 text-left">
      {/* Narrative Section Hero */}
      <section className="relative overflow-hidden bg-gradient-to-tr from-slate-900 via-slate-950 to-indigo-950 border border-slate-800 rounded-3xl p-6 md:p-12 text-white">
        <div className="absolute right-0 top-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 bottom-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl space-y-6 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold tracking-wider text-teal-400 bg-teal-500/10 border border-teal-500/20 rounded-full font-mono uppercase">
            <Target className="w-3.5 h-3.5" />
            <span>BRIDGING THE CITIZEN CARE GAP</span>
          </div>
          
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight">
            Our Mission: Unifying health infrastructure so no citizen feels remote.
          </h1>

          <div className="space-y-4 text-slate-300 text-sm sm:text-base leading-relaxed">
            <p className="font-sans">
              Founded on the belief that healthcare discovery should be frictionless, Acrocare acts as a secure, public-utility interface linking clinical facility databases together. We aim to replace outdated phone booking and legacy queues with real-time coordinator pipelines.
            </p>
            <p className="font-sans">
              Through strategic institutional partnerships with hospitals, specialized intensive care wings, and small city trust clinics, our platform provides patients with audited transparency on doctor qualifications, clinical capabilities, and actual appointment slots.
            </p>
          </div>
        </div>
      </section>

      {/* Numerical statistics grid */}
      <section className="space-y-6">
        <div className="text-center md:text-left space-y-1">
          <h2 className="font-display text-2xl font-extrabold text-slate-950 tracking-tight">Scope & Scalability Indicators</h2>
          <p className="text-sm text-slate-500">How Acrocare coordinates regional care metrics securely.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200 rounded-2xl p-6 text-left space-y-2 hover:shadow-lg transition-all shadow-xs group"
            >
              <p className="font-display text-3xl font-black text-indigo-600 font-mono tracking-tight group-hover:text-indigo-800 transition-colors">
                {stat.value}
              </p>
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-900 uppercase tracking-wide font-sans">{stat.label}</p>
                <p className="text-[11px] text-slate-500 leading-relaxed font-sans">{stat.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Core Values values cards */}
      <section className="space-y-6 pt-4">
        <div className="text-left space-y-1">
          <div className="flex items-center gap-1.5 text-teal-600 font-mono text-xs font-bold uppercase tracking-wider">
            <Heart className="w-4 h-4" />
            <span>Underlying Principles</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">Our Core Values</h2>
          <p className="text-sm text-slate-500">Every feature built within Acrocare traces directly back to audited standards of service.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {values.map((val, idx) => {
            const Icon = val.icon;
            return (
              <div
                key={idx}
                className="bg-slate-50 border border-slate-200 rounded-2xl p-6 hover:bg-slate-100/50 transition-colors flex flex-col justify-between text-left gap-4"
              >
                <div className="space-y-3">
                  <div className={`p-2.5 rounded-xl border w-fit ${val.color}`}>
                    <Icon className="w-5 h-5 shrink-0" />
                  </div>
                  <h3 className="font-display font-bold text-slate-900 text-sm sm:text-base leading-tight">
                    {val.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-sans">
                    {val.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick invitation section */}
      <section className="p-6 md:p-8 bg-indigo-50 border border-indigo-100 rounded-3xl grid grid-cols-1 md:grid-cols-12 items-center justify-between gap-6">
        <div className="md:col-span-8 text-left space-y-2">
          <h2 className="font-display text-xl font-bold text-slate-950">Are you a registered clinician or chief health administrator?</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Partner with Acrocare to hook your physical patient queues into our scheduling gateway systems. Gain access to cloud-based coordination tools, roster managers, and metrics.
          </p>
        </div>
        <div className="md:col-span-4 flex justify-start md:justify-end">
          <button className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition cursor-pointer shadow-md shadow-indigo-600/10">
            Partner Administration Roster
          </button>
        </div>
      </section>
    </div>
  );
}
