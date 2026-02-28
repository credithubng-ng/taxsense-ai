import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Shield, TrendingDown, Calculator, BookOpen, Zap, Lock, ArrowRight } from 'lucide-react';
import ChatInterface from '@/components/chat/ChatInterface';
import { Card } from '@/components/ui/card';
import { useState } from 'react';

export default function Landing() {
  const [showChat, setShowChat] = useState(false);

  if (showChat) {
    return (
      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 to-slate-100">
        <nav className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <button onClick={() => setShowChat(false)} className="flex items-center gap-2 hover:opacity-70 transition-opacity">
                <Shield className="w-8 h-8 text-emerald-600" />
                <span className="text-xl font-bold text-slate-900">TaxSense</span>
              </button>
              <Link
                to={createPageUrl('Home')}
                className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition-colors"
              >
                Sign In / Sign Up
              </Link>
            </div>
          </div>
        </nav>
        <div className="flex-1 overflow-hidden p-4">
          <Card className="h-full flex flex-col">
            <ChatInterface isAnonymous={true} />
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <nav className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <Shield className="w-8 h-8 text-emerald-600" />
              <span className="text-xl font-bold text-slate-900">TaxSense</span>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowChat(true)}
                className="px-4 py-2 rounded-lg bg-white text-emerald-600 font-medium border border-emerald-600 hover:bg-emerald-50 transition-colors"
              >
                Try Free
              </button>
              <Link
                to={createPageUrl('Home')}
                className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-32">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-block px-4 py-2 bg-emerald-50 border border-emerald-200 rounded-full mb-6">
              <span className="text-emerald-700 font-semibold text-sm">Powered by Nigeria Tax Act 2025</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-6 leading-tight">
              Keep More of Your <span className="text-emerald-600">Money</span>
            </h1>
            <p className="text-xl text-slate-600 mb-8 leading-relaxed">
              Smart tax optimization for Nigerian earners. Get personalized strategies to minimize your tax burden and maximize your take-home earnings.
            </p>
            <a
              href="#features"
              className="inline-flex items-center justify-center px-6 py-3 bg-white border border-slate-300 text-slate-900 font-semibold rounded-lg hover:bg-slate-50 transition-colors"
            >
              Learn More
            </a>
            <div className="flex gap-3 mt-8">
              <button
                onClick={() => setShowChat(true)}
                className="px-6 py-3 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 transition-colors"
              >
                Try Free Chat
              </button>
              <Link
                to={createPageUrl('Home')}
                className="px-6 py-3 bg-white border border-slate-300 text-slate-900 font-semibold rounded-lg hover:bg-slate-50 transition-colors"
              >
                Sign In
              </Link>
            </div>
            <p className="text-sm text-slate-500 mt-6">
              ✓ 5 free questions per day • ✓ No signup required • ✓ AI-powered guidance
            </p>
          </div>

          {/* Hero Visual */}
          <div className="relative">
            <div className="bg-gradient-to-br from-emerald-100 to-emerald-50 rounded-2xl p-8 border border-emerald-200">
              <div className="space-y-6">
                <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-semibold text-slate-900">Gross Income</span>
                    <span className="text-emerald-600 font-bold">₦500,000</span>
                  </div>
                  <div className="text-sm text-slate-500">Monthly</div>
                </div>

                <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-semibold text-slate-900">Smart Tax Plan</span>
                    <span className="text-red-500 font-bold">-₦35,420</span>
                  </div>
                  <div className="text-sm text-slate-500">Optimized with TaxSense</div>
                </div>

                <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl p-4 text-white">
                  <div className="flex justify-between items-start">
                    <span className="font-semibold">Take Home</span>
                    <span className="font-bold text-lg">₦464,580</span>
                  </div>
                  <div className="text-sm text-emerald-100 mt-2">Up to 7% more in your pocket</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div id="features" className="bg-white border-t border-slate-200 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
              Everything You Need to Optimize Your Taxes
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              From free calculations to personalized analysis—TaxSense helps you understand and reduce your tax liability
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="border border-slate-200 rounded-xl p-8 hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">AI Tax Assistant</h3>
              <p className="text-slate-600 mb-4">
                Chat with our AI to understand your tax situation, ask questions, and get personalized guidance based on NTA 2025.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>✓ 24/7 tax guidance</li>
                <li>✓ Personalized recommendations</li>
                <li>✓ Free chat access</li>
              </ul>
            </div>

            {/* Feature 2 */}
            <div className="border border-slate-200 rounded-xl p-8 hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <Calculator className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Real-Time Calculators</h3>
              <p className="text-slate-600 mb-4">
                Calculate PAYE, VAT, CIT, Self Assessment, and Pension contributions instantly with our accurate NTA 2025 tools.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>✓ 5 specialized calculators</li>
                <li>✓ Updated for 2025 tax laws</li>
                <li>✓ Instant results</li>
              </ul>
            </div>

            {/* Feature 3 */}
            <div className="border border-slate-200 rounded-xl p-8 hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <TrendingDown className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Tax Optimization</h3>
              <p className="text-slate-600 mb-4">
                Get detailed analysis of your tax situation and discover legal strategies to minimize your tax burden.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>✓ Deduction identification</li>
                <li>✓ Risk assessment</li>
                <li>✓ Compliance check</li>
              </ul>
            </div>

            {/* Feature 4 */}
            <div className="border border-slate-200 rounded-xl p-8 hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-rose-100 rounded-lg flex items-center justify-center mb-4">
                <BookOpen className="w-6 h-6 text-rose-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Education Center</h3>
              <p className="text-slate-600 mb-4">
                Learn about Nigerian tax laws, deductions, and strategies through our comprehensive guides and explanations.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>✓ Tax law updates</li>
                <li>✓ How-to guides</li>
                <li>✓ Best practices</li>
              </ul>
            </div>

            {/* Feature 5 */}
            <div className="border border-slate-200 rounded-xl p-8 hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center mb-4">
                <Lock className="w-6 h-6 text-amber-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Secure & Private</h3>
              <p className="text-slate-600 mb-4">
                Your financial data is encrypted and protected. We never share your information with third parties.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>✓ End-to-end encrypted</li>
                <li>✓ GDPR compliant</li>
                <li>✓ Your data, your control</li>
              </ul>
            </div>

            {/* Feature 6 */}
            <div className="border border-slate-200 rounded-xl p-8 hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Compliance Ready</h3>
              <p className="text-slate-600 mb-4">
                Stay compliant with latest Nigerian tax laws (NTA 2025) and get audit-ready guidance for confidence.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>✓ Updated regulations</li>
                <li>✓ Audit preparation</li>
                <li>✓ Peace of mind</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-emerald-50 to-emerald-100 border-t border-emerald-200 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-6">
            Ready to Keep More of Your Money?
          </h2>
          <p className="text-lg text-slate-700 mb-8 max-w-2xl mx-auto">
            Join thousands of Nigerians who are optimizing their taxes with TaxSense. Start free today.
          </p>

        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-slate-600 text-sm">
            <p>© 2026 TaxSense. All rights reserved.</p>
            <p className="mt-2">Based on Nigeria Tax Act 2025 • Tax Administration Act 2025</p>
          </div>
        </div>
      </footer>
    </div>
  );
}