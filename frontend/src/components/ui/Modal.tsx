import { useEffect } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';
import Button from './Button';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showClose?: boolean;
}

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  showClose = true,
}: ModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className={cn(
          'relative bg-white rounded-2xl shadow-xl w-full max-h-[90vh] overflow-hidden flex flex-col',
          sizes[size]
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          {showClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="px-6 py-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

// Upgrade Modal specifically
interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  featureName: string;
  description: string;
}

export function UpgradeModal({ isOpen, onClose, featureName, description }: UpgradeModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Upgrade to Premium" size="md">
      <div className="text-center">
        <div className="mx-auto w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
          </svg>
        </div>

        <h3 className="text-xl font-semibold text-slate-900 mb-2">{featureName}</h3>
        <p className="text-slate-600 mb-6">{description}</p>

        <div className="bg-slate-50 rounded-xl p-4 mb-6 text-left">
          <p className="text-sm font-medium text-slate-900 mb-3">Premium includes:</p>
          <ul className="space-y-2 text-sm text-slate-600">
            <li className="flex items-center gap-2">
              <span className="text-success-600">✓</span> Unlimited products
            </li>
            <li className="flex items-center gap-2">
              <span className="text-success-600">✓</span> Advanced profit & sales reports
            </li>
            <li className="flex items-center gap-2">
              <span className="text-success-600">✓</span> Low stock alerts
            </li>
            <li className="flex items-center gap-2">
              <span className="text-success-600">✓</span> Multiple staff accounts
            </li>
            <li className="flex items-center gap-2">
              <span className="text-success-600">✓</span> Export reports (Excel/PDF)
            </li>
            <li className="flex items-center gap-2">
              <span className="text-success-600">✓</span> Customer debt reminders
            </li>
          </ul>
        </div>

        <div className="flex flex-col gap-3">
          <Button size="lg" className="w-full">
            Upgrade for ₦4,000/month
          </Button>
          <Button variant="ghost" onClick={onClose} className="w-full">
            Maybe later
          </Button>
        </div>
      </div>
    </Modal>
  );
}
