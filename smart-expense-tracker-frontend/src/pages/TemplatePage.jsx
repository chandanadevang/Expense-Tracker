import React from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { Mail, Lock } from 'lucide-react';
import './TemplatePage.css';

// This page is a placeholder for the UI template the user provided.
// It re‑uses the existing Button, Input, and Card components so no feature
// logic is changed – only the visual layout is added.
export default function TemplatePage() {
  return (
    <div className="template-page">
      {/* Left side – illustration / static design */}
      <div className="template-left">
        <img src={require('../assets/template-mockup.jpg')} alt="UI template mockup" className="template-image" />
      </div>
      {/* Right side – example content using existing UI primitives */}
      <div className="template-right">
        <Card className="template-card">
          <h2 className="template-title">Welcome to the New UI</h2>
          <p className="template-description">This page demonstrates the user‑interface template while preserving all existing functionality.</p>
          <form className="template-form">
            <Input type="email" placeholder="you@example.com" icon={<Mail size={16} />} />
            <Input type="password" placeholder="••••••••" icon={<Lock size={16} />} />
            <Button type="submit" variant="primary" style={{ width: '100%' }}>Submit</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
