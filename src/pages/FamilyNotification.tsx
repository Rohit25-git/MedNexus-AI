import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Users, 
  Plus, 
  Trash2, 
  Edit2, 
  Mail, 
  Phone, 
  ShieldAlert, 
  Check, 
  ArrowUp,
  AlertCircle
} from 'lucide-react';

interface Contact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  email: string;
  priority: 'High' | 'Medium' | 'Low';
}

export const FamilyNotification: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [contacts, setContacts] = useState<Contact[]>([]);

  // Form States for Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('Father');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [priority, setPriority] = useState<'High' | 'Medium' | 'Low'>('High');

  useEffect(() => {
    if (user) {
      // Seed default contacts from profile or dummy lists
      const stored = (user as any).familyContacts || [
        { id: '1', name: 'Sarah Jenkins', relationship: 'Spouse', phone: '+1 (555) 902-1243', email: 'sarah.j@gmail.com', priority: 'High' },
        { id: '2', name: 'Robert Jenkins', relationship: 'Father', phone: '+1 (555) 902-9988', email: 'robert.j@gmail.com', priority: 'Medium' }
      ];
      setContacts(stored);
    }
  }, [user]);

  if (!user || user.role !== 'patient') return null;

  const handleOpenAdd = () => {
    setEditingContact(null);
    setName('');
    setRelationship('Father');
    setPhone('');
    setEmail('');
    setPriority('High');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (c: Contact) => {
    setEditingContact(c);
    setName(c.name);
    setRelationship(c.relationship);
    setPhone(c.phone);
    setEmail(c.email);
    setPriority(c.priority);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    const updated = contacts.filter(c => c.id !== id);
    setContacts(updated);
    
    // Save to profile
    updateProfile({
      ...user,
      familyContacts: updated
    } as any);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let updated: Contact[] = [];

    if (editingContact) {
      updated = contacts.map(c => c.id === editingContact.id 
        ? { ...c, name, relationship, phone, email, priority } 
        : c
      );
    } else {
      const newContact: Contact = {
        id: `contact-${Date.now()}`,
        name,
        relationship,
        phone,
        email,
        priority
      };
      updated = [...contacts, newContact];
    }

    setContacts(updated);
    setIsModalOpen(false);

    // Save to profile
    updateProfile({
      ...user,
      familyContacts: updated
    } as any);
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
            <Users className="h-7 w-7 text-primary-500" />
            Family Emergency Contacts
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage your family priority notifications. Registered contacts are automatically alerted in the event of critical ER overrides.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>Add Contact</span>
        </button>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {contacts.length === 0 ? (
          <div className="md:col-span-3 text-center py-12 border border-dashed rounded-3xl text-slate-400 text-xs">
            No contacts configured yet. Add emergency guardians or family doctors to receive notifications.
          </div>
        ) : (
          contacts.map(c => {
            const isHigh = c.priority === 'High';
            return (
              <div 
                key={c.id} 
                className="p-5 rounded-3xl border border-slate-150 dark:border-slate-800 bg-white dark:bg-darkCard hover:scale-[1.01] transition-all shadow-sm space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-xs font-bold text-slate-850 dark:text-white leading-snug">{c.name}</h4>
                      <span className="text-[10px] text-slate-400 block mt-0.5">{c.relationship}</span>
                    </div>

                    <span className={`text-[8px] font-bold px-2 py-0.5 rounded uppercase tracking-wide flex items-center gap-0.5 ${
                      isHigh 
                        ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20' 
                        : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
                    }`}>
                      {isHigh && <ArrowUp className="h-3 w-3" />}
                      {c.priority} Priority
                    </span>
                  </div>

                  <div className="space-y-2 pt-3 text-[11px] text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-slate-400" />
                      <span>{c.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-slate-400" />
                      <span className="truncate">{c.email}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 pt-4 border-t border-slate-100 dark:border-slate-850">
                  <button
                    onClick={() => handleOpenEdit(c)}
                    className="flex-1 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-[10px] font-bold hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-650 dark:text-slate-350 flex items-center justify-center gap-1"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="flex-1 py-1.5 rounded-lg bg-rose-500/5 hover:bg-rose-500/10 text-rose-600 border border-rose-500/10 text-[10px] font-bold flex items-center justify-center gap-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Alert Warning Box */}
      <div className="p-4 rounded-3xl bg-amber-500/5 border border-amber-250/20 text-xs text-amber-700 dark:text-amber-400 flex items-start gap-2.5 max-w-2xl">
        <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold block">ER Bypass Notification Alerts</span>
          <p className="leading-relaxed font-sans opacity-95">
            If a hospital initiates an Emergency Bypass Override, automated SMS alerts and verification tokens are instantly sent to contacts marked as **High Priority** within 45 seconds of clinical entry.
          </p>
        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-darkCard shadow-2xl space-y-5 relative">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-850 flex justify-between items-center">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-855 dark:text-slate-200">
                {editingContact ? 'Edit Contact' : 'Add Emergency Contact'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-xs text-slate-400 hover:text-slate-600">Close</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase block">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block">Relationship</label>
                  <select
                    value={relationship}
                    onChange={(e) => setRelationship(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none"
                  >
                    <option value="Spouse">Spouse</option>
                    <option value="Father">Father</option>
                    <option value="Mother">Mother</option>
                    <option value="Brother">Brother</option>
                    <option value="Sister">Sister</option>
                    <option value="Friend">Friend</option>
                    <option value="Guardian">Guardian</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block">Alert Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none"
                  >
                    <option value="High">High (Immediate Alert)</option>
                    <option value="Medium">Medium (Email Notify)</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block">Phone Number</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@gmail.com"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard text-xs outline-none"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl font-bold text-white bg-primary-600 hover:bg-primary-500 shadow-md text-xs mt-2"
              >
                {editingContact ? 'Save Changes' : 'Register Emergency Contact'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
