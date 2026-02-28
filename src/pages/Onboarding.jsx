import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { Shield, MessageSquare, Calculator, Lightbulb, ArrowRight, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Onboarding() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Shield className="w-8 h-8 text-emerald-600" />
            <span className="text-3xl font-bold text-slate-900">TaxSense</span>
          </div>
          <h1 className="text-4xl font-bold text-slate-900 mb-3">Your AI Tax Intelligence Assistant</h1>
          <p className="text-lg text-slate-600">Get instant guidance on Nigerian tax laws, compliance, and optimization</p>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-2 gap-4 mb-12">
          <div className="bg-white rounded-lg p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start gap-3">
              <MessageSquare className="w-6 h-6 text-emerald-600 shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-slate-900 mb-1">AI Chat Assistant</h3>
                <p className="text-sm text-slate-600">Ask any tax-related questions and get expert guidance based on 2025 tax laws</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start gap-3">
              <Calculator className="w-6 h-6 text-emerald-600 shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-slate-900 mb-1">Tax Calculators</h3>
                <p className="text-sm text-slate-600">Calculate PAYE, VAT, CIT, and pension contributions instantly</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start gap-3">
              <Lightbulb className="w-6 h-6 text-emerald-600 shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-slate-900 mb-1">Personalized Insights</h3>
                <p className="text-sm text-slate-600">Get tailored tax strategies based on your income type and situation</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-6 h-6 text-emerald-600 shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-slate-900 mb-1">Compliance Made Easy</h3>
                <p className="text-sm text-slate-600">Stay updated with the latest NTA 2025 regulations and requirements</p>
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