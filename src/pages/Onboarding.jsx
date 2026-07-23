import React from 'react';
import { createPageUrl } from '../utils';
import { Shield, MessageSquare, Calculator, Lightbulb, ArrowRight, CheckCircle, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';

const openAuth = () => window.location.assign(createPageUrl('Auth'));

export default function Onboarding() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header with Auth */}
      <nav className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-8 h-8 text-emerald-600" />
            <span className="text-xl font-bold text-slate-900">TaxSense</span>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={openAuth}
              className="gap-2"
            >
              <LogIn className="w-4 h-4" />
              Sign In
            </Button>
            <Button
              onClick={openAuth}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              Sign Up Free
            </Button>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Hero */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-slate-900 mb-4">Your AI Tax Intelligence Assistant</h1>
          <p className="text-xl text-slate-600 mb-8">Get tax information, calculation support and compliance guidance relevant to your selected jurisdiction</p>
          <div className="flex gap-3 justify-center">
            <Button
              onClick={openAuth}
              size="lg"
              className="bg-emerald-600 hover:bg-emerald-700 gap-2"
            >
              Get Started Free
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-16">
          <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-emerald-100 rounded-lg">
                <MessageSquare className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">AI Chat Assistant</h3>
                <p className="text-slate-600">Ask a tax question and receive guidance based on the rules available for your selected jurisdiction</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-emerald-100 rounded-lg">
                <Calculator className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Smart Calculators</h3>
                <p className="text-slate-600">Calculate PAYE, VAT, CIT, and pension contributions with real-time accuracy</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-emerald-100 rounded-lg">
                <Lightbulb className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Personalized Strategy</h3>
                <p className="text-slate-600">Get tailored tax optimization tips based on your unique income profile</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-emerald-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Compliance Ready</h3>
                <p className="text-slate-600">Review applicable tax rules, filing requirements and the effective period used</p>
              </div>
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm">
          <h2 className="text-3xl font-bold text-slate-900 mb-8">How It Works</h2>
          <div className="space-y-6">
            <div className="flex gap-6">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold text-lg">1</div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-1">Create Your Account</h3>
                <p className="text-slate-600">Sign up with your email to access your personal tax assistant and save conversations</p>
              </div>
            </div>
            <div className="flex gap-6">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold text-lg">2</div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-1">Ask Your Questions</h3>
                <p className="text-slate-600">Describe your tax situation, upload documents, or ask about compliance requirements</p>
              </div>
            </div>
            <div className="flex gap-6">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold text-lg">3</div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-1">Get Expert Guidance</h3>
                <p className="text-slate-600">Receive personalized tax advice and access detailed calculators for your needs</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-12">
          <p className="text-slate-600 mb-6">Ready to understand your tax position?</p>
          <Button
            onClick={openAuth}
            size="lg"
            className="bg-emerald-600 hover:bg-emerald-700 gap-2"
          >
            Create Free Account
            <ArrowRight className="w-4 h-4" />
          </Button>
          <p className="text-sm text-slate-500 mt-6">
            No credit card required. Create an account to save your TaxSense conversations.
          </p>
        </div>
      </div>
    </div>
  );
}
