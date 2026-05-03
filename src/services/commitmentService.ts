import { Commitment } from '../types';

const STORAGE_KEY = 'commitments';

export const commitmentService = {
  getAll(): Commitment[] {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  getById(id: number): Commitment | undefined {
    const commitments = this.getAll();
    return commitments.find((c) => c.id === id);
  },

  create(commitment: Omit<Commitment, 'id' | 'createdAt'>): Commitment {
    const commitments = this.getAll();
    const newCommitment: Commitment = {
      ...commitment,
      id: Date.now(),
      createdAt: new Date().toISOString(),
    };
    commitments.push(newCommitment);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(commitments));
    return newCommitment;
  },

  update(id: number, updates: Partial<Commitment>): Commitment | undefined {
    const commitments = this.getAll();
    const index = commitments.findIndex((c) => c.id === id);
    if (index === -1) return undefined;
    
    commitments[index] = { ...commitments[index], ...updates };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(commitments));
    return commitments[index];
  },

  delete(id: number): boolean {
    const commitments = this.getAll();
    const filtered = commitments.filter((c) => c.id !== id);
    if (filtered.length === commitments.length) return false;
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    return true;
  },

  generateCommitmentNumber(): string {
    const year = new Date().getFullYear();
    const commitments = this.getAll();
    const yearCommitments = commitments.filter((c) => 
      c.commitmentNumber.startsWith(`COM-${year}-`)
    );
    const nextNumber = yearCommitments.length + 1;
    return `COM-${year}-${String(nextNumber).padStart(5, '0')}`;
  },
};
