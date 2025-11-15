'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/ui/icons';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface PaymentTemplate {
  id: string;
  name: string;
  recipient: string;
  amount: string;
  asset: string;
  note?: string;
  favorite: boolean;
}

interface PaymentTemplatesProps {
  onUseTemplate?: (template: PaymentTemplate) => void;
}

export function PaymentTemplates({ onUseTemplate }: PaymentTemplatesProps) {
  const [templates, setTemplates] = useState<PaymentTemplate[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    recipient: '',
    amount: '',
    asset: 'ADA',
    note: '',
  });

  const handleCreateTemplate = () => {
    if (newTemplate.name && newTemplate.recipient && newTemplate.amount) {
      const template: PaymentTemplate = {
        id: Date.now().toString(),
        ...newTemplate,
        favorite: false,
      };
      setTemplates([...templates, template]);
      setNewTemplate({ name: '', recipient: '', amount: '', asset: 'ADA', note: '' });
      setIsCreating(false);
    }
  };

  const toggleFavorite = (id: string) => {
    setTemplates(templates.map(t => t.id === id ? { ...t, favorite: !t.favorite } : t));
  };

  const deleteTemplate = (id: string) => {
    setTemplates(templates.filter(t => t.id !== id));
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 12)}...${address.slice(-8)}`;
  };

  const favoriteTemplates = templates.filter(t => t.favorite);
  const regularTemplates = templates.filter(t => !t.favorite);

  return (
    <Card className="bg-white border border-border p-6 shadow-sm">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Payment Templates</h2>
            <p className="text-sm text-muted-foreground mt-1">Save frequently used payment details</p>
          </div>
          <Dialog open={isCreating} onOpenChange={setIsCreating}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Icons.Plus className="w-4 h-4" />
                New Template
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Payment Template</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Template Name</label>
                  <Input
                    placeholder="e.g., Monthly Rent"
                    value={newTemplate.name}
                    onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Recipient Address</label>
                  <Input
                    placeholder="addr1..."
                    value={newTemplate.recipient}
                    onChange={(e) => setNewTemplate({ ...newTemplate, recipient: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Amount</label>
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={newTemplate.amount}
                      onChange={(e) => setNewTemplate({ ...newTemplate, amount: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Asset</label>
                    <Select
                      value={newTemplate.asset}
                      onChange={(e) => setNewTemplate({ ...newTemplate, asset: e.target.value })}
                    >
                      <option value="ADA">ADA</option>
                      <option value="USDC">USDC</option>
                      <option value="DJED">DJED</option>
                      <option value="iUSD">iUSD</option>
                    </Select>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Note (Optional)</label>
                  <Input
                    placeholder="Add a note..."
                    value={newTemplate.note}
                    onChange={(e) => setNewTemplate({ ...newTemplate, note: e.target.value })}
                  />
                </div>
                <Button onClick={handleCreateTemplate} className="w-full">
                  Save Template
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Templates List */}
        {templates.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-primary/10 mx-auto mb-4 flex items-center justify-center">
              <Icons.Send className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No templates yet</h3>
            <p className="text-muted-foreground mb-4">Create your first payment template</p>
            <Button onClick={() => setIsCreating(true)} className="gap-2">
              <Icons.Plus className="w-4 h-4" />
              Create Template
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Favorites */}
            {favoriteTemplates.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
                  <Icons.Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  FAVORITE TEMPLATES
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {favoriteTemplates.map((template) => (
                    <TemplateCard
                      key={template.id}
                      template={template}
                      onUse={onUseTemplate}
                      onToggleFavorite={toggleFavorite}
                      onDelete={deleteTemplate}
                      formatAddress={formatAddress}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Regular Templates */}
            {regularTemplates.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground mb-3">ALL TEMPLATES</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {regularTemplates.map((template) => (
                    <TemplateCard
                      key={template.id}
                      template={template}
                      onUse={onUseTemplate}
                      onToggleFavorite={toggleFavorite}
                      onDelete={deleteTemplate}
                      formatAddress={formatAddress}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}

function TemplateCard({
  template,
  onUse,
  onToggleFavorite,
  onDelete,
  formatAddress,
}: {
  template: PaymentTemplate;
  onUse?: (template: PaymentTemplate) => void;
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
  formatAddress: (address: string) => string;
}) {
  return (
    <div className="p-4 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-all group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-foreground mb-1">{template.name}</h4>
          <p className="text-sm text-muted-foreground font-mono truncate">
            {formatAddress(template.recipient)}
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onToggleFavorite(template.id)}
          className="opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Icons.Star className={`w-4 h-4 ${template.favorite ? 'fill-yellow-400 text-yellow-400' : ''}`} />
        </Button>
      </div>
      
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold text-primary">{template.amount}</span>
          <span className="text-sm text-muted-foreground">{template.asset}</span>
        </div>
      </div>

      {template.note && (
        <p className="text-xs text-muted-foreground mb-3 italic">{template.note}</p>
      )}

      <div className="flex gap-2">
        <Button
          onClick={() => onUse?.(template)}
          className="flex-1 gap-2"
          size="sm"
        >
          <Icons.Send className="w-4 h-4" />
          Use Template
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(template.id)}
          className="text-red-600 hover:text-red-700 hover:bg-red-50"
        >
          <Icons.Trash className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
