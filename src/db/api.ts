import { collection, query, where, getDocs, doc, getDoc, addDoc, updateDoc, deleteDoc, orderBy, limit, setDoc, onSnapshot } from 'firebase/firestore';
import { db, auth } from './firebaseConfig';
import { useEffect, useState } from 'react';

// Type Definitions
export interface Customer {
  id?: string;
  name: string;
  address: string;
  gstin: string;
  state: string;
  stateCode: string;
  phone?: string;
  email?: string;
  userId?: string;
}

export interface InvoiceItem {
  slNo: number;
  description: string;
  hsnSac: string;
  unit: string;
  qty: number;
  rate: number;
  amount: number;
}

export interface Invoice {
  id?: string;
  userId?: string;
  invoiceNo: string;
  invoiceDate: string;
  vendorCode: string;
  ourDcNo: string;
  ourDcDate: string;
  transportMode: string;
  yourPoNo: string;
  yourPoDate: string;
  vehicleNo: string;
  yourDcNo: string;
  yourDcDate: string;
  eWayNo: string;
  billToParty: {
    name: string;
    address: string;
    gstin: string;
    state: string;
    code: string;
  };
  items: InvoiceItem[];
  tempoCharge: number;
  totals: {
    qty: number;
    amountBeforeTax: number;
    cgst: number;
    sgst: number;
    taxAmount: number;
    amountAfterTax: number;
    amountInWords: string;
  };
  createdAt: number;
}


// --- Hooks ---
export function useCustomers() {
  const [customers, setCustomers] = useState<Customer[] | undefined>();
  
  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(collection(db, 'customers'), where('userId', '==', auth.currentUser.uid));
    const unsub = onSnapshot(q, (snap) => {
      setCustomers(snap.docs.map(d => ({ id: d.id, ...d.data() } as Customer)));
    });
    return unsub;
  }, [auth.currentUser?.uid]);
  
  return customers;
}

export function useInvoices() {
  const [invoices, setInvoices] = useState<Invoice[] | undefined>();
  
  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(collection(db, 'invoices'), where('userId', '==', auth.currentUser.uid), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setInvoices(snap.docs.map(d => ({ id: d.id, ...d.data() } as Invoice)));
    });
    return unsub;
  }, [auth.currentUser?.uid]);
  
  return invoices;
}

export function useInvoice(id?: string) {
  const [invoice, setInvoice] = useState<Invoice | undefined | null>(undefined);
  
  useEffect(() => {
    if (!auth.currentUser || !id) {
      setInvoice(null);
      return;
    }
    const unsub = onSnapshot(doc(db, 'invoices', id), (doc) => {
      if (doc.exists()) {
        setInvoice({ id: doc.id, ...doc.data() } as Invoice);
      } else {
        setInvoice(null);
      }
    });
    return unsub;
  }, [id, auth.currentUser?.uid]);
  
  return invoice;
}


// --- API Methods ---
export const api = {
  getCustomers: async () => {
    if (!auth.currentUser) return [];
    const q = query(collection(db, 'customers'), where('userId', '==', auth.currentUser.uid));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Customer));
  },
  addCustomer: async (customer: Customer) => {
    if (!auth.currentUser) return;
    return await addDoc(collection(db, 'customers'), { ...customer, userId: auth.currentUser.uid });
  },
  deleteCustomer: async (id: string) => {
    await deleteDoc(doc(db, 'customers', id));
  },
  getInvoices: async () => {
    if (!auth.currentUser) return [];
    const q = query(collection(db, 'invoices'), where('userId', '==', auth.currentUser.uid), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Invoice));
  },
  getInvoice: async (id: string) => {
    const d = await getDoc(doc(db, 'invoices', id));
    return d.exists() ? { id: d.id, ...d.data() } as Invoice : null;
  },
  addInvoice: async (invoice: Invoice) => {
    if (!auth.currentUser) return;
    const ref = await addDoc(collection(db, 'invoices'), { ...invoice, userId: auth.currentUser.uid });
    return ref.id;
  },
  updateInvoice: async (id: string, invoice: Invoice) => {
    if (!auth.currentUser) return;
    await setDoc(doc(db, 'invoices', id), { ...invoice, userId: auth.currentUser.uid });
    return id;
  },
  deleteInvoice: async (id: string) => {
    await deleteDoc(doc(db, 'invoices', id));
  },
  getLastInvoice: async () => {
    if (!auth.currentUser) return null;
    const q = query(collection(db, 'invoices'), where('userId', '==', auth.currentUser.uid), orderBy('createdAt', 'desc'), limit(1));
    const snap = await getDocs(q);
    if (!snap.empty) {
      return { id: snap.docs[0].id, ...snap.docs[0].data() } as Invoice;
    }
    return null;
  }
};
