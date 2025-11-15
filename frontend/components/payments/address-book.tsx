'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/ui/icons';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface Contact {
  id: string;
  name: string;
  address: string;
  note?: string;
  favorite: boolean;
}

interface AddressBookProps {
  onSelectAddress?: (address: string) => void;
}

export function AddressBook({ onSelectAddress }: AddressBookProps) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isAddingContact, setIsAddingContact] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newContact, setNewContact] = useState({ name: '', address: '', note: '' });

  const handleAddContact = () => {
    if (newContact.name && newContact.address) {
      const contact: Contact = {
        id: Date.now().toString(),
        name: newContact.name,
        address: newContact.address,
        note: newContact.note,
        favorite: false,
      };
      setContacts([...contacts, contact]);
      setNewContact({ name: '', address: '', note: '' });
      setIsAddingContact(false);
    }
  };

  const toggleFavorite = (id: string) => {
    setContacts(contacts.map(c => c.id === id ? { ...c, favorite: !c.favorite } : c));
  };

  const deleteContact = (id: string) => {
    setContacts(contacts.filter(c => c.id !== id));
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 16)}...${address.slice(-12)}`;
  };

  const filteredContacts = contacts.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const favoriteContacts = filteredContacts.filter(c => c.favorite);
  const regularContacts = filteredContacts.filter(c => !c.favorite);

  return (
    <Card className="bg-white border border-border p-6 shadow-sm">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Address Book</h2>
            <p className="text-sm text-muted-foreground mt-1">Save and manage your favorite addresses</p>
          </div>
          <Dialog open={isAddingContact} onOpenChange={setIsAddingContact}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Icons.Plus className="w-4 h-4" />
                Add Contact
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Contact</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Name</label>
                  <Input
                    placeholder="e.g., John Doe"
                    value={newContact.name}
                    onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Cardano Address</label>
                  <Input
                    placeholder="addr1..."
                    value={newContact.address}
                    onChange={(e) => setNewContact({ ...newContact, address: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Note (Optional)</label>
                  <Input
                    placeholder="Add a note..."
                    value={newContact.note}
                    onChange={(e) => setNewContact({ ...newContact, note: e.target.value })}
                  />
                </div>
                <Button onClick={handleAddContact} className="w-full">
                  Save Contact
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search */}
        <div className="relative">
          <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search contacts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Contacts List */}
        {contacts.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-primary/10 mx-auto mb-4 flex items-center justify-center">
              <Icons.Users className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No contacts yet</h3>
            <p className="text-muted-foreground mb-4">Add your first contact to get started</p>
            <Button onClick={() => setIsAddingContact(true)} className="gap-2">
              <Icons.Plus className="w-4 h-4" />
              Add Contact
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Favorites */}
            {favoriteContacts.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
                  <Icons.Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  FAVORITES
                </h3>
                <div className="space-y-2">
                  {favoriteContacts.map((contact) => (
                    <ContactCard
                      key={contact.id}
                      contact={contact}
                      onSelect={onSelectAddress}
                      onToggleFavorite={toggleFavorite}
                      onDelete={deleteContact}
                      formatAddress={formatAddress}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Regular Contacts */}
            {regularContacts.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground mb-3">ALL CONTACTS</h3>
                <div className="space-y-2">
                  {regularContacts.map((contact) => (
                    <ContactCard
                      key={contact.id}
                      contact={contact}
                      onSelect={onSelectAddress}
                      onToggleFavorite={toggleFavorite}
                      onDelete={deleteContact}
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

function ContactCard({
  contact,
  onSelect,
  onToggleFavorite,
  onDelete,
  formatAddress,
}: {
  contact: Contact;
  onSelect?: (address: string) => void;
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
  formatAddress: (address: string) => string;
}) {
  return (
    <div className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-gray-50 transition-colors group">
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
          <span className="text-primary font-bold text-lg">{contact.name[0].toUpperCase()}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-foreground">{contact.name}</p>
          <p className="text-sm text-muted-foreground font-mono truncate">{formatAddress(contact.address)}</p>
          {contact.note && (
            <p className="text-xs text-muted-foreground mt-1 italic">{contact.note}</p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onToggleFavorite(contact.id)}
          className="opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Icons.Star className={`w-4 h-4 ${contact.favorite ? 'fill-yellow-400 text-yellow-400' : ''}`} />
        </Button>
        {onSelect && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onSelect(contact.address)}
            className="gap-2"
          >
            <Icons.Send className="w-4 h-4" />
            Send
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(contact.id)}
          className="opacity-0 group-hover:opacity-100 transition-opacity text-red-600 hover:text-red-700 hover:bg-red-50"
        >
          <Icons.Trash className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
