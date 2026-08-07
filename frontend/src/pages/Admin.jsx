import { Plus, Edit, Trash2, ArrowRight, ShieldCheck } from 'lucide-react';
import { NavLink } from 'react-router';

const ADMIN_OPTIONS = [
  {
    id: 'create',
    title: 'Create Problem',
    description: 'Write a new problem: statement, test cases, and reference solutions in all three languages.',
    icon: Plus,
    accent: 'text-emerald-600',
    accentBg: 'bg-emerald-500/10',
    accentBorder: 'group-hover:border-emerald-500/40',
    route: '/admin/create',
    cta: 'New problem',
  },
  {
    id: 'update',
    title: 'Update Problem',
    description: 'Find an existing problem and edit its details, test cases, or code templates.',
    icon: Edit,
    accent: 'text-amber-600',
    accentBg: 'bg-amber-500/10',
    accentBorder: 'group-hover:border-amber-500/40',
    route: '/admin/update',
    cta: 'Edit problems',
  },
  {
    id: 'delete',
    title: 'Delete Problem',
    description: 'Permanently remove a problem from the platform. This can\'t be undone.',
    icon: Trash2,
    accent: 'text-rose-600',
    accentBg: 'bg-rose-500/10',
    accentBorder: 'group-hover:border-rose-500/40',
    route: '/admin/delete',
    cta: 'Remove problems',
  },
];

function Admin() {
  return (
    <div className="min-h-screen bg-base-200/40">
      <div className="mx-auto max-w-5xl px-6 py-16">
        {/* Header */}
        <div className="mb-12 text-center">
          <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-base-300 bg-base-100 px-3 py-1 text-xs font-medium text-base-content/60">
            <ShieldCheck size={14} />
            Admin access
          </div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Problem management</h1>
          <p className="mx-auto mt-3 max-w-md text-base-content/60">
            Create, edit, and remove coding problems on the platform.
          </p>
        </div>

        {/* Options */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ADMIN_OPTIONS.map((option) => {
            const Icon = option.icon;
            return (
              <NavLink
                key={option.id}
                to={option.route}
                className={`group flex flex-col rounded-xl border border-base-300 bg-base-100 p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${option.accentBorder}`}
              >
                <div className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-lg ${option.accentBg}`}>
                  <Icon size={20} className={option.accent} />
                </div>

                <h2 className="text-base font-semibold">{option.title}</h2>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-base-content/60">
                  {option.description}
                </p>

                <div className={`mt-5 flex items-center gap-1.5 text-sm font-semibold ${option.accent}`}>
                  {option.cta}
                  <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
                </div>
              </NavLink>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Admin;