import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';

export default function AnonymousSignUpPrompt({ remaining }) {
  const handleSignUp = () => {
    base44.auth.redirectToLogin(window.location.pathname);
  };

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
      <div className="flex gap-3">
        <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
        <div className="flex-1">
          <h3 className="font-semibold text-amber-900 mb-1">
            {remaining === 0 ? 'Daily Limit Reached' : `${remaining} Questions Left Today`}
          </h3>
          <p className="text-sm text-amber-800 mb-3">
            {remaining === 0 
              ? 'You\'ve reached your daily limit for anonymous questions. Sign up to continue asking unlimited questions.'
              : `You have ${remaining} free ${remaining === 1 ? 'question' : 'questions'} remaining today as an anonymous user. Sign up for unlimited access.`
            }
          </p>
          <Button
            onClick={handleSignUp}
            className="bg-amber-600 hover:bg-amber-700 text-white text-sm h-8"
          >
            Sign Up Free
          </Button>
        </div>
      </div>
    </div>
  );
}