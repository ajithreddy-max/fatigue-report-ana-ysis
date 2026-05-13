'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, FileText, Brain, Shield, Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';

export default function About() {
  const steps = [
    {
      icon: FileText,
      title: 'Upload Report',
      description: 'Upload fatigue reports in PDF, DOC, or TXT format, or enter text manually',
    },
    {
      icon: Brain,
      title: 'AI Analysis',
      description: 'Our system analyzes the content using advanced natural language processing',
    },
    {
      icon: Shield,
      title: 'Risk Assessment',
      description: 'Automatic risk level calculation based on keywords and patterns',
    },
    {
      icon: CheckCircle,
      title: 'Generate Summary',
      description: 'Get comprehensive summaries with causes and precautionary measures',
    },
  ];

  const features = [
    {
      icon: Brain,
      title: 'Smart Summarization',
      items: [
        'Extractive text summarization',
        'Customizable length (Short/Medium/Long)',
        'Key point extraction',
        'Context-aware analysis',
      ],
    },
    {
      icon: AlertTriangle,
      title: 'Risk Detection',
      items: [
        'Keyword-based risk scoring',
        'Three-tier risk levels (Low/Moderate/High)',
        'Real-time risk calculation',
        'Visual risk indicators',
      ],
    },
    {
      icon: Shield,
      title: 'Precautionary Insights',
      items: [
        'Risk-specific recommendations',
        'Actionable safety measures',
        'Industry best practices',
        'Preventive guidelines',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-indigo-900 to-pink-500 relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-20 w-72 h-72 bg-blue-400/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 -right-20 w-72 h-72 bg-pink-400/10 rounded-full blur-[100px]" />
      </div>

      <Navbar />

      <div className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative z-10">
        {/* Back Button */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-8"
        >
          <Link href="/">
            <motion.button
              whileHover={{ x: -5 }}
              className="flex items-center gap-2 text-primary hover:text-primary-dark transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Home
            </motion.button>
          </Link>
        </motion.div>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h1 className="text-6xl md:text-8xl font-black mb-6 tracking-tighter">
            <span className="bg-gradient-to-r from-white via-blue-200 to-pink-200 bg-clip-text text-transparent drop-shadow-lg">
              About Page
            </span>
          </h1>
          <p className="text-2xl text-blue-100 font-medium max-w-3xl mx-auto leading-relaxed opacity-90">
            Learn more about the Fatigue Risk Narrative Summarizer and how our AI-powered engine helps assess health and safety.
          </p>
          <p className="text-xl text-blue-100/70 font-medium max-w-3xl mx-auto mt-8">
            Understanding fatigue risk analysis and how our system helps prevent workplace accidents
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-16">
             {[
               { title: 'AI-Powered Analysis', desc: 'State-of-the-art natural language processing to extract key medical insights.', icon: Brain, color: 'from-blue-400 to-indigo-400', textColor: 'text-sky-300' },
               { title: 'Multi-Format Support', desc: 'Upload PDF, DOCX, or TXT files directly for instant processing.', icon: Shield, color: 'from-purple-400 to-pink-400', textColor: 'text-pink-300' },
               { title: 'Risk Assessment', desc: 'Real-time calculation of fatigue risk scores based on industry standards.', icon: AlertTriangle, color: 'from-pink-400 to-rose-400', textColor: 'text-sky-200' },
             ].map((feature, i) => (
               <motion.div
                 key={i}
                 whileHover={{ scale: 1.05, y: -5 }}
                 className="glass p-10 rounded-[3rem] bg-white/5 backdrop-blur-3xl border border-white/10 shadow-2xl"
               >
                 <div className={`w-20 h-20 bg-gradient-to-br ${feature.color} rounded-[2rem] flex items-center justify-center mb-8 shadow-lg`}>
                   <feature.icon className="w-10 h-10 text-white" />
                 </div>
                 <h3 className="text-2xl font-black text-white mb-4 tracking-tight">{feature.title}</h3>
                 <p className={`text-lg leading-relaxed font-medium ${feature.textColor}`}>{feature.desc}</p>
               </motion.div>
             ))}
           </div>
        </motion.div>

        {/* Why Fatigue Analysis */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="glass p-8 md:p-12 rounded-2xl mb-16"
        >
          <h2 className="text-3xl font-bold mb-6 text-foreground">Why Fatigue Analysis is Important</h2>
          <div className="grid md:grid-cols-2 gap-6 text-gray-600 dark:text-gray-300">
            <div className="space-y-4">
              <p>
                Fatigue is a critical safety concern across industries, particularly in healthcare, 
                transportation, manufacturing, and emergency services. According to research, fatigue 
                can impair performance similar to alcohol intoxication.
              </p>
              <p>
                Our system helps organizations identify, assess, and mitigate fatigue-related risks 
                before they lead to accidents or decreased productivity.
              </p>
            </div>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
                <p>Reduce workplace accidents by up to 30%</p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
                <p>Improve employee health and well-being</p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
                <p>Enhance operational efficiency and productivity</p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
                <p>Ensure regulatory compliance and safety standards</p>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Workflow Steps */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold mb-12 text-center text-foreground">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 * index }}
                className="relative"
              >
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-12 left-full w-full h-0.5 bg-gradient-to-r from-primary to-secondary z-0" />
                )}
                <div className="relative z-10 glass p-6 rounded-xl text-center">
                  <div className="w-24 h-24 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                    <step.icon className="w-12 h-12 text-white" />
                  </div>
                  <div className="text-sm font-bold text-primary mb-2">Step {index + 1}</div>
                  <h3 className="text-xl font-bold mb-2 text-foreground">{step.title}</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">{step.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Key Features */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <h2 className="text-3xl font-bold mb-12 text-center text-foreground">Key Features</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 * index }}
                whileHover={{ y: -8 }}
                className="glass p-8 rounded-2xl"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center mb-6">
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground">{feature.title}</h3>
                <ul className="space-y-3">
                  {feature.items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-gray-600 dark:text-gray-300">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </motion.section>
      </div>
    </div>
  );
}
