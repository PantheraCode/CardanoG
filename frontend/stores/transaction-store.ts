import { create } from 'zustand';

interface Transaction {
  id: string;
  txHash: string;
  type: 'PAYMENT' | 'ESCROW_LOCK' | 'ESCROW_RELEASE' | 'PAYROLL' | 'TREASURY';
  status: 'PENDING' | 'SUBMITTED' | 'CONFIRMED' | 'FAILED' | 'CANCELLED';
  amount: string;
  asset: string;
  from: string;
  to: string;
  blockHeight?: number;
  blockTime?: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface TransactionStore {
  transactions: Transaction[];
  loading: boolean;
  error: string | null;
  optimisticTransactions: Set<string>;
  fetchTransactions: () => Promise<void>;
  addTransaction: (tx: Transaction) => void;
  updateTransaction: (txHash: string, updates: Partial<Transaction>) => void;
  addOptimisticTransaction: (tx: Transaction) => void;
  removeOptimisticTransaction: (id: string) => void;
  isOptimistic: (id: string) => boolean;
  clearTransactions: () => void;
}

export const useTransactionStore = create<TransactionStore>((set, get) => ({
  transactions: [],
  loading: false,
  error: null,
  optimisticTransactions: new Set(),

  fetchTransactions: async () => {
    set({ loading: true, error: null });
    try {
      // API call to fetch transactions will be implemented later
      console.log('Fetching transactions');
      
      // Simulated fetch
      set({ loading: false });
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
      set({
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch transactions',
      });
    }
  },

  addTransaction: (tx: Transaction) => {
    set((state) => ({
      transactions: [tx, ...state.transactions],
    }));
  },

  updateTransaction: (txHash: string, updates: Partial<Transaction>) => {
    set((state) => ({
      transactions: state.transactions.map((tx) =>
        tx.txHash === txHash ? { ...tx, ...updates } : tx
      ),
    }));
  },

  addOptimisticTransaction: (tx: Transaction) => {
    set((state) => ({
      transactions: [tx, ...state.transactions],
      optimisticTransactions: new Set(state.optimisticTransactions).add(tx.id),
    }));
  },

  removeOptimisticTransaction: (id: string) => {
    set((state) => {
      const newOptimistic = new Set(state.optimisticTransactions);
      newOptimistic.delete(id);
      return {
        transactions: state.transactions.filter((tx) => tx.id !== id),
        optimisticTransactions: newOptimistic,
      };
    });
  },

  isOptimistic: (id: string) => {
    return get().optimisticTransactions.has(id);
  },

  clearTransactions: () => {
    set({ transactions: [], error: null, optimisticTransactions: new Set() });
  },
}));
