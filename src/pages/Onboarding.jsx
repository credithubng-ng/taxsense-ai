import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { Shield, MessageSquare, Calculator, Lightbulb, ArrowRight, CheckCircle, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';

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
              onClick={() => base44.auth.redirectToLogin(createPageUrl('Home'))}
              className="gap-2"
            >
              <LogIn className="w-4 h-4" />
              Sign In
            </Button>
            <Button
              onClick={() => base44.auth.redirectToLogin(createPageUrl('Home'))}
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
          <p className="text-xl text-slate-600 mb-8">Get instant guidance on Nigerian tax laws, compliance, and optimization</p>
          <div className="flex gap-3 justify-center">
            <Button
              onClick={() => base44.auth.redirectToLogin(createPageUrl('Home'))}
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
                <p className="text-slate-600">Ask any tax question and get instant expert guidance based on latest Nigerian tax laws</p>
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
                <p className="text-slate-600">Stay updated with the latest NTA 2025 regulations and filing requirements</p>
              </div>
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div className="bg-white rounded-lg p-8 border border-slate-200 shadow-sm mb-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">How It Works</h2>
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-semibold">1</div>
              <div>
                <h3 className="font-semibold text-slate-900">Start a Conversation</h3>
                <p className="text-sm text-slate-600">Click "New Conversation" to begin chatting with TaxSense about your tax questions</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-semibold">2</div>
              <div>
                <h3 className="font-semibold text-slate-900">Ask Your Questions</h3>
                <p className="text-sm text-slate-600">Describe your tax situation, income type, or compliance concerns</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-semibold">3</div>
              <div>
                <h3 className="font-semibold text-slate-900">Get Guidance</h3>
                <p className="text-sm text-slate-600">Receive personalized insights based on your unique tax profile</p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link to={createPageUrl('Home')} className="flex-1">
            <Button className="w-full bg-emerald-600 hover:bg-emerald-700 h-12 text-base gap-2">
              Start Chatting
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link to={createPageUrl('TaxCalculators')} className="flex-1">
            <Button variant="outline" className="w-full h-12 text-base">
              Try Calculators
            </Button>
          </Link>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-slate-500 mt-8">
          TaxSense is powered by AI and based on Nigeria Tax Act 2025 regulations
        </p>
      </div>
    </div>
  );
}