'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Shield, Brain, AlertTriangle, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';

export default function Home() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  const features = [
    {
      icon: Brain,
      title: 'Smart Summarization',
      description: 'AI-powered analysis of fatigue reports with customizable summary lengths',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      icon: AlertTriangle,
      title: 'Risk Detection',
      description: 'Automatic risk level assessment based on keyword analysis and patterns',
      color: 'from-orange-500 to-red-500',
    },
    {
      icon: Shield,
      title: 'Precautionary Insights',
      description: 'Actionable recommendations to mitigate fatigue-related risks',
      color: 'from-green-500 to-emerald-500',
    },
    {
      icon: TrendingUp,
      title: 'Historical Tracking',
      description: 'Track and analyze fatigue patterns over time with detailed history',
      color: 'from-purple-500 to-pink-500',
    },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-blue-950 to-purple-950 animate-gradient" />
        
        {/* Floating Particles */}
        <div className="absolute inset-0 overflow-hidden">
          {mounted && [...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className={`absolute rounded-full blur-2xl opacity-10 ${
                i % 2 === 0 ? 'bg-primary w-48 h-48' : 'bg-secondary w-64 h-64'
              }`}
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                y: [0, -30, 0],
                x: [0, 20, 0],
                scale: [1, 1.1, 1],
              }}
              transition={{
                duration: 6 + i * 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.h1
              className="text-6xl md:text-8xl font-black mb-8 leading-tight tracking-tighter"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent drop-shadow-2xl">
                Fatigue Risk Narrative Summarizer
              </span>
            </motion.h1>

            <motion.p
              className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-12 max-w-3xl mx-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              Analyze fatigue reports and generate meaningful summaries with risk insights
            </motion.p>

            <motion.div
              className="flex flex-col sm:flex-row gap-4 justify-center"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <Link href="/register">
                <motion.button
                  whileHover={{ scale: 1.05, boxShadow: '0 20px 40px rgba(59, 130, 246, 0.4)' }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-4 bg-primary text-white rounded-xl font-semibold text-lg shadow-lg hover:bg-primary-dark transition-all flex items-center justify-center gap-2"
                >
                  Register Now
                  <ArrowRight className="w-5 h-5" />
                </motion.button>
              </Link>
              <Link href="/login">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-4 glass text-foreground rounded-xl font-semibold text-lg hover:bg-white/80 dark:hover:bg-slate-800/80 transition-all border-2 border-primary/20"
                >
                  Login
                </motion.button>
              </Link>
              <Link href="/about">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-4 glass text-foreground rounded-xl font-semibold text-lg hover:bg-white/80 dark:hover:bg-slate-800/80 transition-all border-2 border-secondary/20"
                >
                  About Project
                </motion.button>
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-6 h-10 border-2 border-primary rounded-full flex justify-center">
            <motion.div
              className="w-1 h-3 bg-primary rounded-full mt-2"
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Powerful Features
              </span>
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Everything you need to analyze and manage fatigue risks
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                  { title: 'AI-Powered Summarization', desc: 'Transform complex medical reports into concise, actionable summaries instantly.', icon: Brain, color: 'from-blue-400 to-indigo-400', textColor: 'text-sky-300' },
                  { title: 'Accurate Risk Profiling', desc: 'Identify critical fatigue patterns and risk levels with high precision.', icon: AlertTriangle, color: 'from-purple-400 to-pink-400', textColor: 'text-pink-300' },
                  { title: 'Smart Precautions', desc: 'Receive automated safety recommendations tailored to the identified risk profile.', icon: Shield, color: 'from-pink-400 to-rose-400', textColor: 'text-sky-200' },
                ].map((feature, i) => (
                  <motion.div
                    key={i}
                    whileHover={{ y: -10 }}
                    className="glass p-10 rounded-[3rem] bg-white/5 backdrop-blur-3xl border border-white/10 shadow-2xl"
                  >
                    <div className={`w-16 h-16 bg-gradient-to-br ${feature.color} rounded-2xl flex items-center justify-center mb-6`}>
                      <feature.icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-black text-white dark:text-white mb-4 tracking-tight">{feature.title}</h3>
                    <p className={`text-lg leading-relaxed font-medium ${feature.textColor}`}>{feature.desc}</p>
                  </motion.div>
                ))}
              </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary to-secondary">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Join now and start analyzing fatigue reports with AI-powered insights
          </p>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-slate-950 text-white text-center border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4">
          <div className="inline-block px-10 py-4 border-2 border-white/20 rounded-[2rem] bg-white/5 backdrop-blur-xl shadow-2xl">
            <p className="text-xl font-black tracking-widest bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
              Fatigue Risk Narrative Summarizer
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
