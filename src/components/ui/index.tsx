'use client';

import { ReactNode } from 'react';

interface CardProps { children: ReactNode; className?: string; }
export function Card({ children, className = '' }: CardProps) {
  return <div className={`bg-white rounded-xl border border-gray-200 p-6 ${className}`}>{children}</div>;
}

interface StatCardProps { label: string; value: string | number; sub?: string; color?: string; }
export function StatCard({ label, value, sub, color = 'text-gray-900' }: StatCardProps) {
  return (
    <Card>
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </Card>
  );
}

interface BadgeProps { status: string; }
const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  listed: 'bg-blue-100 text-blue-800',
  funded: 'bg-purple-100 text-purple-800',
  settled: 'bg-green-100 text-green-800',
  defaulted: 'bg-red-100 text-red-800',
  cancelled: 'bg-gray-100 text-gray-600',
  active: 'bg-green-100 text-green-800',
  completed: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
  accepted: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-600',
};
export function Badge({ status }: BadgeProps) {
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[status] ?? 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  );
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
}
export function Button({ variant = 'primary', className = '', children, ...props }: ButtonProps) {
  const base = 'px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50';
  const variants = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700',
    secondary: 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  };
  return <button className={`${base} ${variants[variant]} ${className}`} {...props}>{children}</button>;
}
