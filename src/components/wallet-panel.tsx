import { Link } from '@tanstack/react-router';
import { Wallet, Plus, ArrowUpRight, Eye } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { money } from '@/lib/hatid-rules';
export function WalletPanel() {
  const [visible, setVisible] = useState(true);
  return <div className="wallet-panel"><div className="wallet-label"><span className="flex items-center gap-2"><Wallet size={17}/>My Pitaka</span><Button variant="wallet" size="icon" aria-label="Toggle balance visibility" onClick={() => setVisible(value => !value)}><Eye/></Button></div><div className="balance">{visible ? money(0) : '₱ ••••••'}</div><p className="wallet-id">Sign in to access your wallet</p><div className="wallet-actions"><Button variant="gold" asChild><Link to="/auth"><Plus/>Cash In</Link></Button><Button variant="wallet" asChild><Link to="/auth"><ArrowUpRight/>Cash Out</Link></Button></div></div>;
}