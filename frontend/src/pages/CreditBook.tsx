import { useState, useEffect } from 'react';
import { Search, Wallet, User, Phone, UserCheck, History, Calendar } from 'lucide-react';
import { Card } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { formatCurrency, formatDate } from '../lib/utils';
import { toast } from 'sonner';
import api from '../lib/api';

interface LastCreditBy {
  staffName: string;
  staffRole: string;
  date: string;
  amount: number;
}

interface Customer {
  _id: string;
  name: string;
  phone?: string;
  totalCredit: number;
  lastCreditBy?: LastCreditBy | null;
}

interface HistoryItem {
  _id: string;
  totalAmount: number;
  createdAt: string;
  soldBy?: { name: string; role: string };
  items?: { productName: string; quantity: number; subtotal: number }[];
}

export default function CreditBook() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchCustomers = async () => {
    try {
      const res = await api.get('/customers');
      setCustomers(res.data);
    } catch {
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const filtered = customers
    .filter((c) => c.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.totalCredit - a.totalCredit);

  const totalCredit = customers.reduce((sum, c) => sum + c.totalCredit, 0);
  const customersWithDebt = customers.filter((c) => c.totalCredit > 0).length;

  const openPaymentModal = (customer: Customer) => {
    setSelectedCustomer(customer);
    setPaymentAmount('');
    setIsPaymentModalOpen(true);
  };

  const openHistoryModal = async (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsHistoryModalOpen(true);
    setHistoryLoading(true);
    try {
      const res = await api.get(`/customers/${customer._id}/history`);
      setHistory(res.data.history || []);
    } catch {
      toast.error('Failed to load history');
      setHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleRecordPayment = async () => {
    if (!selectedCustomer) return;
    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Enter a valid amount');
      return;
    }
    if (amount > selectedCustomer.totalCredit) {
      toast.error('Amount cannot exceed outstanding credit');
      return;
    }

    setSubmitting(true);
    try {
      await api.post(`/customers/${selectedCustomer._id}/payment`, { amount });
      toast.success(`Payment of ${formatCurrency(amount)} recorded`);
      setIsPaymentModalOpen(false);
      fetchCustomers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to record payment');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Credit Book</h1>
        <p className="text-slate-500 mt-1">Track customers who buy on credit</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
              <Wallet className="text-amber-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Outstanding</p>
              <p className="text-2xl font-bold text-slate-900">{formatCurrency(totalCredit)}</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <User className="text-blue-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Customers with Debt</p>
              <p className="text-2xl font-bold text-slate-900">{customersWithDebt}</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          type="text"
          placeholder="Search customers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-full text-center py-12 text-slate-500">
            No customers yet. Credit customers will appear here after credit sales.
          </div>
        ) : (
          filtered.map((customer) => (
            <Card key={customer._id} className="hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-slate-100 rounded-full flex items-center justify-center">
                    <User className="text-slate-500" size={20} />
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">{customer.name}</p>
                    {customer.phone && (
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <Phone size={12} />
                        {customer.phone}
                      </p>
                    )}
                  </div>
                </div>
                {customer.totalCredit > 0 ? (
                  <Badge variant="warning">Owes</Badge>
                ) : (
                  <Badge variant="success">Clear</Badge>
                )}
              </div>

              {customer.lastCreditBy && customer.totalCredit > 0 && (
                <div className="mt-3 flex items-center gap-2 text-xs text-slate-600 bg-slate-50 rounded-lg px-3 py-2">
                  <UserCheck size={14} className="text-blue-600 shrink-0" />
                  <span>
                    Last credit by <strong>{customer.lastCreditBy.staffName}</strong>
                    {customer.lastCreditBy.staffRole === 'admin' && ' (Owner)'}
                    {' • '}
                    {formatCurrency(customer.lastCreditBy.amount)}
                  </span>
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500">Outstanding</p>
                    <p
                      className={`text-lg font-bold ${
                        customer.totalCredit > 0 ? 'text-amber-600' : 'text-emerald-600'
                      }`}
                    >
                      {formatCurrency(customer.totalCredit)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => openHistoryModal(customer)}>
                      <History size={14} className="mr-1" />
                      History
                    </Button>
                    {customer.totalCredit > 0 && (
                      <Button size="sm" onClick={() => openPaymentModal(customer)}>
                        Record Payment
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Payment Modal */}
      <Modal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        title="Record Payment"
      >
        {selectedCustomer && (
          <div className="space-y-4">
            <div className="bg-slate-50 rounded-lg p-4">
              <p className="text-sm text-slate-500">Customer</p>
              <p className="font-medium text-slate-900">{selectedCustomer.name}</p>
              <p className="text-sm text-slate-500 mt-2">Outstanding Balance</p>
              <p className="text-xl font-bold text-amber-600">
                {formatCurrency(selectedCustomer.totalCredit)}
              </p>
            </div>

            <Input
              label="Amount Paid (₦)"
              type="number"
              placeholder="Enter amount"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
            />

            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setIsPaymentModalOpen(false)}
              >
                Cancel
              </Button>
              <Button className="flex-1" onClick={handleRecordPayment} loading={submitting}>
                Record Payment
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Credit History Modal */}
      <Modal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        title={`Credit History – ${selectedCustomer?.name || ''}`}
      >
        {historyLoading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : history.length === 0 ? (
          <p className="text-center text-slate-500 py-8">No credit history found</p>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {history.map((item) => (
              <div
                key={item._id}
                className="border border-slate-200 rounded-lg p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {formatCurrency(item.totalAmount)}
                    </p>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                      <Calendar size={12} />
                      {formatDate(item.createdAt)}
                    </p>
                    {item.soldBy && (
                      <p className="text-xs text-slate-500 mt-1">
                        Sold by: <strong>{item.soldBy.name}</strong>
                        {item.soldBy.role === 'admin' && ' (Owner)'}
                      </p>
                    )}
                  </div>
                  <Badge variant="warning">Credit</Badge>
                </div>
                {item.items && item.items.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <p className="text-xs text-slate-500 mb-1">Items:</p>
                    <ul className="text-sm text-slate-700 space-y-0.5">
                      {item.items.map((it, idx) => (
                        <li key={idx}>
                          {it.productName} × {it.quantity} — {formatCurrency(it.subtotal)}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
