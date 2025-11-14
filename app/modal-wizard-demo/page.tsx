/**
 * Generic Modal Wizard Demo Page
 * 
 * A clean, focused demonstration of the GenericModalWizard component
 */

'use client';

import React, { useState } from 'react';
import { 
  GenericModalWizard, 
  PresetWizardTemplates, 
} from '@/components/wizard/GenericModalWizard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { 
  Package,
  Star,
  Rocket,
  Palette,
  Maximize,
  Wrench,
  Play,
  ArrowRight
} from 'lucide-react';

export default function ModalWizardDemoPage() {
  const [selectedGenericTemplate, setSelectedGenericTemplate] = useState<string>('userOnboarding');
  const [selectedTheme, setSelectedTheme] = useState<'default' | 'minimal' | 'card' | 'onboarding' | 'modern'>('onboarding');
  const [selectedSize, setSelectedSize] = useState<'sm' | 'md' | 'lg' | 'xl' | 'full'>('lg');
  const [isGenericWizardOpen, setIsGenericWizardOpen] = useState(false);

  // Get available templates
  const currentGenericTemplate = PresetWizardTemplates[selectedGenericTemplate as keyof typeof PresetWizardTemplates];

  const handleGenericWizardComplete = (data: any) => {
    console.log('Generic wizard completed:', data);
    setIsGenericWizardOpen(false);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="text-center py-6">
        <div className="flex items-center justify-center mb-4">
          <Package className="h-8 w-8 text-primary mr-3" />
          <h1 className="text-3xl font-bold text-foreground">
            Generic Reusable Modal Wizard
          </h1>
        </div>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
          A production-ready modal wizard system designed to be <strong>reusable across any project</strong>. 
          Built with TypeScript, React, and full customization support.
        </p>
        
        <div className="flex items-center justify-center gap-2 mt-4 flex-wrap">
          <Badge variant="secondary" className="flex items-center gap-1">
            <Package className="h-3 w-3" />
            Generic & Reusable
          </Badge>
          <Badge variant="secondary" className="flex items-center gap-1">
            <Palette className="h-3 w-3" />
            5 Themes
          </Badge>
          <Badge variant="secondary" className="flex items-center gap-1">
            <Maximize className="h-3 w-3" />
            5 Sizes
          </Badge>
          <Badge variant="secondary" className="flex items-center gap-1">
            <Star className="h-3 w-3" />
            Production Ready
          </Badge>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Package className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Templates</p>
            <p className="text-xl font-bold text-foreground">{Object.keys(PresetWizardTemplates).length}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Palette className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Themes</p>
            <p className="text-xl font-bold text-foreground">5</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Maximize className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Sizes</p>
            <p className="text-xl font-bold text-foreground">5</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Wrench className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Field Types</p>
            <p className="text-xl font-bold text-foreground">12+</p>
          </CardContent>
        </Card>
      </div>

      {/* Wizard Demo */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Rocket className="h-5 w-5 mr-2" />
            Try the Generic Wizard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Template Selection */}
            <div>
              <h4 className="font-medium text-foreground mb-3">Choose Template</h4>
              <div className="space-y-2">
                {Object.entries(PresetWizardTemplates).map(([key, template]) => (
                  <div
                    key={key}
                    className={`p-3 rounded-lg border cursor-pointer transition-all ${
                      selectedGenericTemplate === key
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => setSelectedGenericTemplate(key)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h5 className="font-medium text-foreground">{template.title}</h5>
                        <p className="text-sm text-muted-foreground">{template.description}</p>
                      </div>
                      <Badge variant="outline">{template.steps.length} steps</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Theme & Size Selection */}
            <div>
              <h4 className="font-medium text-foreground mb-3">Customize</h4>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Theme</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['default', 'minimal', 'card', 'onboarding', 'modern'] as const).map((theme) => (
                      <button
                        key={theme}
                        onClick={() => setSelectedTheme(theme)}
                        className={`p-2 rounded border text-sm capitalize transition-all ${
                          selectedTheme === theme
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        {theme}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Size</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['sm', 'md', 'lg', 'xl', 'full'] as const).map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`p-2 rounded border text-sm capitalize transition-all ${
                          selectedSize === size
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Launch Button */}
          <div className="mt-6 text-center">
            <Button
              onClick={() => setIsGenericWizardOpen(true)}
              size="lg"
              className="bg-primary hover:bg-primary/90"
            >
              <Play className="h-5 w-5 mr-2" />
              Launch {currentGenericTemplate?.title}
            </Button>
            <p className="text-sm text-muted-foreground mt-2">
              {selectedTheme} theme • {selectedSize} size
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Generic Wizard Modal */}
      <GenericModalWizard
        isOpen={isGenericWizardOpen}
        onClose={() => setIsGenericWizardOpen(false)}
        title={currentGenericTemplate?.title || 'Generic Wizard'}
        description={currentGenericTemplate?.description}
        steps={currentGenericTemplate?.steps || []}
        onComplete={handleGenericWizardComplete}
        size={selectedSize}
        theme={selectedTheme}
        showProgress={true}
        showStepNumbers={true}
        allowSkip={true}
        allowBack={true}
        autoSave={true}
        persistData={true}
        storageKey="generic-wizard-demo"
      />

      {/* Quick Start */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <ArrowRight className="h-5 w-5 mr-2" />
            Quick Start Guide
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-foreground mb-2">1. Copy Components</h4>
              <div className="bg-muted/50 rounded p-2 text-sm font-mono">
                {`cp components/wizard/GenericModalWizard.tsx your-project/src/components/`}
              </div>
            </div>
            
            <div>
              <h4 className="font-medium text-foreground mb-2">2. Import & Use</h4>
              <div className="bg-muted/50 rounded p-2 text-sm font-mono">
                {`import { GenericModalWizard, PresetWizardTemplates } from '@/components/wizard/GenericModalWizard';`}
              </div>
            </div>
            
            <div>
              <h4 className="font-medium text-foreground mb-2">3. Basic Implementation</h4>
              <div className="bg-muted/50 rounded p-2 text-sm font-mono">
                {`<GenericModalWizard
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="My Wizard"
  steps={PresetWizardTemplates.userOnboarding.steps}
  onComplete={(data) => console.log(data)}
  size="lg"
  theme="modern"
/>`}
              </div>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-primary/10 rounded-lg">
            <p className="text-sm text-primary font-medium">
              💡 Pro Tip: Start with preset templates, then customize as needed. The system is designed to be flexible and easy to extend!
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}