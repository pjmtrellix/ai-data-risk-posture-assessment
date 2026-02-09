import React from 'react';
import { Layout } from '../components/layout/Layout';
import { motion } from 'framer-motion';
import { MdInfo, MdSecurity } from 'react-icons/md';
import { Icon } from '../components/ui';

export const AboutPage: React.FC = () => {
  return (
    <Layout title="About CTI-CMM" showNavigation={true}>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-12">
        <div className="max-w-4xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-lg p-8 border border-slate-700"
          >
            <div className="flex items-center mb-6">
              <MdInfo className="h-8 w-8 text-primary-600 mr-3" />
              <h1 className="text-3xl font-bold ">
                About CTI-CMM Assessment
              </h1>
            </div>

            <div className="space-y-6 text-gray-800">
              <section>
                <h2 className="text-xl font-semibold  mb-3 flex items-center">
                  <MdSecurity className="h-6 w-6 text-primary-600 mr-2" />
                  What is CTI-CMM?
                </h2>
                <p className="leading-relaxed">
                  The Cyber Threat Intelligence Capability Maturity Model (CTI-CMM) is a comprehensive
                  framework designed to help organizations assess and improve their threat intelligence
                  capabilities. It provides a structured approach to evaluating your organization's
                  maturity across five critical domains.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold  mb-3 flex items-center">
                  <Icon iconName="ClipboardDataFill" className="h-6 w-6 text-primary-600 mr-2" />
                  Assessment Types
                </h2>
                <div className="space-y-4">
                  <div className="bg-slate-700/50 rounded-lg p-4 border border-slate-600">
                    <h3 className="text-lg font-semibold text-primary-600 mb-2">Quick Assessment</h3>
                    <p>
                      A rapid 11-question evaluation that provides a high-level overview of your
                      CTI maturity. Perfect for initial assessments or periodic quick checks.
                    </p>
                  </div>
                  <div className="bg-slate-700/50 rounded-lg p-4 border border-slate-600">
                    <h3 className="text-lg font-semibold text-primary-600 mb-2">Full Assessment</h3>
                    <p>
                      A comprehensive 230+ question assessment that provides detailed insights into
                      every aspect of your CTI program. Includes advanced analytics, benchmarking,
                      and actionable recommendations.
                    </p>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-semibold  mb-3">The Five Domains</h2>
                <div className="grid gap-3">
                  <div className="flex items-start">
                    <span>🟥</span>
                    <div className="ms-2 w-32 text-threat-600 font-semibold">THREAT</div>
                    <p className="flex-1">Understanding and monitoring the threat environment</p>
                  </div>
                  <div className="flex items-start">
                    <span>🟧</span>
                    <div className="ms-2 w-32 text-situation-600 font-semibold">SITUATION</div>
                    <p className="flex-1">Situational awareness and strategic foresight</p>
                  </div>
                  <div className="flex items-start">
                    <span>🟦</span>
                    <div className="ms-2 w-32 text-response-600 font-semibold">RESPONSE</div>
                    <p className="flex-1">Incident response and intelligence enablement</p>
                  </div>
                  <div className="flex items-start">
                    <span className='icon-recolor-risk'>🟪</span>
                    <div className="ms-2 w-32 text-risk-600 font-semibold">RISK</div>
                    <p className="flex-1">Threat-informed risk and vulnerability management</p>
                  </div>
                  <div className="flex items-start">
                    <span>🟪</span>
                    <div className="ms-2 w-32 text-program-600 font-semibold">PROGRAM</div>
                    <p className="flex-1">CTI program management and governance</p>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-semibold  mb-3">Maturity Levels</h2>
                <div className="space-y-2">
                  <div className="flex items-center">
                    <span className="w-32 font-semibold text-gray-600">Level 0 - Ad hoc</span>
                    <span>Reactive and unstructured approach</span>
                  </div>
                  <div className="flex items-center">
                    <span className="w-32 font-semibold text-orange-600">Level 1 - Emerging</span>
                    <span>Initial capabilities being developed</span>
                  </div>
                  <div className="flex items-center">
                    <span className="w-32 font-semibold text-yellow-6000">Level 2 - Defined</span>
                    <span>Structured and repeatable processes</span>
                  </div>
                  <div className="flex items-center">
                    <span className="w-32 font-semibold text-green-600">Level 3 - Optimized</span>
                    <span>Integrated and continuously improving</span>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-semibold  mb-3 flex items-center">
                  <Icon iconName="People" className="h-6 w-6 text-primary-600 mr-2" />
                  Who Should Use This?
                </h2>
                <p className="leading-relaxed">
                  This assessment is designed for security leaders, CTI teams, SOC managers,
                  and anyone responsible for developing or improving their organization's
                  threat intelligence capabilities. Whether you're just starting your CTI journey
                  or looking to optimize an existing program, this assessment provides valuable
                  insights and actionable recommendations.
                </p>
              </section>

              <section className="pt-6 border-t border-slate-700">
                <p className="text-sm text-gray-600 text-center">
                  CTI-CMM Assessment Tool v1.0 | Helping organizations build mature threat intelligence capabilities
                </p>
              </section>
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
};